/**
 * YCKMC Envelope Encryption Engine (Web Crypto API)
 * Spec: AES-256-CBC + HMAC-SHA256 (Encrypt-then-MAC) + PBKDF2-HMAC-SHA256
 * Byte-for-byte compatible with _private_src/encrypt-vault.ps1 (.NET 4.8)
 */
(function () {
  const subtle = window.crypto && window.crypto.subtle;

  function b64ToBytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  function bytesToB64(bytes) {
    let bin = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function concatBytes(a, b) {
    const out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  function constantTimeEqual(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  }

  function randomBytes(len) {
    const arr = new Uint8Array(len);
    window.crypto.getRandomValues(arr);
    return arr;
  }

  async function deriveKEK(username, password, saltBytes, iter) {
    if (!subtle) {
      throw new Error("Web Crypto API requires HTTPS or localhost (cannot decrypt over insecure HTTP).");
    }
    const enc = new TextEncoder();
    const secret = enc.encode(String(username || "").trim().toLowerCase() + ":" + String(password || ""));
    const baseKey = await subtle.importKey("raw", secret, { name: "PBKDF2" }, false, ["deriveBits"]);
    const bits = await subtle.deriveBits(
      { name: "PBKDF2", salt: saltBytes, iterations: iter, hash: "SHA-256" },
      baseKey,
      512
    );
    return new Uint8Array(bits); // 64 bytes: [0..31]=AES-256, [32..63]=HMAC-SHA256
  }

  async function protectBytes(plainBytes, key64) {
    const encKeyRaw = key64.subarray(0, 32);
    const macKeyRaw = key64.subarray(32, 64);
    const iv = randomBytes(16);

    const aesKey = await subtle.importKey("raw", encKeyRaw, { name: "AES-CBC" }, false, ["encrypt"]);
    const ctBuf = await subtle.encrypt({ name: "AES-CBC", iv }, aesKey, plainBytes);
    const ct = new Uint8Array(ctBuf);

    const hmacKey = await subtle.importKey("raw", macKeyRaw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const macBuf = await subtle.sign("HMAC", hmacKey, concatBytes(iv, ct));
    const mac = new Uint8Array(macBuf);

    return {
      iv: bytesToB64(iv),
      ct: bytesToB64(ct),
      mac: bytesToB64(mac)
    };
  }

  async function unprotectBytes(blob, key64) {
    const encKeyRaw = key64.subarray(0, 32);
    const macKeyRaw = key64.subarray(32, 64);
    const iv = b64ToBytes(blob.iv);
    const ct = b64ToBytes(blob.ct);
    const mac = b64ToBytes(blob.mac);

    const hmacKey = await subtle.importKey("raw", macKeyRaw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const expectedBuf = await subtle.sign("HMAC", hmacKey, concatBytes(iv, ct));
    const expected = new Uint8Array(expectedBuf);
    if (!constantTimeEqual(expected, mac)) {
      throw new Error("INVALID_MAC");
    }

    const aesKey = await subtle.importKey("raw", encKeyRaw, { name: "AES-CBC" }, false, ["decrypt"]);
    const ptBuf = await subtle.decrypt({ name: "AES-CBC", iv }, aesKey, ct);
    return new Uint8Array(ptBuf);
  }

  async function wrapCMKForUser(username, password, cmk64, iter = 60000) {
    const salt = randomBytes(16);
    const kek = await deriveKEK(username, password, salt, iter);
    const wrapped_key = await protectBytes(cmk64, kek);
    return {
      salt: bytesToB64(salt),
      iter,
      wrapped_key
    };
  }

  async function unwrapCMKForUser(userRecord, password) {
    if (!userRecord || !userRecord.salt || !userRecord.wrapped_key) return null;
    try {
      const salt = b64ToBytes(userRecord.salt);
      const iter = Number(userRecord.iter || 150000);
      const kek = await deriveKEK(userRecord.username, password, salt, iter);
      const cmk = await unprotectBytes(userRecord.wrapped_key, kek);
      if (cmk.length !== 64) return null;
      return cmk;
    } catch {
      return null;
    }
  }

  async function decryptVault(vaultObj, cmk64) {
    const plainBytes = await unprotectBytes(vaultObj, cmk64);
    const text = new TextDecoder("utf-8").decode(plainBytes);
    return JSON.parse(text);
  }

  window.YCKMC_VaultCrypto = {
    b64ToBytes,
    bytesToB64,
    deriveKEK,
    protectBytes,
    unprotectBytes,
    wrapCMKForUser,
    unwrapCMKForUser,
    decryptVault
  };
})();
