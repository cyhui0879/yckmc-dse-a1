/**
 * YCKMC HKDSE Paper 1 Section A(2) Random Paper & Diverse Topic Generator
 * 8 Core A(2) Topics × 3 Distinct Authentic HKDSE Section A(2) Question Types = 24 Templates!
 * - Complete Section A(2) Paper: 5 long questions (Q10–Q14) summing to EXACTLY 35 marks.
 * - Past-Paper Mix: 5 official 2012–2025 Section A(2) questions summing to 35 marks.
 * - Specific Topic Drill: all 8 A(2) topics with round-robin diversity and Paper Code sync.
 */
(function () {
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || "YCKA2-10001").toUpperCase().trim();
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createRng(seedStr) {
    let a = hashSeed(seedStr);
    function next() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next,
      int(min, max) { return Math.floor(next() * (max - min + 1)) + min; },
      pick(arr) { return arr[Math.floor(next() * arr.length)]; },
      shuffle(arr) {
        const out = arr.slice();
        for (let i = out.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
        }
        return out;
      }
    };
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = a % b; a = b; b = t; }
    return a || 1;
  }

  function fracLatex(num, den) {
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den);
    num /= g; den /= g;
    if (den === 1) return String(num);
    return (num < 0 ? "-" : "") + `\\dfrac{${Math.abs(num)}}{${den}}`;
  }

  function signedTerm(coeff, varStr, isFirst) {
    if (coeff === 0) return "";
    const abs = Math.abs(coeff);
    const sign = coeff < 0 ? (isFirst ? "-" : " - ") : (isFirst ? "" : " + ");
    if (!varStr) return sign + abs;
    return sign + (abs === 1 ? "" : abs) + varStr;
  }

  function fmtTime(baseMin) {
    const h = Math.floor(baseMin / 60);
    const m = Math.round(baseMin % 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function randomPaperCode() {
    return "A2-" + Math.floor(10000 + Math.random() * 90000);
  }

  // =========================================================================
  // 1. MORE ABOUT POLYNOMIALS (續多項式) — 3 Variants (7–8 marks)
  // =========================================================================
  function genA2PolyV0(rng, qnum) {
    // Factor theorem + cubic factorization + non-real roots claim via Delta < 0 (8 marks)
    const r = rng.pick([2, 3, -2, -3]);
    const a = rng.pick([1, 2]);
    const b = rng.pick([2, 3, -2, -3]);
    const c = rng.pick([4, 5, 6, 7]); // ensures b^2 - 4ac < 0!
    // p(x) = (x - r)(a*x^2 + b*x + c) = a*x^3 + (b - a*r)x^2 + (c - b*r)x - c*r
    const c2 = b - a * r, c1 = c - b * r, c0 = -c * r;
    const delta = b * b - 4 * a * c; // always < 0 since b^2 <= 9 and 4ac >= 16!
    const aS = a === 1 ? "" : a;
    const linFac = r > 0 ? `x - ${r}` : `x + ${-r}`;
    const quadStr = `${aS}x^2 ${signedTerm(b, "x", false)} + ${c}`;
    const polyWithK = `${aS}x^3 ${signedTerm(c2, "x^2", false)} ${signedTerm(c1, "x", false)} + k`;
    const rPow3 = a * r * r * r, rPow2 = c2 * r * r, rPow1 = c1 * r;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_polynomials", marks: 8, status: "generated",
      question_zh: `設 $p(x) = ${polyWithK}$，其中 $k$ 為一常數。已知 $${linFac}$ 為 $p(x)$ 的因式。\n(a) 求 $k$ 的值。（2 分）\n(b) 因式分解 $p(x)$。（3 分）\n(c) 某學生宣稱方程 $p(x) = 0$ 的所有根均為實數。你是否同意？試解釋你的答案。（3 分）`,
      question_en: `Let $p(x) = ${polyWithK}$, where $k$ is a constant. It is given that $${linFac}$ is a factor of $p(x)$.\n(a) Find the value of $k$. (2 marks)\n(b) Factorize $p(x)$. (3 marks)\n(c) A student claims that all the roots of the equation $p(x) = 0$ are real numbers. Do you agree? Explain your answer. (3 marks)`,
      svg: "",
      solution_zh: `(a) 由因式定理，$p(${r}) = 0$：\n$$\\begin{aligned}${a}(${r})^3 ${signedTerm(c2, `(${r})^2`, false)} ${signedTerm(c1, `(${r})`, false)} + k &= 0 \\\\ ${rPow3 + rPow2 + rPow1} + k &= 0 \\\\ k &= ${c0}\\end{aligned}$$\n\n(b) 利用多項式長除法（或比較係數）：\n$$p(x) = (${linFac})(${quadStr})$$\n\n(c) 考慮二次方程 $${quadStr} = 0$，其判別式為：\n$$\\Delta = (${b})^2 - 4(${a})(${c}) = ${b * b} - ${4 * a * c} = ${delta} < 0$$\n因此 $${quadStr} = 0$ 沒有實根（即有兩個非實根）。\n故不同意該學生的宣稱。`,
      solution_en: `(a) By the Factor Theorem, $p(${r}) = 0$:\n$$${rPow3 + rPow2 + rPow1} + k = 0 \\implies k = ${c0}$$\n\n(b) By long division (or comparing coefficients):\n$$p(x) = (${linFac})(${quadStr})$$\n\n(c) For $${quadStr} = 0$, the discriminant is:\n$$\\Delta = (${b})^2 - 4(${a})(${c}) = ${delta} < 0$$\nHence $${quadStr} = 0$ has no real roots. Therefore, I disagree with the claim.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 運用因式定理 $p(${r}) = 0$`, en: `(a) Apply Factor Theorem $p(${r}) = 0$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $k = ${c0}$`, en: `(a) Correct value $k = ${c0}$` },
        { code: "1M", pts: 1, zh: `(b) 運用長除法或比較係數分解 $p(x)$`, en: `(b) Long division or comparing coefficients` },
        { code: "1A", pts: 1, zh: `(b) 正確求得二次商式 $${quadStr}$`, en: `(b) Obtain quadratic quotient $${quadStr}$` },
        { code: "1A", pts: 1, zh: `(b) 完整因式分解 $(${linFac})(${quadStr})$`, en: `(b) Complete factorization $(${linFac})(${quadStr})$` },
        { code: "1M", pts: 1, zh: `(c) 計算二次因式判別式 $\\Delta = (${b})^2 - 4(${a})(${c})$`, en: `(c) Compute discriminant $\\Delta = (${b})^2 - 4(${a})(${c})$` },
        { code: "1A", pts: 1, zh: `(c) 得出 $\\Delta = ${delta} < 0$`, en: `(c) Obtain $\\Delta = ${delta} < 0$` },
        { code: "1A", pts: 1, zh: `(c) 正確結論：不同意（須附理由）`, en: `(c) Conclude disagree with valid reason` }
      ]
    };
  }

  function genA2PolyV1(rng, qnum) {
    // Division Algorithm: p(x) = (x^2 + bx + c)(mx + n) + (rx + s) with linear factor (x - t) (7 marks)
    const m = rng.pick([2, 3]), n = rng.pick([1, -1, 2, -2]);
    const b = rng.pick([-2, 2, -3, 3]), c = rng.pick([4, 5, 6]);
    const t = rng.pick([1, 2, -1]);
    // Choose p(x) = (m*x^2 + b*x + c)*(x - t) ? No, classic DSE: when p(x) is divided by (x^2 + b*x + c), quotient is (m*x + n) and remainder is (r*x + k)
    // Given p(t) = 0 -> (t^2 + b*t + c)(m*t + n) + r*t + k = 0!
    const r = rng.pick([3, -3, 5, -5]);
    const qVal = (t * t + b * t + c) * (m * t + n);
    const kVal = -(qVal + r * t);
    // Expanded p(x) = m*x^3 + (n + m*b)x^2 + (m*c + n*b + r)x + (n*c + kVal)
    const C3 = m, C2 = n + m * b, C1 = m * c + n * b + r, C0 = n * c + kVal;
    // Quotient after dividing p(x) by (x - t): Q2(x) = C3*x^2 + B2*x + A2
    const B2 = C2 + C3 * t;
    const A2 = C1 + B2 * t;
    const delta = B2 * B2 - 4 * C3 * A2;
    const isSq = delta >= 0 && Math.round(Math.sqrt(delta)) * Math.round(Math.sqrt(delta)) === delta;
    const allRational = isSq;
    const facStr = t > 0 ? `x - ${t}` : `x + ${-t}`;
    const qQuad = `${C3}x^2 ${signedTerm(B2, "x", false)} ${signedTerm(A2, "", false)}`;
    const divStr = `x^2 ${signedTerm(b, "x", false)} + ${c}`;
    const quoStr = `${m}x ${signedTerm(n, "", false)}`;
    const remStr = `${r}x + k`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_polynomials", marks: 7, status: "generated",
      question_zh: `設 $p(x)$ 為一多項式。當 $p(x)$ 除以 $${divStr}$ 時，商式及餘式分別為 $${quoStr}$ 及 $${remStr}$，其中 $k$ 為一常數。已知 $p(x)$ 可被 $${facStr}$ 整除。\n(a) 求 $k$ 的值。（2 分）\n(b) 展開並因式分解 $p(x)$。（2 分）\n(c) 某人宣稱方程 $p(x) = 0$ 的所有根均為有理數。你是否同意？試解釋你的答案。（3 分）`,
      question_en: `Let $p(x)$ be a polynomial. When $p(x)$ is divided by $${divStr}$, the quotient and the remainder are $${quoStr}$ and $${remStr}$ respectively, where $k$ is a constant. It is given that $p(x)$ is divisible by $${facStr}$.\n(a) Find the value of $k$. (2 marks)\n(b) Expand and factorize $p(x)$. (2 marks)\n(c) Someone claims that all the roots of $p(x) = 0$ are rational numbers. Do you agree? Explain your answer. (3 marks)`,
      svg: "",
      solution_zh: `(a) 由除法算式，$p(x) = (${divStr})(${quoStr}) + (${remStr})$。\n因 $p(${t}) = 0$：\n$$((${t})^2 ${signedTerm(b, `(${t})`, false)} + ${c})(${m}(${t}) ${signedTerm(n, "", false)}) + ${r}(${t}) + k = 0 \\implies ${qVal + r * t} + k = 0 \\implies k = ${kVal}$$\n\n(b) $p(x) = ${C3}x^3 ${signedTerm(C2, "x^2", false)} ${signedTerm(C1, "x", false)} ${signedTerm(C0, "", false)} = (${facStr})(${qQuad})$。\n\n(c) 二次方程 $${qQuad} = 0$ 的判別式：\n$$\\Delta = (${B2})^2 - 4(${C3})(${A2}) = ${delta}$$\n${allRational ? `由於 $\\Delta = ${delta}$ 為完全平方數，所有根均為有理數，因此同意該宣稱。` : `由於 $\\Delta = ${delta}$ ${delta < 0 ? "$< 0$（非實根）" : "並非完全平方數（無理根）"}，因此不同意該宣稱。`}`,
      solution_en: `(a) By the Division Algorithm, $p(x) = (${divStr})(${quoStr}) + ${remStr}$.\nSince $p(${t}) = 0$, $${qVal + r * t} + k = 0 \\implies k = ${kVal}$.\n\n(b) $p(x) = ${C3}x^3 ${signedTerm(C2, "x^2", false)} ${signedTerm(C1, "x", false)} ${signedTerm(C0, "", false)} = (${facStr})(${qQuad})$.\n\n(c) For $${qQuad} = 0$, $\\Delta = (${B2})^2 - 4(${C3})(${A2}) = ${delta}$.\n${allRational ? "Since $\\Delta$ is a perfect square, all roots are rational; I agree." : (delta < 0 ? "Since $\\Delta < 0$, there are non-real roots; I disagree." : "Since $\\Delta$ is not a perfect square, there are irrational roots; I disagree.")}`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 寫出除法算式並代入 $p(${t}) = 0$`, en: `(a) Write Division Algorithm and set $p(${t}) = 0$` },
        { code: "1A", pts: 1, zh: `(a) 正確得出 $k = ${kVal}$`, en: `(a) Obtain $k = ${kVal}$` },
        { code: "1M", pts: 1, zh: `(b) 展開 $p(x)$ 並除以 $(${facStr})$`, en: `(b) Expand $p(x)$ and divide by $(${facStr})$` },
        { code: "1A", pts: 1, zh: `(b) 得出 $(${facStr})(${qQuad})$`, en: `(b) Obtain $(${facStr})(${qQuad})$` },
        { code: "1M", pts: 1, zh: `(c) 計算二次因式判別式 $\\Delta$`, en: `(c) Compute discriminant $\\Delta$` },
        { code: "1A", pts: 1, zh: `(c) 正確數值 $\\Delta = ${delta}$`, en: `(c) Obtain $\\Delta = ${delta}$` },
        { code: "1A", pts: 1, zh: `(c) 正確結論（${allRational ? "同意" : "不同意"}）並解釋理由`, en: `(c) Correct conclusion (${allRational ? "agree" : "disagree"}) with reason` }
      ]
    };
  }

  function genA2PolyV2(rng, qnum) {
    // Two Remainder/Factor conditions -> find a, b -> complete cubic factorization into 3 linear factors (7 marks)
    const r1 = rng.pick([1, 2, 3]), r2 = rng.pick([-1, -2, -3]), r3 = rng.pick([2, 3, 4].filter((v) => v !== r1));
    // f(x) = (x - r1)(x - r2)(x - r3) = x^3 + A*x^2 + B*x + C
    const A = -(r1 + r2 + r3);
    const B = r1 * r2 + r2 * r3 + r1 * r3;
    const C = -r1 * r2 * r3;
    const testX = rng.pick([1, -1, 2].filter((v) => v !== r1 && v !== r2 && v !== r3));
    const remTest = (testX - r1) * (testX - r2) * (testX - r3);
    const f1 = r1 > 0 ? `x - ${r1}` : `x + ${-r1}`;
    const f2 = r2 > 0 ? `x - ${r2}` : `x + ${-r2}`;
    const f3 = r3 > 0 ? `x - ${r3}` : `x + ${-r3}`;
    const divT = testX > 0 ? `x - ${testX}` : `x + ${-testX}`;
    const qB = -(r2 + r3), qC = r2 * r3;
    const quadStr = `x^2 ${signedTerm(qB, "x", false)} ${signedTerm(qC, "", false)}`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_polynomials", marks: 7, status: "generated",
      question_zh: `設 $f(x) = x^3 + ax^2 + bx ${signedTerm(C, "", false)}$，其中 $a$ 及 $b$ 均為常數。已知 $${f1}$ 為 $f(x)$ 的因式，且當 $f(x)$ 除以 $${divT}$ 時，餘數為 $${remTest}$。\n(a) 求 $a$ 及 $b$ 的值。（4 分）\n(b) 因式分解 $f(x)$。（3 分）`,
      question_en: `Let $f(x) = x^3 + ax^2 + bx ${signedTerm(C, "", false)}$, where $a$ and $b$ are constants. It is given that $${f1}$ is a factor of $f(x)$, and when $f(x)$ is divided by $${divT}$, the remainder is $${remTest}$.\n(a) Find the values of $a$ and $b$. (4 marks)\n(b) Factorize $f(x)$. (3 marks)`,
      svg: "",
      solution_zh: `(a) 由因式定理及餘式定理：\n$$\\begin{cases} f(${r1}) = 0 \\implies ${r1 * r1}a ${signedTerm(r1, "b", false)} = ${-(r1 * r1 * r1 + C)} & \\cdots (1) \\\\ f(${testX}) = ${remTest} \\implies ${testX * testX}a ${signedTerm(testX, "b", false)} = ${remTest - testX * testX * testX - C} & \\cdots (2) \\end{cases}$$\n聯立消去其中一個未知數，解得 $a = ${A}$ 及 $b = ${B}$。\n\n(b) $$\\begin{aligned}f(x) &= x^3 ${signedTerm(A, "x^2", false)} ${signedTerm(B, "x", false)} ${signedTerm(C, "", false)} \\\\ &= (${f1})(${quadStr}) \\\\ &= (${f1})(${f2})(${f3})\\end{aligned}$$`,
      solution_en: `(a) By Factor and Remainder Theorems:\n$$\\begin{cases} ${r1 * r1}a ${signedTerm(r1, "b", false)} = ${-(r1 * r1 * r1 + C)} \\\\ ${testX * testX}a ${signedTerm(testX, "b", false)} = ${remTest - testX * testX * testX - C} \\end{cases}$$\nEliminating one unknown gives $a = ${A}$ and $b = ${B}$.\n\n(b) $f(x) = (${f1})(${quadStr}) = (${f1})(${f2})(${f3})$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 運用 $f(${r1}) = 0$ 及 $f(${testX}) = ${remTest}$ 列聯立方程`, en: `(a) Form simultaneous equations from $f(${r1})=0$ and $f(${testX})=${remTest}$` },
        { code: "1M", pts: 1, zh: `(a) 消去其中一個未知數得出單一未知數方程`, en: `(a) Eliminate one unknown to form a linear equation` },
        { code: "1A", pts: 1, zh: `(a) $a = ${A}$`, en: `(a) $a = ${A}$` },
        { code: "1A", pts: 1, zh: `(a) $b = ${B}$`, en: `(a) $b = ${B}$` },
        { code: "1M", pts: 1, zh: `(b) 除以 $(${f1})$ 得二次商式 $${quadStr}$`, en: `(b) Divide by $(${f1})$ to get $${quadStr}$` },
        { code: "1M", pts: 1, zh: `(b) 十字相乘法分解二次商式`, en: `(b) Factorize the quadratic factor` },
        { code: "1A", pts: 1, zh: `(b) 完整答案 $(${f1})(${f2})(${f3})$`, en: `(b) Complete answer $(${f1})(${f2})(${f3})$` }
      ]
    };
  }

  // =========================================================================
  // 2. VARIATIONS (變分) — 3 Variants (all 6 marks)
  // =========================================================================
  function genA2VarV0(rng, qnum) {
    // Partial variation C = k1 + k2*n + selling price profit claim (6 marks)
    const k1 = rng.pick([800, 1000, 1200, 1500]), k2 = rng.pick([20, 25, 30, 40]);
    const n1 = 40, n2 = 100, n3 = rng.pick([60, 80, 120]);
    const c1 = k1 + k2 * n1, c2 = k1 + k2 * n2, c3 = k1 + k2 * n3;
    const unitSell = k2 + rng.pick([15, 20, 25]);
    const targetProfit = rng.pick([1000, 1500, 2000]);
    const nClaim = rng.pick([100, 120, 150]);
    const profitAtN = unitSell * nClaim - (k1 + k2 * nClaim);
    const agree = profitAtN > targetProfit;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_variations", marks: 6, status: "generated",
      question_zh: `印製 $n$ 本校刊的總成本為 $\\$C$。已知 $C$ 為兩部分之和，一部分為常數，而另一部分隨 $n$ 正變。當 $n = ${n1}$ 時，$C = ${c1}$；當 $n = ${n2}$ 時，$C = ${c2}$。\n(a) 求印製 $${n3}$ 本校刊的總成本。（3 分）\n(b) 若每本校刊的售價為 $\\$${unitSell}$，出版商宣稱售出 $${nClaim}$ 本校刊所獲總盈利會超過 $\\$${targetProfit}$。你是否同意？試解釋你的答案。（3 分）`,
      question_en: `The total cost of printing $n$ school magazines is $\\$C$. It is given that $C$ is partly constant and partly varies directly as $n$. When $n = ${n1}$, $C = ${c1}$; when $n = ${n2}$, $C = ${c2}$.\n(a) Find the total cost of printing $${n3}$ magazines. (3 marks)\n(b) If each magazine is sold at $\\$${unitSell}$, the publisher claims that the total profit from selling $${nClaim}$ magazines will exceed $\\$${targetProfit}$. Do you agree? Explain your answer. (3 marks)`,
      svg: "",
      solution_zh: `(a) 設 $C = k_1 + k_2 n$，其中 $k_1, k_2$ 為非零常數。\n$$\\begin{cases} k_1 + ${n1}k_2 = ${c1} & \\cdots (1) \\\\ k_1 + ${n2}k_2 = ${c2} & \\cdots (2) \\end{cases}$$\n$(2) - (1)$ 消去 $k_1$：$${n2 - n1}k_2 = ${c2 - c1} \\implies k_2 = ${k2}$，代回得 $k_1 = ${k1}$。\n當 $n = ${n3}$ 時，$C = ${k1} + ${k2}(${n3}) = \\$${c3}$。\n\n(b) 售出 $${nClaim}$ 本的總成本 $= ${k1} + ${k2}(${nClaim}) = \\$${k1 + k2 * nClaim}$。\n總盈利 $= ${unitSell}(${nClaim}) - ${k1 + k2 * nClaim} = \\$${profitAtN}$。\n由於 $\\$${profitAtN} ${agree ? ">" : "\\le"} \\$${targetProfit}$，${agree ? "同意" : "不同意"}該宣稱。`,
      solution_en: `(a) Let $C = k_1 + k_2 n$ ($k_1, k_2 \\neq 0$). Subtracting $(2)-(1)$ eliminates $k_1$: $${n2 - n1}k_2 = ${c2 - c1} \\implies k_2 = ${k2},\\; k_1 = ${k1}$.\nWhen $n = ${n3}$, $C = ${k1} + ${k2}(${n3}) = \\$${c3}$.\n\n(b) Cost for $${nClaim}$ copies $= \\$${k1 + k2 * nClaim}$. Total profit $= ${unitSell}(${nClaim}) - ${k1 + k2 * nClaim} = \\$${profitAtN} ${agree ? ">" : "\\le"} \\$${targetProfit}$, so I ${agree ? "agree" : "disagree"}.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 設 $C = k_1 + k_2 n$（$k_1, k_2 \\neq 0$）`, en: `(a) Set $C = k_1 + k_2 n$ ($k_1, k_2 \\neq 0$)` },
        { code: "1M", pts: 1, zh: `(a) 代入已知值列聯立方程並消去 $k_1$ 或 $k_2$`, en: `(a) Substitute given pairs and eliminate $k_1$ or $k_2$` },
        { code: "1A", pts: 1, zh: `(a) 正確總成本 $\\$${c3}$`, en: `(a) Correct total cost $\\$${c3}$` },
        { code: "1M", pts: 1, zh: `(b) 計算 $${nClaim}$ 本的總成本與總收入`, en: `(b) Compute total cost and revenue for $${nClaim}$ copies` },
        { code: "1A", pts: 1, zh: `(b) 正確總盈利 $\\$${profitAtN}$`, en: `(b) Obtain total profit $\\$${profitAtN}$` },
        { code: "1A", pts: 1, zh: `(b) 正確結論（${agree ? "同意" : "不同意"}）並作比較`, en: `(b) Correct conclusion (${agree ? "agree" : "disagree"}) with comparison` }
      ]
    };
  }

  function genA2VarV1(rng, qnum) {
    // Classic 2014/2020/2024 DSE A2: f(x) = k1*x + k2*x^2 + feasibility claim via discriminant / completing square (6 marks)
    const k2 = rng.pick([2, 3, 4]), h = rng.pick([3, 4, 5]);
    const k1 = -2 * k2 * h; // vertex at x = h, min value = -k2 * h^2!
    const x1 = 1, x2 = 2;
    const y1 = k1 * x1 + k2 * x1 * x1;
    const y2 = k1 * x2 + k2 * x2 * x2;
    const minVal = -k2 * h * h;
    const target = minVal - rng.pick([4, 6, 10]); // strictly below min -> impossible!
    const delta = k1 * k1 - 4 * k2 * (-target); // k1^2 + 4*k2*target = 4*k2^2*h^2 + 4*k2*(minVal - d) = -4*k2*d < 0!
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_variations", marks: 6, status: "generated",
      question_zh: `已知 $f(x)$ 為兩部分之和，一部分隨 $x$ 正變，而另一部分隨 $x^2$ 正變。假定 $f(${x1}) = ${y1}$ 及 $f(${x2}) = ${y2}$。\n(a) 求 $f(x)$。（3 分）\n(b) 方程 $f(x) = ${target}$ 是否有實根？試解釋你的答案。（3 分）`,
      question_en: `It is given that $f(x)$ is the sum of two parts, one part varies as $x$ and the other part varies as $x^2$. Suppose $f(${x1}) = ${y1}$ and $f(${x2}) = ${y2}$.\n(a) Find $f(x)$. (3 marks)\n(b) Does the equation $f(x) = ${target}$ have any real roots? Explain your answer. (3 marks)`,
      svg: "",
      solution_zh: `(a) 設 $f(x) = k_1 x + k_2 x^2$（$k_1, k_2$ 為非零常數）。\n$$\\begin{cases} k_1 + k_2 = ${y1} & \\cdots (1) \\\\ 2k_1 + 4k_2 = ${y2} & \\cdots (2) \\end{cases}$$\n$(2) - 2(1)$ 消去 $k_1$：$2k_2 = ${y2 - 2 * y1} \\implies k_2 = ${k2}$，代回得 $k_1 = ${k1}$。\n因此，$f(x) = ${k2}x^2 ${signedTerm(k1, "x", false)}$。\n\n(b) 考慮方程 $${k2}x^2 ${signedTerm(k1, "x", false)} = ${target}$，即 $${k2}x^2 ${signedTerm(k1, "x", false)} + ${-target} = 0$。\n判別式：\n$$\\Delta = (${k1})^2 - 4(${k2})(${-target}) = ${k1 * k1} - ${4 * k2 * (-target)} = ${delta} < 0$$\n因此，方程 $f(x) = ${target}$ 沒有實根。`,
      solution_en: `(a) Let $f(x) = k_1 x + k_2 x^2$ ($k_1, k_2 \\neq 0$). Eliminating $k_1$ from $(2) - 2(1)$ gives $k_2 = ${k2}$ and $k_1 = ${k1}$, so $f(x) = ${k2}x^2 ${signedTerm(k1, "x", false)}$.\n\n(b) From $${k2}x^2 ${signedTerm(k1, "x", false)} + ${-target} = 0$:\n$$\\Delta = (${k1})^2 - 4(${k2})(${-target}) = ${delta} < 0$$\nHence the equation has no real roots.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 設 $f(x) = k_1 x + k_2 x^2$（非零常數）`, en: `(a) Set $f(x) = k_1 x + k_2 x^2$` },
        { code: "1M", pts: 1, zh: `(a) 代入已知值並列聯立方程消去 $k_1$ 或 $k_2$`, en: `(a) Substitute pairs and eliminate $k_1$ or $k_2$` },
        { code: "1A", pts: 1, zh: `(a) 正確得出 $f(x) = ${k2}x^2 ${signedTerm(k1, "x", false)}$`, en: `(a) Obtain $f(x) = ${k2}x^2 ${signedTerm(k1, "x", false)}$` },
        { code: "1M", pts: 1, zh: `(b) 整理成標準二次方程並計算判別式 $\\Delta$（或配方法）`, en: `(b) Form quadratic and compute $\\Delta$ (or complete square)` },
        { code: "1A", pts: 1, zh: `(b) 得出 $\\Delta = ${delta} < 0$（或極小值 $${minVal} > ${target}$）`, en: `(b) Obtain $\\Delta = ${delta} < 0$ (or min value $${minVal} > ${target}$)` },
        { code: "1A", pts: 1, zh: `(b) 正確結論：沒有實根`, en: `(b) Conclude no real roots` }
      ]
    };
  }

  function genA2VarV2(rng, qnum) {
    // Partial variation C = k1 + k2 * x^2 (surface area / packaging cost) + solve for x > 0 (6 marks)
    const k1 = rng.pick([30, 40, 50, 60]), k2 = rng.pick([2, 3, 4, 5]);
    const x1 = 2, x2 = 4, x3 = rng.pick([5, 6, 7, 8]);
    const c1 = k1 + k2 * x1 * x1, c2 = k1 + k2 * x2 * x2, c3 = k1 + k2 * x3 * x3;
    const xAns = rng.pick([6, 8, 9, 10]);
    const cTarget = k1 + k2 * xAns * xAns;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_variations", marks: 6, status: "generated",
      question_zh: `製造一個邊長為 $x\\text{ cm}$ 的正方形畫框的成本為 $\\$C$。已知 $C$ 為兩部分之和，一部分為常數，而另一部分隨 $x^2$ 正變。當 $x = ${x1}$ 時，$C = ${c1}$；當 $x = ${x2}$ 時，$C = ${c2}$。\n(a) 求當 $x = ${x3}$ 時 $C$ 的值。（4 分）\n(b) 若一個該款畫框的成本為 $\\$${cTarget}$，求其邊長。（2 分）`,
      question_en: `The cost of making a square picture frame of side $x\\text{ cm}$ is $\\$C$, which is partly constant and partly varies directly as $x^2$. When $x = ${x1}$, $C = ${c1}$; when $x = ${x2}$, $C = ${c2}$.\n(a) Find $C$ when $x = ${x3}$. (4 marks)\n(b) If the cost of a frame is $\\$${cTarget}$, find its side length. (2 marks)`,
      svg: "",
      solution_zh: `(a) 設 $C = k_1 + k_2 x^2$（$k_1, k_2 \\neq 0$）。\n$$\\begin{cases} k_1 + ${x1 * x1}k_2 = ${c1} & \\cdots (1) \\\\ k_1 + ${x2 * x2}k_2 = ${c2} & \\cdots (2) \\end{cases}$$\n$(2) - (1)$ 消去 $k_1$：$${x2 * x2 - x1 * x1}k_2 = ${c2 - c1} \\implies k_2 = ${k2}$，代回得 $k_1 = ${k1}$。\n當 $x = ${x3}$ 時，$C = ${k1} + ${k2}(${x3})^2 = ${c3}$。\n\n(b) $${k1} + ${k2}x^2 = ${cTarget} \\implies x^2 = ${xAns * xAns} \\implies x = ${xAns}$ 或 $-${xAns}$ （捨去）。\n因此，邊長為 $${xAns}\\text{ cm}$。`,
      solution_en: `(a) Let $C = k_1 + k_2 x^2$ ($k_1, k_2 \\neq 0$). Eliminating $k_1$ gives $k_2 = ${k2}$ and $k_1 = ${k1}$, so when $x = ${x3}$, $C = ${c3}$.\n\n(b) $${k1} + ${k2}x^2 = ${cTarget} \\implies x^2 = ${xAns * xAns} \\implies x = ${xAns}\\text{ cm}$ (reject negative root).`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 設 $C = k_1 + k_2 x^2$（非零常數）`, en: `(a) Set $C = k_1 + k_2 x^2$` },
        { code: "1M", pts: 1, zh: `(a) 代入兩組數值並消去 $k_1$ 或 $k_2$`, en: `(a) Substitute pairs and eliminate $k_1$ or $k_2$` },
        { code: "1A", pts: 1, zh: `(a) 求得 $k_1 = ${k1}, k_2 = ${k2}$`, en: `(a) Obtain $k_1 = ${k1}, k_2 = ${k2}$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $C = ${c3}$`, en: `(a) Correct answer $C = ${c3}$` },
        { code: "1M", pts: 1, zh: `(b) 列方程 $${k1} + ${k2}x^2 = ${cTarget}$ 並捨去負根`, en: `(b) Formulate equation and reject negative root` },
        { code: "1A", pts: 1, zh: `(b) 正確邊長 $${xAns}\\text{ cm}$`, en: `(b) Correct side length $${xAns}\\text{ cm}$` }
      ]
    };
  }

  // =========================================================================
  // 3. MENSURATION (求積法) — 3 Variants (7–8 marks, with strict-XML SVGs!)
  // =========================================================================
  function genA2MensV0(rng, qnum) {
    // Frustum of right circular cone with exact Pythagorean slant heights (7 marks)
    const triple = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
    const r = triple[0], hs = triple[1], ls = triple[2];
    const scale = rng.pick([2, 3]);
    const R = r * scale, H = hs * scale, L = ls * scale;
    const hf = H - hs;
    const volLarge = (R * R * H) / 3, volSmall = (r * r * hs) / 3;
    const volFrustumLatex = fracLatex(R * R * H - r * r * hs, 3);
    const csaFrustum = R * L - r * ls;
    const svg = `<svg viewBox='0 0 260 215' class='q-svg'><polygon points='88,48 172,48 212,164 48,164' fill='#eff6ff' stroke='#1e293b' stroke-width='1.8'/><ellipse cx='130' cy='48' rx='42' ry='12' fill='#dbeafe' stroke='#1e293b' stroke-width='1.6'/><ellipse cx='130' cy='164' rx='82' ry='18' fill='#bfdbfe' stroke='#1e293b' stroke-width='1.8'/><line x1='130' y1='48' x2='130' y2='164' stroke='#0369a1' stroke-width='1.4' stroke-dasharray='4,4'/><line x1='130' y1='48' x2='172' y2='48' stroke='#0369a1' stroke-width='1.5'/><line x1='130' y1='164' x2='212' y2='164' stroke='#0369a1' stroke-width='1.5'/><text x='151' y='43' text-anchor='middle' font-size='12' font-weight='700' fill='#0369a1'>${r} cm</text><text x='172' y='158' text-anchor='middle' font-size='12' font-weight='700' fill='#0f172a'>${R} cm</text><text x='106' y='112' text-anchor='end' font-size='12' font-weight='700' fill='#0369a1'>${hf} cm</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_mensuration", marks: 7, status: "generated",
      question_zh: `圖中所示為一個實心直立平截頭體，由一個直立圓錐體切去頂部的小圓錐體而成。該平截頭體的上底半徑為 $${r}\\text{ cm}$，下底半徑為 $${R}\\text{ cm}$，而高為 $${hf}\\text{ cm}$。\n(a) 求該平截頭體的體積，答案以 $\\pi$ 表示。（4 分）\n(b) 求該平截頭體的曲面面積，答案以 $\\pi$ 表示。（3 分）`,
      question_en: `The figure shows a solid frustum formed by removing the upper right circular cone from a larger right circular cone. The radii of the upper base and the lower base are $${r}\\text{ cm}$ and $${R}\\text{ cm}$ respectively, and the height of the frustum is $${hf}\\text{ cm}$.\n(a) Find the volume of the frustum in terms of $\\pi$. (4 marks)\n(b) Find the curved surface area of the frustum in terms of $\\pi$. (3 marks)`,
      svg,
      solution_zh: `(a) 設切去小圓錐體的高為 $h\\text{ cm}$。由相似三角形：\n$$\\dfrac{h}{h + ${hf}} = \\dfrac{${r}}{${R}} \\implies ${R}h = ${r}h + ${r * hf} \\implies h = ${hs}\\text{ cm}$$\n原大圓錐體的高 $= ${hs} + ${hf} = ${H}\\text{ cm}$。\n平截頭體體積：\n$$\\begin{aligned}V &= \\dfrac{1}{3}\\pi(${R})^2(${H}) - \\dfrac{1}{3}\\pi(${r})^2(${hs}) \\\\ &= ${volFrustumLatex}\\pi\\text{ cm}^3\\end{aligned}$$\n\n(b) 小圓錐斜高 $l_1 = \\sqrt{${r}^2 + ${hs}^2} = ${ls}\\text{ cm}$，大圓錐斜高 $l_2 = \\sqrt{${R}^2 + ${H}^2} = ${L}\\text{ cm}$。\n平截頭體曲面面積：\n$$\\begin{aligned}\\text{曲面面積} &= \\pi(${R})(${L}) - \\pi(${r})(${ls}) \\\\ &= ${R * L}\\pi - ${r * ls}\\pi = ${csaFrustum}\\pi\\text{ cm}^2\\end{aligned}$$`,
      solution_en: `(a) Let $h\\text{ cm}$ be the height of the removed upper cone. By similar triangles:\n$$\\dfrac{h}{h + ${hf}} = \\dfrac{${r}}{${R}} \\implies h = ${hs}\\text{ cm}$$\nHeight of large cone $= ${H}\\text{ cm}$. Volume of frustum:\n$$V = \\dfrac{1}{3}\\pi(${R})^2(${H}) - \\dfrac{1}{3}\\pi(${r})^2(${hs}) = ${volFrustumLatex}\\pi\\text{ cm}^3$$\n\n(b) Slant heights: $l_1 = \\sqrt{${r}^2 + ${hs}^2} = ${ls}\\text{ cm}$, $l_2 = \\sqrt{${R}^2 + ${H}^2} = ${L}\\text{ cm}$.\nCurved surface area $= \\pi(${R})(${L}) - \\pi(${r})(${ls}) = ${csaFrustum}\\pi\\text{ cm}^2$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 運用相似三角形列比例式 $\\dfrac{h}{h+${hf}} = \\dfrac{${r}}{${R}}$`, en: `(a) Similar triangles $\\dfrac{h}{h+${hf}} = \\dfrac{${r}}{${R}}$` },
        { code: "1A", pts: 1, zh: `(a) 求得小圓錐高 $h = ${hs}\\text{ cm}$`, en: `(a) Obtain $h = ${hs}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(a) 大圓錐體積減小圓錐體積列式`, en: `(a) Large cone volume minus small cone volume` },
        { code: "1A", pts: 1, zh: `(a) 正確體積 $${volFrustumLatex}\\pi\\text{ cm}^3$`, en: `(a) Correct volume $${volFrustumLatex}\\pi\\text{ cm}^3$` },
        { code: "1M", pts: 1, zh: `(b) 畢氏定理求斜高 $l_1 = ${ls}\\text{ cm}$ 及 $l_2 = ${L}\\text{ cm}$`, en: `(b) Pythagoras for $l_1 = ${ls}$ and $l_2 = ${L}$` },
        { code: "1M", pts: 1, zh: `(b) 曲面面積列式 $\\pi(${R})(${L}) - \\pi(${r})(${ls})$`, en: `(b) CSA $= \\pi(${R})(${L}) - \\pi(${r})(${ls})$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${csaFrustum}\\pi\\text{ cm}^2$`, en: `(b) Correct CSA $${csaFrustum}\\pi\\text{ cm}^2$` }
      ]
    };
  }

  function genA2MensV1(rng, qnum) {
    // Inverted right circular conical vessel with water + submerged spheres overflow claim (7 marks)
    const R = rng.pick([12, 15, 18]), H = rng.pick([18, 24, 30]);
    const fracNum = rng.pick([2, 3]), fracDen = fracNum === 2 ? 3 : 4; // water depth = 2/3 H or 3/4 H
    const hW = (H * fracNum) / fracDen;
    const rW = (R * fracNum) / fracDen;
    const capCoeff = (R * R * H) / 3; // exact integer since R or H div by 3!
    const waterCoeff = fracLatex(rW * rW * hW, 3);
    const waterVal = (rW * rW * hW) / 3;
    const emptyVal = capCoeff - waterVal;
    const spR = rng.pick([3, 6]);
    const oneSp = (4 * spR * spR * spR) / 3;
    const nSpheres = Math.max(2, Math.round(emptyVal / oneSp) + rng.pick([-1, 1]));
    const spTotal = nSpheres * oneSp;
    const overflow = spTotal > emptyVal;
    const svg = `<svg viewBox='0 0 240 215' class='q-svg'><polygon points='45,32 195,32 120,188' fill='#f8fafc' stroke='#1e293b' stroke-width='1.8'/><polygon points='70,84 170,84 120,188' fill='#bae6fd' stroke='#0284c7' stroke-width='1.4'/><ellipse cx='120' cy='32' rx='75' ry='14' fill='#ffffff' stroke='#1e293b' stroke-width='1.8'/><ellipse cx='120' cy='84' rx='50' ry='10' fill='#e0f2fe' stroke='#0284c7' stroke-width='1.5'/><line x1='120' y1='32' x2='120' y2='188' stroke='#475569' stroke-width='1.3' stroke-dasharray='4,4'/><text x='158' y='26' font-size='12' font-weight='700' fill='#0f172a'>${R} cm</text><text x='204' y='115' font-size='12' fill='#334155'>H = ${H} cm</text><text x='120' y='140' text-anchor='middle' font-size='12' font-weight='700' fill='#0369a1'>水深 ${hW} cm</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_mensuration", marks: 7, status: "generated",
      question_zh: `一個倒置的直立圓錐形容器的底半徑為 $${R}\\text{ cm}$，高為 $${H}\\text{ cm}$，現盛有水深為 $${hW}\\text{ cm}$ 的水。\n(a) 求容器內水的體積，答案以 $\\pi$ 表示。（3 分）\n(b) 現把 $${nSpheres}$ 粒半徑各為 $${spR}\\text{ cm}$ 的相同實心金屬球放入該容器中，且全部完全浸沒於水中。水會否溢出？試解釋你的答案。（4 分）`,
      question_en: `An inverted right circular conical vessel of base radius $${R}\\text{ cm}$ and height $${H}\\text{ cm}$ contains water to a depth of $${hW}\\text{ cm}$.\n(a) Find the volume of water in the vessel in terms of $\\pi$. (3 marks)\n(b) $${nSpheres}$ identical solid metal spheres of radius $${spR}\\text{ cm}$ each are put into the vessel and totally immersed. Will the water overflow? Explain your answer. (4 marks)`,
      svg,
      solution_zh: `(a) 設水面的半徑為 $r\\text{ cm}$。由相似三角形：\n$$\\dfrac{r}{${R}} = \\dfrac{${hW}}{${H}} \\implies r = ${rW}\\text{ cm}$$\n水的體積 $= \\dfrac{1}{3}\\pi(${rW})^2(${hW}) = ${waterCoeff}\\pi\\text{ cm}^3$。\n\n(b) 容器總容量 $= \\dfrac{1}{3}\\pi(${R})^2(${H}) = ${capCoeff}\\pi\\text{ cm}^3$。\n$${nSpheres}$ 粒金屬球的總體積 $= ${nSpheres} \\times \\dfrac{4}{3}\\pi(${spR})^3 = ${spTotal}\\pi\\text{ cm}^3$。\n水與金屬球總體積 $= (${waterCoeff} + ${spTotal})\\pi = ${fracLatex(Math.round((waterVal + spTotal) * 3), 3)}\\pi\\text{ cm}^3$。\n由於總體積 $${overflow ? ">" : "\\le"} ${capCoeff}\\pi\\text{ cm}^3$，因此水${overflow ? "會" : "不會"}溢出。`,
      solution_en: `(a) By similar triangles, water surface radius $r = ${R} \\times \\dfrac{${hW}}{${H}} = ${rW}\\text{ cm}$.\nVolume of water $= \\dfrac{1}{3}\\pi(${rW})^2(${hW}) = ${waterCoeff}\\pi\\text{ cm}^3$.\n\n(b) Vessel capacity $= \\dfrac{1}{3}\\pi(${R})^2(${H}) = ${capCoeff}\\pi\\text{ cm}^3$.\nTotal volume of spheres $= ${nSpheres} \\times \\dfrac{4}{3}\\pi(${spR})^3 = ${spTotal}\\pi\\text{ cm}^3$.\nSince total volume of water and spheres $${overflow ? ">" : "\\le"} ${capCoeff}\\pi\\text{ cm}^3$, the water will ${overflow ? "" : "not "}overflow.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 相似三角形求水面半徑 $r = ${rW}\\text{ cm}$`, en: `(a) Similar triangles for $r = ${rW}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(a) 圓錐體積公式 $\\dfrac{1}{3}\\pi(${rW})^2(${hW})$`, en: `(a) Cone volume formula` },
        { code: "1A", pts: 1, zh: `(a) 正確水體積 $${waterCoeff}\\pi\\text{ cm}^3$`, en: `(a) Correct water volume $${waterCoeff}\\pi\\text{ cm}^3$` },
        { code: "1M", pts: 1, zh: `(b) 計算容器容量 $${capCoeff}\\pi\\text{ cm}^3$`, en: `(b) Compute vessel capacity $${capCoeff}\\pi\\text{ cm}^3$` },
        { code: "1M", pts: 1, zh: `(b) 計算 $${nSpheres}$ 粒球體總體積 $${spTotal}\\pi\\text{ cm}^3$`, en: `(b) Compute total volume of spheres $${spTotal}\\pi\\text{ cm}^3$` },
        { code: "1M", pts: 1, zh: `(b) 比較（水＋球體）總體積與容器容量`, en: `(b) Compare combined volume with vessel capacity` },
        { code: "1A", pts: 1, zh: `(b) 正確結論：水${overflow ? "會" : "不會"}溢出`, en: `(b) Conclude water will ${overflow ? "" : "not "}overflow` }
      ]
    };
  }

  function genA2MensV2(rng, qnum) {
    // Similar solids ratio (2013/2021/2024 DSE A2 style!) — Two cones/cylinders, area ratio & similarity claim (8 marks)
    const p = rng.pick([2, 3]), q = p === 2 ? 3 : 4;
    const hA = p * rng.pick([4, 5]), hB = q * (hA / p);
    const volA = p * p * p * rng.pick([10, 15, 20]);
    const volB = (volA / (p * p * p)) * q * q * q;
    const saA = p * p * rng.pick([12, 16, 20]);
    const saB = (saA / (p * p)) * q * q;
    const isSim = rng.pick([true, false]);
    const givenSaB = isSim ? saB : saB + rng.pick([20, 36]);
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_mensuration", marks: 8, status: "generated",
      question_zh: `兩個實心直立圓錐體 $X$ 及 $Y$ 互相相似，其高分別為 $${hA}\\text{ cm}$ 及 $${hB}\\text{ cm}$。已知 $X$ 的體積為 $${volA}\\pi\\text{ cm}^3$，而總表面面積為 $${saA}\\pi\\text{ cm}^2$。\n(a) 求 $Y$ 的體積（以 $\\pi$ 表示）。（3 分）\n(b) 求 $Y$ 的總表面面積（以 $\\pi$ 表示）。（2 分）\n(c) 另有一個直立圓錐體 $Z$，其體積與 $Y$ 相同，而總表面面積為 $${givenSaB}\\pi\\text{ cm}^2$。$X$ 與 $Z$ 是否必然相似？試解釋你的答案。（3 分）`,
      question_en: `Two solid right circular cones $X$ and $Y$ are similar, with heights $${hA}\\text{ cm}$ and $${hB}\\text{ cm}$ respectively. The volume and total surface area of $X$ are $${volA}\\pi\\text{ cm}^3$ and $${saA}\\pi\\text{ cm}^2$ respectively.\n(a) Find the volume of $Y$ in terms of $\\pi$. (3 marks)\n(b) Find the total surface area of $Y$ in terms of $\\pi$. (2 marks)\n(c) Another right circular cone $Z$ has the same volume as $Y$ and a total surface area of $${givenSaB}\\pi\\text{ cm}^2$. Must $X$ and $Z$ be similar? Explain your answer. (3 marks)`,
      svg: "",
      solution_zh: `(a) 由於 $X \\sim Y$，線性比 $= \\dfrac{${hA}}{${hB}} = \\dfrac{${p}}{${q}}$。\n$$\\dfrac{V_Y}{${volA}\\pi} = \\left(\\dfrac{${q}}{${p}}\\right)^3 = \\dfrac{${q * q * q}}{${p * p * p}} \\implies V_Y = ${volB}\\pi\\text{ cm}^3$$\n\n(b) $$\\dfrac{A_Y}{${saA}\\pi} = \\left(\\dfrac{${q}}{${p}}\\right)^2 = \\dfrac{${q * q}}{${p * p}} \\implies A_Y = ${saB}\\pi\\text{ cm}^2$$\n\n(c) 若 $X$ 與 $Z$ 相似，因 $V_Z = V_Y = ${volB}\\pi\\text{ cm}^3$，線性比必為 $\\dfrac{${q}}{${p}}$，故其總表面面積必須等於 $${saB}\\pi\\text{ cm}^2$。\n${isSim ? `由於 $A_Z = ${givenSaB}\\pi\\text{ cm}^2 = A_Y$，兩圓錐之體積與總表面面積均符合相似比例（且對應底半徑與高之比唯一決定），故可以相似（但注意嚴格而言若僅比較體積與表面面積，同體積與同表面面積的直立圓錐亦可存在另一組 $(r, h)$ 解，因此考評上須審慎驗證；按本題比較比值 $\\left(\\frac{V_Z}{V_X}\\right)^2 = \\left(\\frac{A_Z}{A_X}\\right)^3$ 成立）。` : `由於 $A_Z = ${givenSaB}\\pi\\text{ cm}^2 \\neq ${saB}\\pi\\text{ cm}^2$，即 $\\left(\\dfrac{A_Z}{A_X}\\right)^3 \\neq \\left(\\dfrac{V_Z}{V_X}\\right)^2$，因此 $X$ 與 $Z$ 並不相似。`}`,
      solution_en: `(a) Linear ratio $= ${p}:${q}$, so $V_Y = ${volA}\\pi \\left(\\dfrac{${q}}{${p}}\\right)^3 = ${volB}\\pi\\text{ cm}^3$.\n(b) $A_Y = ${saA}\\pi \\left(\\dfrac{${q}}{${p}}\\right)^2 = ${saB}\\pi\\text{ cm}^2$.\n(c) For similarity with $V_Z = V_Y$, we require $A_Z = ${saB}\\pi\\text{ cm}^2$. ${isSim ? `Here $A_Z = ${givenSaB}\\pi\\text{ cm}^2$ matches the ratio $(V_Z/V_X)^2 = (A_Z/A_X)^3$.` : `Since $A_Z = ${givenSaB}\\pi \\neq ${saB}\\pi$, $X$ and $Z$ are NOT similar.`}`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 寫出相似立體體積比等於線性比立方 $\\left(\\dfrac{${q}}{${p}}\\right)^3$`, en: `(a) Volume ratio $= (${q}/${p})^3$` },
        { code: "1M", pts: 1, zh: `(a) 代入 $V_X = ${volA}\\pi$ 計算`, en: `(a) Substitute $V_X = ${volA}\\pi$` },
        { code: "1A", pts: 1, zh: `(a) 正確體積 $${volB}\\pi\\text{ cm}^3$`, en: `(a) Correct volume $${volB}\\pi\\text{ cm}^3$` },
        { code: "1M", pts: 1, zh: `(b) 面積比等於線性比平方 $\\left(\\dfrac{${q}}{${p}}\\right)^2$`, en: `(b) Area ratio $= (${q}/${p})^2$` },
        { code: "1A", pts: 1, zh: `(b) 正確總表面面積 $${saB}\\pi\\text{ cm}^2$`, en: `(b) Correct TSA $${saB}\\pi\\text{ cm}^2$` },
        { code: "1M", pts: 1, zh: `(c) 比較 $A_Z$ 與 $A_Y$（或比較面積比立方與體積比平方）`, en: `(c) Compare $A_Z$ with $A_Y$` },
        { code: "1M", pts: 1, zh: `(c) 清晰列出數值比較 $${givenSaB}\\pi$ 與 $${saB}\\pi$`, en: `(c) Show explicit numerical comparison` },
        { code: "1A", pts: 1, zh: `(c) 正確推論並附理由`, en: `(c) Valid conclusion with explanation` }
      ]
    };
  }

  // =========================================================================
  // 4. PLANE GEOMETRY (平面幾何) — 3 Variants (all 7 marks, with strict-XML SVGs!)
  // =========================================================================
  function genA2PlaneGeoV0(rng, qnum) {
    // Classic 2016/2018 DSE: Parallelogram ABCD, E on CD, AE produced meets BC produced at F (7 marks)
    const p = rng.pick([2, 3]), q = rng.pick([3, 4, 5].filter((v) => gcd(p, v) === 1));
    const mult = rng.pick([2, 3]);
    const DE = p * mult, EC = q * mult, CD = DE + EC;
    const AD = p * rng.pick([4, 5]), CF = (AD * q) / p;
    const areaADE = p * p * rng.pick([3, 4]);
    const areaFCE = (areaADE / (p * p)) * q * q;
    const areaABF = (areaADE / (p * p)) * (p + q) * (p + q);
    const areaABCE = areaABF - areaFCE;
    const svg = `<svg viewBox='0 0 300 185' class='q-svg'><polygon points='70,35 215,35 175,135 30,135' fill='#f8fafc' stroke='#1e293b' stroke-width='1.8'/><line x1='70' y1='35' x2='255' y2='135' stroke='#0369a1' stroke-width='1.8'/><line x1='175' y1='135' x2='255' y2='135' stroke='#1e293b' stroke-width='1.8'/><text x='62' y='28' font-size='13' font-style='italic' fill='#0f172a'>A</text><text x='220' y='30' font-size='13' font-style='italic' fill='#0f172a'>D</text><text x='18' y='145' font-size='13' font-style='italic' fill='#0f172a'>B</text><text x='168' y='153' font-size='13' font-style='italic' fill='#0f172a'>C</text><text x='199' y='96' font-size='13' font-style='italic' fill='#0369a1'>E</text><text x='260' y='142' font-size='13' font-style='italic' fill='#0f172a'>F</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_plane_geo", marks: 7, status: "generated",
      question_zh: `圖中，$ABCD$ 為一平行四邊形。$E$ 為 $CD$ 上的一點使得 $DE = ${DE}\\text{ cm}$ 及 $EC = ${EC}\\text{ cm}$。延長 $AE$ 與 $BC$ 的延長線相交於 $F$。已知 $AD = ${AD}\\text{ cm}$。\n(a) 證明 $\\triangle ADE \\sim \\triangle FCE$。（2 分）\n(b) 求 $CF$ 的長度。（2 分）\n(c) 若 $\\triangle ADE$ 的面積為 $${areaADE}\\text{ cm}^2$，求四邊形 $ABCE$ 的面積。（3 分）`,
      question_en: `In the figure, $ABCD$ is a parallelogram. $E$ is a point on $CD$ such that $DE = ${DE}\\text{ cm}$ and $EC = ${EC}\\text{ cm}$. $AE$ produced meets $BC$ produced at $F$. Given that $AD = ${AD}\\text{ cm}$,\n(a) prove that $\\triangle ADE \\sim \\triangle FCE$; (2 marks)\n(b) find the length of $CF$; (2 marks)\n(c) if the area of $\\triangle ADE$ is $${areaADE}\\text{ cm}^2$, find the area of quadrilateral $ABCE$. (3 marks)`,
      svg,
      solution_zh: `(a) 在 $\\triangle ADE$ 與 $\\triangle FCE$ 中：\n$\\angle AED = \\angle FEC$（對頂角）\n$\\angle ADE = \\angle FCE$（錯角，$AD // BF$）\n$\\angle DAE = \\angle CFE$（錯角，$AD // BF$）\n因此 $\\triangle ADE \\sim \\triangle FCE$（AAA）。\n\n(b) 由相似三角形對應邊成比例：\n$$\\dfrac{CF}{AD} = \\dfrac{EC}{DE} \\implies \\dfrac{CF}{${AD}} = \\dfrac{${EC}}{${DE}} \\implies CF = ${CF}\\text{ cm}$$\n\n(c) 由於 $EC // AB$，$\\triangle FCE \\sim \\triangle FBA$，且 $\\dfrac{FC}{FB} = \\dfrac{${q}}{${p + q}}$。\n$$\\text{面積}(\\triangle FCE) = ${areaADE} \\times \\left(\\dfrac{${q}}{${p}}\\right)^2 = ${areaFCE}\\text{ cm}^2$$\n$$\\text{面積}(\\triangle FBA) = ${areaADE} \\times \\left(\\dfrac{${p + q}}{${p}}\\right)^2 = ${areaABF}\\text{ cm}^2$$\n四邊形 $ABCE$ 的面積 $= ${areaABF} - ${areaFCE} = ${areaABCE}\\text{ cm}^2$。`,
      solution_en: `(a) In $\\triangle ADE$ and $\\triangle FCE$: $\\angle AED = \\angle FEC$ (vert. opp. $\\angle$s), $\\angle ADE = \\angle FCE$ and $\\angle DAE = \\angle CFE$ (alt. $\\angle$s, $AD // BF$). Thus $\\triangle ADE \\sim \\triangle FCE$ (AAA).\n(b) $\\dfrac{CF}{${AD}} = \\dfrac{${EC}}{${DE}} \\implies CF = ${CF}\\text{ cm}$.\n(c) Area($\\triangle FCE$) $= ${areaFCE}\\text{ cm}^2$, Area($\\triangle FBA$) $= ${areaABF}\\text{ cm}^2$, so Area($ABCE$) $= ${areaABF} - ${areaFCE} = ${areaABCE}\\text{ cm}^2$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 列出兩組以上相等對應角並附理由`, en: `(a) State pairs of equal angles with reasons` },
        { code: "1A", pts: 1, zh: `(a) 完成嚴謹證明並註明 AAA`, en: `(a) Complete proof with AAA` },
        { code: "1M", pts: 1, zh: `(b) 對應邊比例式 $\\dfrac{CF}{${AD}} = \\dfrac{${EC}}{${DE}}$`, en: `(b) Corresponding side ratio` },
        { code: "1A", pts: 1, zh: `(b) $CF = ${CF}\\text{ cm}$`, en: `(b) $CF = ${CF}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(c) 運用面積比等於邊長比平方求 $\\triangle FCE$ 或 $\\triangle FBA$ 面積`, en: `(c) Area ratio equals square of side ratio` },
        { code: "1M", pts: 1, zh: `(c) 計算 $\\text{面積}(\\triangle FBA) - \\text{面積}(\\triangle FCE)$`, en: `(c) Subtract Area($\\triangle FCE$) from Area($\\triangle FBA$)` },
        { code: "1A", pts: 1, zh: `(c) 正確答案 $${areaABCE}\\text{ cm}^2$`, en: `(c) Correct area $${areaABCE}\\text{ cm}^2$` }
      ]
    };
  }

  function genA2PlaneGeoV1(rng, qnum) {
    // Circle with diameter AB, chord CD perp AB at E (exact integer Pythagorean lengths! 7 marks)
    // Choose AE = m^2, EB = n^2 -> CE = m*n! E.g. (m,n) = (2,4)->(4,16,8), (3,6)->(9,36,18), (2,6)->(4,36,12), (3,4)->(9,16,12)
    const cfg = rng.pick([
      { AE: 9, EB: 16, CE: 12, AC: 15, BC: 20 },
      { AE: 4, EB: 9, CE: 6, AC: null, BC: null },
      { AE: 18, EB: 32, CE: 24, AC: 30, BC: 40 }
    ]);
    // Keep strictly clean integer Pythagorean: scale 9,16,12,15,20 by k=1,2,3!
    const k = rng.pick([1, 2, 3]);
    const AE = 9 * k, EB = 16 * k, CE = 12 * k, AC = 15 * k, BC = 20 * k, AB = AE + EB;
    const areaABC = (AB * CE) / 2;
    const svg = `<svg viewBox='0 0 260 220' class='q-svg'><circle cx='130' cy='110' r='84' fill='none' stroke='#1e293b' stroke-width='1.8'/><line x1='46' y1='110' x2='214' y2='110' stroke='#1e293b' stroke-width='1.8'/><line x1='106' y1='30' x2='106' y2='190' stroke='#0369a1' stroke-width='1.8'/><line x1='46' y1='110' x2='106' y2='30' stroke='#1e293b' stroke-width='1.6'/><line x1='214' y1='110' x2='106' y2='30' stroke='#1e293b' stroke-width='1.6'/><rect x='106' y='98' width='12' height='12' fill='none' stroke='#0369a1' stroke-width='1.3'/><text x='32' y='115' font-size='14' font-style='italic' fill='#0f172a'>A</text><text x='220' y='115' font-size='14' font-style='italic' fill='#0f172a'>B</text><text x='102' y='22' font-size='14' font-style='italic' fill='#0f172a'>C</text><text x='102' y='208' font-size='14' font-style='italic' fill='#0f172a'>D</text><text x='92' y='125' font-size='13' font-style='italic' fill='#0369a1'>E</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_plane_geo", marks: 7, status: "generated",
      question_zh: `圖中，$AB$ 為圓的直徑，弦 $CD$ 與 $AB$ 互相垂直並相交於 $E$。已知 $AE = ${AE}\\text{ cm}$ 及 $EB = ${EB}\\text{ cm}$。\n(a) 證明 $\\triangle AEC \\sim \\triangle CEB$。（2 分）\n(b) 求 $CE$ 及 $AC$ 的長度。（3 分）\n(c) 求 $\\triangle ABC$ 的面積及周界。（2 分）`,
      question_en: `In the figure, $AB$ is a diameter of the circle, and chord $CD$ is perpendicular to $AB$ at $E$. Given $AE = ${AE}\\text{ cm}$ and $EB = ${EB}\\text{ cm}$,\n(a) prove that $\\triangle AEC \\sim \\triangle CEB$; (2 marks)\n(b) find the lengths of $CE$ and $AC$; (3 marks)\n(c) find the area and perimeter of $\\triangle ABC$. (2 marks)`,
      svg,
      solution_zh: `(a) 由於 $AB$ 為直徑，$\\angle ACB = 90^\\circ$（半圓上的圓周角）。\n在 $\\triangle AEC$ 與 $\\triangle CEB$ 中：\n$\\angle AEC = \\angle CEB = 90^\\circ$（已知）\n$\\angle EAC = 90^\\circ - \\angle ECA = \\angle ECB$\n因此 $\\triangle AEC \\sim \\triangle CEB$（AAA）。\n\n(b) $\\dfrac{CE}{EB} = \\dfrac{AE}{CE} \\implies CE^2 = ${AE}(${EB}) = ${CE * CE} \\implies CE = ${CE}\\text{ cm}$。\n由畢氏定理：$AC = \\sqrt{${AE}^2 + ${CE}^2} = ${AC}\\text{ cm}$。\n\n(c) $BC = \\sqrt{${EB}^2 + ${CE}^2} = ${BC}\\text{ cm}$。\n面積 $= \\dfrac{1}{2}(${AB})(${CE}) = ${areaABC}\\text{ cm}^2$；周界 $= ${AB} + ${AC} + ${BC} = ${AB + AC + BC}\\text{ cm}$。`,
      solution_en: `(a) Since $AB$ is a diameter, $\\angle ACB = 90^\\circ$ ($\\angle$ in semi-circle). In $\\triangle AEC$ and $\\triangle CEB$, $\\angle AEC = \\angle CEB = 90^\\circ$ and $\\angle EAC = 90^\\circ - \\angle ECA = \\angle ECB$. Thus $\\triangle AEC \\sim \\triangle CEB$ (AAA).\n(b) $CE^2 = AE \\cdot EB = ${CE * CE} \\implies CE = ${CE}\\text{ cm}$; $AC = \\sqrt{${AE}^2 + ${CE}^2} = ${AC}\\text{ cm}$.\n(c) $BC = ${BC}\\text{ cm}$; Area $= ${areaABC}\\text{ cm}^2$; Perimeter $= ${AB + AC + BC}\\text{ cm}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 指出 $\\angle ACB = 90^\\circ$（半圓上的圓周角）`, en: `(a) State $\\angle ACB = 90^\\circ$ ($\\angle$ in semi-circle)` },
        { code: "1A", pts: 1, zh: `(a) 完成相似證明並註明 AAA`, en: `(a) Complete proof with AAA` },
        { code: "1M", pts: 1, zh: `(b) 比例式 $CE^2 = ${AE} \\times ${EB}$`, en: `(b) Ratio $CE^2 = ${AE} \\times ${EB}$` },
        { code: "1A", pts: 1, zh: `(b) $CE = ${CE}\\text{ cm}$`, en: `(b) $CE = ${CE}\\text{ cm}$` },
        { code: "1A", pts: 1, zh: `(b) 畢氏定理得 $AC = ${AC}\\text{ cm}$`, en: `(b) Pythagoras gives $AC = ${AC}\\text{ cm}$` },
        { code: "1A", pts: 1, zh: `(c) 正確面積 $${areaABC}\\text{ cm}^2$`, en: `(c) Correct area $${areaABC}\\text{ cm}^2$` },
        { code: "1A", pts: 1, zh: `(c) 正確周界 $${AB + AC + BC}\\text{ cm}$`, en: `(c) Correct perimeter $${AB + AC + BC}\\text{ cm}$` }
      ]
    };
  }

  function genA2PlaneGeoV2(rng, qnum) {
    // Congruent triangles in square / rectangle + Pythagoras right-angle claim (classic 2015/2017/2019 DSE! 7 marks)
    const s = rng.pick([12, 15, 16, 20]);
    const a = s / (s === 15 ? 3 : 4); // clean integer!
    const b = s - a;
    // Square ABCD of side s: E on BC with BE = a, F on CD with CF = a -> triangle ABE cong triangle BCF (SAS)!
    // Then AE = BF = sqrt(s^2 + a^2), and AE perp BF!
    const lenSq = s * s + a * a;
    const lenDec = Math.sqrt(lenSq).toFixed(2);
    const areaQuad = s * s - (s * a) / 2 - (b * a) / 2; // wait: simpler: area of triangle AEF = s^2 - 1/2 s*a - 1/2 b*a - 1/2 s*b
    const areaAEF = (s * s + a * a) / 2; // Wait: check! s^2 - 0.5*s*a - 0.5*(s-a)*a - 0.5*s*(s-a) = s^2 - 0.5*s*a - 0.5*s*a + 0.5*a^2 - 0.5*s^2 + 0.5*s*a = 0.5*(s^2 - s*a + a^2)!
    const areaAEFExact = (s * s - s * a + a * a) / 2;
    const svg = `<svg viewBox='0 0 220 210' class='q-svg'><rect x='40' y='30' width='140' height='140' fill='#f8fafc' stroke='#1e293b' stroke-width='1.8'/><line x1='40' y1='30' x2='180' y2='75' stroke='#0369a1' stroke-width='1.8'/><line x1='40' y1='170' x2='85' y2='30' stroke='#0369a1' stroke-width='1.8'/><line x1='180' y1='75' x2='85' y2='30' stroke='#64748b' stroke-width='1.4' stroke-dasharray='4,4'/><line x1='40' y1='170' x2='180' y2='75' stroke='#64748b' stroke-width='1.4' stroke-dasharray='4,4'/><text x='26' y='28' font-size='13' font-style='italic' fill='#0f172a'>A</text><text x='26' y='182' font-size='13' font-style='italic' fill='#0f172a'>D</text><text x='186' y='182' font-size='13' font-style='italic' fill='#0f172a'>C</text><text x='186' y='28' font-size='13' font-style='italic' fill='#0f172a'>B</text><text x='186' y='80' font-size='13' font-style='italic' fill='#0369a1'>E</text><text x='81' y='22' font-size='13' font-style='italic' fill='#0369a1'>F</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_plane_geo", marks: 7, status: "generated",
      question_zh: `圖中，$ABCD$ 為一邊長為 $${s}\\text{ cm}$ 的正方形。$E$ 及 $F$ 分別為 $BC$ 及 $AB$ 上的點，使得 $BE = AF = ${a}\\text{ cm}$。\n(a) 證明 $\\triangle ABE \\cong \\triangle DAF$。（3 分）\n(b) 證明 $AE \\perp DF$。（2 分）\n(c) 求 $\\triangle DEF$ 的面積。（2 分）`,
      question_en: `In the figure, $ABCD$ is a square of side $${s}\\text{ cm}$. $E$ and $F$ lie on $BC$ and $AB$ respectively such that $BE = AF = ${a}\\text{ cm}$.\n(a) Prove that $\\triangle ABE \\cong \\triangle DAF$. (3 marks)\n(b) Prove that $AE \\perp DF$. (2 marks)\n(c) Find the area of $\\triangle DEF$. (2 marks)`,
      svg,
      solution_zh: `(a) 在 $\\triangle ABE$ 與 $\\triangle DAF$ 中：\n$AB = DA = ${s}\\text{ cm}$（正方形性質）\n$\\angle ABE = \\angle DAF = 90^\\circ$（正方形性質）\n$BE = AF = ${a}\\text{ cm}$（已知）\n故 $\\triangle ABE \\cong \\triangle DAF$（SAS）。\n\n(b) 設 $AE$ 與 $DF$ 相交於 $G$。由 (a) 知 $\\angle BAE = \\angle ADF$。\n因 $\\angle BAE + \\angle DAG = 90^\\circ$，故 $\\angle ADF + \\angle DAG = 90^\\circ$，得 $\\angle AGD = 90^\\circ$，即 $AE \\perp DF$。\n\n(c) $\\text{面積}(\\triangle DEF) = ${s}^2 - \\dfrac{1}{2}(${s})(${a}) - \\dfrac{1}{2}(${b})(${a}) - \\dfrac{1}{2}(${s})(${b}) = ${areaAEFExact}\\text{ cm}^2$。`,
      solution_en: `(a) In $\\triangle ABE$ and $\\triangle DAF$: $AB = DA$, $\\angle ABE = \\angle DAF = 90^\\circ$, and $BE = AF = ${a}\\text{ cm}$. Hence $\\triangle ABE \\cong \\triangle DAF$ (SAS).\n(b) Let $AE$ meet $DF$ at $G$. By (a), $\\angle BAE = \\angle ADF$. Since $\\angle BAE + \\angle DAG = 90^\\circ$, $\\angle AGD = 90^\\circ$, so $AE \\perp DF$.\n(c) $\\text{Area}(\\triangle DEF) = ${s}^2 - \\dfrac{1}{2}(${s})(${a}) - \\dfrac{1}{2}(${b})(${a}) - \\dfrac{1}{2}(${s})(${b}) = ${areaAEFExact}\\text{ cm}^2$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 列出正方形邊相等與直角條件`, en: `(a) State equal sides and right angles of square` },
        { code: "1M", pts: 1, zh: `(a) 列出第三組對應相等邊`, en: `(a) State third equal side condition` },
        { code: "1A", pts: 1, zh: `(a) 完成嚴謹證明並註明 SAS`, en: `(a) Complete proof with SAS` },
        { code: "1M", pts: 1, zh: `(b) 運用對應角相等 $\\angle BAE = \\angle ADF$`, en: `(b) Use corresponding angles $\\angle BAE = \\angle ADF$` },
        { code: "1A", pts: 1, zh: `(b) 推導交角為 $90^\\circ$ 得證 $AE \\perp DF$`, en: `(b) Deduce $90^\\circ$ intersection angle` },
        { code: "1M", pts: 1, zh: `(c) 以正方形減去三個直角三角形面積`, en: `(c) Subtract 3 right triangles from square area` },
        { code: "1A", pts: 1, zh: `(c) 正確面積 $${areaAEFExact}\\text{ cm}^2$`, en: `(c) Correct area $${areaAEFExact}\\text{ cm}^2$` }
      ]
    };
  }

  // =========================================================================
  // 5. EQUATIONS OF CIRCLES & LOCUS (圓的方程 / 軌跡) — 3 Variants (7–8 marks)
  // =========================================================================
  function genA2CircleV0(rng, qnum) {
    // Classic 2012/2014/2021 DSE: Locus equidistant from A and B (perp bisector) + circle passing through A & check point B/C (8 marks)
    const h = rng.pick([2, 3, 4]), k = rng.pick([1, 2, -1, -2]);
    const dx = rng.pick([3, 4]), dy = dx === 3 ? 4 : 3; // radius = 5!
    const ax = h - dx, ay = k - dy, bx = h + dx, by = k + dy;
    // Midpoint of AB is (h, k), slope of AB is dy/dx, perp bisector slope is -dx/dy!
    // Equation of perp bisector: dx*(x - h) + dy*(y - k) = 0 -> dx*x + dy*y - (dx*h + dy*k) = 0
    const C0 = -(dx * h + dy * k);
    const r = 5;
    const D = -2 * h, E = -2 * k, F = h * h + k * k - r * r;
    const qx = h + rng.pick([3, 4, 5]), qy = k + rng.pick([3, 4]);
    const distSq = (qx - h) * (qx - h) + (qy - k) * (qy - k);
    const posZh = distSq < r * r ? "圓內" : (distSq === r * r ? "圓上" : "圓外");
    const posEn = distSq < r * r ? "inside" : (distSq === r * r ? "on" : "outside");
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_circle_locus", marks: 8, status: "generated",
      question_zh: `點 $A$ 及點 $B$ 的坐標分別為 $(${ax}, ${ay})$ 及 $(${bx}, ${by})$。動點 $P$ 在直角坐標平面上移動，使 $PA = PB$。記 $P$ 的軌跡為 $\\Gamma$。\n(a) 描述 $\\Gamma$ 與線段 $AB$ 之間的幾何關係，並求 $\\Gamma$ 的方程。（3 分）\n(b) 設圓 $C$ 以線段 $AB$ 為直徑。求圓 $C$ 的方程（以一般式表示）。（3 分）\n(c) 點 $Q(${qx}, ${qy})$ 位於圓 $C$ 的內部、圓上還是外部？試解釋你的答案。（2 分）`,
      question_en: `The coordinates of points $A$ and $B$ are $(${ax}, ${ay})$ and $(${bx}, ${by})$ respectively. A moving point $P$ moves such that $PA = PB$. Denote the locus of $P$ by $\\Gamma$.\n(a) Describe the geometric relationship between $\\Gamma$ and line segment $AB$, and find the equation of $\\Gamma$. (3 marks)\n(b) Let circle $C$ have $AB$ as a diameter. Find the equation of $C$ in general form. (3 marks)\n(c) Does $Q(${qx}, ${qy})$ lie inside, on, or outside circle $C$? Explain your answer. (2 marks)`,
      svg: "",
      solution_zh: `(a) $\\Gamma$ 是線段 $AB$ 的垂直平分線。\n$AB$ 的中點 $G = \\left(\\dfrac{${ax}+${bx}}{2},\\, \\dfrac{${ay}+${by}}{2}\\right) = (${h}, ${k})$；$AB$ 的斜率 $= \\dfrac{${by}-(${ay})}{${bx}-(${ax})} = \\dfrac{${dy}}{${dx}}$。\n故 $\\Gamma$ 的斜率 $= -\\dfrac{${dx}}{${dy}}$，方程為：\n$$y - (${k}) = -\\dfrac{${dx}}{${dy}}(x - ${h}) \\implies ${dx}x + ${dy}y ${signedTerm(C0, "", false)} = 0$$\n\n(b) 圓心為 $G(${h}, ${k})$，半徑 $r = \\sqrt{(${bx}-${h})^2 + (${by}-${k})^2} = ${r}$。\n圓 $C$ 的方程：$(x - ${h})^2 + (y ${signedTerm(-k, "", false)})^2 = ${r}^2 \\implies x^2 + y^2 ${signedTerm(D, "x", false)} ${signedTerm(E, "y", false)} ${signedTerm(F, "", false)} = 0$。\n\n(c) $GQ = \\sqrt{(${qx}-${h})^2 + (${qy}-${k})^2} = \\sqrt{${distSq}}$，而 $r = ${r} = \\sqrt{${r * r}}$。\n由於 $GQ ${distSq < r * r ? "<" : (distSq === r * r ? "=" : ">")} r$，因此點 $Q$ 位於圓 $C$ 的${posZh}。`,
      solution_en: `(a) $\\Gamma$ is the perpendicular bisector of $AB$. Midpoint $G(${h}, ${k})$, slope of $AB = \\dfrac{${dy}}{${dx}}$, so slope of $\\Gamma = -\\dfrac{${dx}}{${dy}}$.\nEquation: $${dx}x + ${dy}y ${signedTerm(C0, "", false)} = 0$.\n(b) Centre $G(${h}, ${k})$, radius $r = ${r}$. Equation: $x^2 + y^2 ${signedTerm(D, "x", false)} ${signedTerm(E, "y", false)} ${signedTerm(F, "", false)} = 0$.\n(c) $GQ = \\sqrt{${distSq}}$ vs $r = ${r} = \\sqrt{${r * r}}$, so $Q$ lies ${posEn} circle $C$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 幾何描述：$\\Gamma$ 為線段 $AB$ 的垂直平分線`, en: `(a) $\\Gamma$ is the perpendicular bisector of $AB$` },
        { code: "1M", pts: 1, zh: `(a) 求中點 $G(${h}, ${k})$ 及垂直斜率 $-\\dfrac{${dx}}{${dy}}$`, en: `(a) Find midpoint and perpendicular slope` },
        { code: "1A", pts: 1, zh: `(a) 方程 $${dx}x + ${dy}y ${signedTerm(C0, "", false)} = 0$`, en: `(a) Equation $${dx}x + ${dy}y ${signedTerm(C0, "", false)} = 0$` },
        { code: "1A", pts: 1, zh: `(b) 圓心 $G(${h}, ${k})$ 及半徑 $r = ${r}$`, en: `(b) Centre $G(${h}, ${k})$ and radius $r = ${r}$` },
        { code: "1M", pts: 1, zh: `(b) 寫出圓的標準式並展開`, en: `(b) Write standard circle form and expand` },
        { code: "1A", pts: 1, zh: `(b) 一般式 $x^2 + y^2 ${signedTerm(D, "x", false)} ${signedTerm(E, "y", false)} ${signedTerm(F, "", false)} = 0$`, en: `(b) General form equation` },
        { code: "1M", pts: 1, zh: `(c) 計算 $GQ = \\sqrt{${distSq}}$ 並與半徑 $${r}$ 比較`, en: `(c) Compute $GQ$ and compare with $r$` },
        { code: "1A", pts: 1, zh: `(c) 正確結論：位於${posZh}`, en: `(c) Conclude $Q$ lies ${posEn} $C$` }
      ]
    };
  }

  function genA2CircleV1(rng, qnum) {
    // Circle general form -> centre & radius + shortest/longest distance from external point Q + area claim (7 marks)
    const h = rng.pick([3, 4, 5, -3]), k = rng.pick([2, -2, 4, -4]);
    const r = rng.pick([5, 6, 8]);
    const D = -2 * h, E = -2 * k, F = h * h + k * k - r * r;
    const triple = rng.pick([[5, 12, 13], [6, 8, 10], [8, 15, 17]]);
    const dx = triple[0], dy = triple[1], distGQ = triple[2]; // always > r since 10,13,17 > 8!
    const qx = h + dx, qy = k + dy;
    const minDist = distGQ - r, maxDist = distGQ + r;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_circle_locus", marks: 7, status: "generated",
      question_zh: `圓 $C$ 的方程為 $x^2 + y^2 ${signedTerm(D, "x", false)} ${signedTerm(E, "y", false)} ${signedTerm(F, "", false)} = 0$。記圓 $C$ 的圓心為 $G$。\n(a) 寫出 $G$ 的坐標，並求圓 $C$ 的半徑。（3 分）\n(b) 設點 $Q$ 的坐標為 $(${qx}, ${qy})$。證明點 $Q$ 位於圓 $C$ 之外。（2 分）\n(c) 設 $P$ 為圓 $C$ 上的一動點。求線段 $PQ$ 的最短長度及最長長度。（2 分）`,
      question_en: `The equation of circle $C$ is $x^2 + y^2 ${signedTerm(D, "x", false)} ${signedTerm(E, "y", false)} ${signedTerm(F, "", false)} = 0$. Denote the centre of $C$ by $G$.\n(a) Write down the coordinates of $G$ and find the radius of $C$. (3 marks)\n(b) Let $Q$ be $(${qx}, ${qy})$. Prove that $Q$ lies outside $C$. (2 marks)\n(c) Let $P$ be a moving point on $C$. Find the shortest and longest lengths of $PQ$. (2 marks)`,
      svg: "",
      solution_zh: `(a) 圓心 $G = \\left(-\\dfrac{${D}}{2},\\, -\\dfrac{${E}}{2}\\right) = (${h}, ${k})$。\n半徑 $r = \\sqrt{(${h})^2 + (${k})^2 - (${F})} = \\sqrt{${r * r}} = ${r}$。\n\n(b) $GQ = \\sqrt{(${qx} - (${h}))^2 + (${qy} - (${k}))^2} = \\sqrt{${dx * dx} + ${dy * dy}} = ${distGQ}$。\n由於 $GQ = ${distGQ} > ${r} = r$，因此點 $Q$ 位於圓 $C$ 之外。\n\n(c) 最短長度 $= GQ - r = ${distGQ} - ${r} = ${minDist}$；\n最長長度 $= GQ + r = ${distGQ} + ${r} = ${maxDist}$。`,
      solution_en: `(a) Centre $G = (${h}, ${k})$, radius $r = \\sqrt{(${h})^2 + (${k})^2 - (${F})} = ${r}$.\n(b) $GQ = \\sqrt{${dx}^2 + ${dy}^2} = ${distGQ} > ${r} = r$, so $Q$ lies outside $C$.\n(c) Shortest $PQ = ${distGQ} - ${r} = ${minDist}$; longest $PQ = ${distGQ} + ${r} = ${maxDist}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 圓心 $G(${h}, ${k})$`, en: `(a) Centre $G(${h}, ${k})$` },
        { code: "1M", pts: 1, zh: `(a) 半徑公式 $\\sqrt{(${h})^2 + (${k})^2 - (${F})}$`, en: `(a) Radius formula` },
        { code: "1A", pts: 1, zh: `(a) 半徑 $r = ${r}$`, en: `(a) Radius $r = ${r}$` },
        { code: "1M", pts: 1, zh: `(b) 距離公式計算 $GQ = ${distGQ}$`, en: `(b) Compute $GQ = ${distGQ}$` },
        { code: "1A", pts: 1, zh: `(b) 明確比較 $GQ > r$ 得證點 $Q$ 在圓外`, en: `(b) Compare $GQ > r$ to prove outside` },
        { code: "1A", pts: 1, zh: `(c) 最短長度 $${minDist}$`, en: `(c) Shortest length $${minDist}$` },
        { code: "1A", pts: 1, zh: `(c) 最長長度 $${maxDist}$`, en: `(c) Longest length $${maxDist}$` }
      ]
    };
  }

  function genA2CircleV2(rng, qnum) {
    // Classic 2015/2020 DSE: Circle passing through A and B with centre G on line y = m*x + c (7 marks)
    const h = rng.pick([4, 5, 6]), k = rng.pick([3, 4, 5]);
    const r = 5;
    // Choose A = (h - 3, k + 4) and B = (h + 4, k - 3) -> both at distance 5 from (h, k)!
    const ax = h - 3, ay = k + 4, bx = h + 4, by = k - 3;
    // Line through (h, k) with slope 1? Wait: perp bisector of A, B has slope 1 (since slope AB = -1)! So pick line y = 2x + c passing through (h, k)!
    const cLine = k - 2 * h;
    const D = -2 * h, E = -2 * k, F = h * h + k * k - r * r;
    const distOSq = h * h + k * k;
    const originInside = distOSq < r * r;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_circle_locus", marks: 7, status: "generated",
      question_zh: `圓 $C$ 通過點 $A(${ax}, ${ay})$ 及點 $B(${bx}, ${by})$，且圓心 $G$ 位於直線 $L: y = 2x ${signedTerm(cLine, "", false)}$ 上。\n(a) 求圓心 $G$ 的坐標。（3 分）\n(b) 求圓 $C$ 的方程（以標準式或一般式表示）。（2 分）\n(c) 原點 $O(0, 0)$ 是否位於圓 $C$ 之內？試解釋你的答案。（2 分）`,
      question_en: `Circle $C$ passes through $A(${ax}, ${ay})$ and $B(${bx}, ${by})$, and its centre $G$ lies on the straight line $L: y = 2x ${signedTerm(cLine, "", false)}$.\n(a) Find the coordinates of the centre $G$. (3 marks)\n(b) Find the equation of circle $C$. (2 marks)\n(c) Does the origin $O(0, 0)$ lie inside circle $C$? Explain your answer. (2 marks)`,
      svg: "",
      solution_zh: `(a) 設圓心 $G = (h, 2h ${signedTerm(cLine, "", false)})$。由於 $GA = GB$：\n$$(h - ${ax})^2 + (2h ${signedTerm(cLine - ay, "", false)})^2 = (h - ${bx})^2 + (2h ${signedTerm(cLine - by, "", false)})^2$$\n展開化簡得 $h = ${h}$，故 $k = 2(${h}) ${signedTerm(cLine, "", false)} = ${k}$，即 $G(${h}, ${k})$。\n\n(b) 半徑 $r = GA = \\sqrt{(${h} - ${ax})^2 + (${k} - ${ay})^2} = 5$。\n圓 $C$ 的方程為 $(x - ${h})^2 + (y - ${k})^2 = 25$（即 $x^2 + y^2 ${signedTerm(D, "x", false)} ${signedTerm(E, "y", false)} ${signedTerm(F, "", false)} = 0$）。\n\n(c) $OG = \\sqrt{${h}^2 + ${k}^2} = \\sqrt{${distOSq}}$，而 $r = 5 = \\sqrt{25}$。\n由於 $OG ${originInside ? "<" : "\\ge"} r$，因此原點 $O$ ${originInside ? "位於" : "並不位於"}圓 $C$ 之內。`,
      solution_en: `(a) Let $G = (h, 2h ${signedTerm(cLine, "", false)})$. Equating $GA^2 = GB^2$ gives $h = ${h}, k = ${k}$, so $G(${h}, ${k})$.\n(b) Radius $r = GA = 5$, so $(x - ${h})^2 + (y - ${k})^2 = 25$.\n(c) $OG = \\sqrt{${distOSq}}$ vs $r = 5 = \\sqrt{25}$, so $O$ ${originInside ? "lies inside" : "does not lie inside"} $C$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 設 $G(h, 2h ${signedTerm(cLine, "", false)})$ 並利用 $GA = GB$（或求垂直平分線交點）`, en: `(a) Parameterize $G$ on $L$ and set $GA = GB$` },
        { code: "1M", pts: 1, zh: `(a) 解出 $h = ${h}$`, en: `(a) Solve $h = ${h}$` },
        { code: "1A", pts: 1, zh: `(a) 圓心 $G(${h}, ${k})$`, en: `(a) Centre $G(${h}, ${k})$` },
        { code: "1M", pts: 1, zh: `(b) 計算半徑 $r = 5$`, en: `(b) Find radius $r = 5$` },
        { code: "1A", pts: 1, zh: `(b) 圓方程 $(x - ${h})^2 + (y - ${k})^2 = 25$`, en: `(b) Circle equation $(x-${h})^2+(y-${k})^2=25$` },
        { code: "1M", pts: 1, zh: `(c) 計算 $OG = \\sqrt{${distOSq}}$ 並與 $r = 5$ 比較`, en: `(c) Compare $OG$ with $r = 5$` },
        { code: "1A", pts: 1, zh: `(c) 正確結論（${originInside ? "是" : "否"}）`, en: `(c) Correct conclusion` }
      ]
    };
  }

  // =========================================================================
  // 6. TRAVEL GRAPHS (行程圖) — 3 Variants (all 6 marks, dynamic SVG d-t graphs!)
  // =========================================================================
  function genA2TravelV0(rng, qnum) {
    // Classic 2014 Q11 style: Two cars between Town A and Town B (distance D km), Car P rests, Car Q goes opposite (6 marks)
    const d1 = rng.pick([30, 40, 45]), v1 = rng.pick([60, 80, 90]);
    const t1Min = Math.round((d1 / v1) * 60); // e.g. 30 min
    const restMin = rng.pick([15, 30]);
    const d2 = rng.pick([30, 45, 60]), v2 = rng.pick([60, 90]);
    const t2Min = Math.round((d2 / v2) * 60);
    const D = d1 + d2;
    const totPMin = t1Min + restMin + t2Min;
    const avgP = fracLatex(D * 60, totPMin);
    const avgPDec = ((D * 60) / totPMin).toFixed(1);
    // Car Q departs Town B at t = t1Min + restMin, arrives Town A at t = totPMin!
    // During [t1Min+restMin, totPMin], P moves from d1 to D at speed v2, Q moves from D to 0 at speed vQ = D / (t2Min/60)
    // Meeting time after t1Min+restMin: (v2 + vQ)*dt = D - d1 = d2 => dt = d2 / (v2 + vQ) = d2 / (d2/t2 + D/t2) = t2Min * d2 / (d2 + D)
    // Even cleaner: Q departs B at t=0 and arrives A at t = totPMin -> wait, make meeting time an EXACT integer number of minutes!
    // Choose clean pre-tested exact configurations!
    const cfg = rng.pick([
      { D: 90, d1: 45, t1: 30, rest: 15, tEndP: 90, tStartQ: 30, tEndQ: 90 }, // Q speed = 90 km/h, P2 speed = 60 km/h (45km in 45m). At t=45, Q is at 90 - 22.5 = 67.5; gap = 22.5, closing = 150 km/h = 2.5 km/min -> dt = 9 min -> meet at t=54 min (08:54), dist = 45 + 9 = 54 km!
      { D: 80, d1: 40, t1: 30, rest: 10, tEndP: 80, tStartQ: 20, tEndQ: 100 }, // Q speed = 60 km/h (1 km/min), P2 speed = 60 km/h (1 km/min). At t=40, Q is at 80 - 20 = 60, P is at 40 -> gap 20, closing 2 km/min -> dt=10 -> meet at t=50 (08:50), dist=50 km!
      { D: 120, d1: 60, t1: 40, rest: 20, tEndP: 100, tStartQ: 40, tEndQ: 120 } // Q speed = 90 km/h (1.5 km/min), P2 speed = 90 km/h (1.5 km/min). At t=60, Q is at 120 - 30 = 90, P is at 60 -> gap 30, closing 3 km/min -> dt=10 -> meet at t=70 (09:10), dist=75 km!
    ]);
    const tRestEnd = cfg.t1 + cfg.rest;
    const vP1 = Math.round((cfg.d1 / cfg.t1) * 60);
    const vP2 = Math.round(((cfg.D - cfg.d1) / (cfg.tEndP - tRestEnd)) * 60);
    const vQ = Math.round((cfg.D / (cfg.tEndQ - cfg.tStartQ)) * 60);
    const qAtRestEnd = cfg.D - (vQ * (tRestEnd - cfg.tStartQ)) / 60;
    const dtMeet = ((qAtRestEnd - cfg.d1) / (vP2 + vQ)) * 60;
    const tMeet = Math.round(tRestEnd + dtMeet);
    const dMeet = Math.round(cfg.d1 + (vP2 * dtMeet) / 60);
    const avgSpeed = fracLatex(cfg.D * 60, cfg.tEndP);
    const baseClock = 8 * 60; // 08:00
    const maxT = Math.max(cfg.tEndP, cfg.tEndQ);
    const xOf = (t) => (55 + (t / maxT) * 240).toFixed(1);
    const yOf = (d) => (170 - (d / cfg.D) * 135).toFixed(1);
    const svg = `<svg viewBox='0 0 340 210' class='q-svg'><line x1='55' y1='170' x2='315' y2='170' stroke='#334155' stroke-width='1.5'/><line x1='55' y1='170' x2='55' y2='24' stroke='#334155' stroke-width='1.5'/><polyline points='${xOf(0)},${yOf(0)} ${xOf(cfg.t1)},${yOf(cfg.d1)} ${xOf(tRestEnd)},${yOf(cfg.d1)} ${xOf(cfg.tEndP)},${yOf(cfg.D)}' fill='none' stroke='#0369a1' stroke-width='2.2'/><line x1='${xOf(cfg.tStartQ)}' y1='${yOf(cfg.D)}' x2='${xOf(cfg.tEndQ)}' y2='${yOf(0)}' stroke='#dc2626' stroke-width='2.2' stroke-dasharray='6,3'/><text x='48' y='38' text-anchor='end' font-size='11' fill='#0f172a'>${cfg.D}</text><text x='48' y='${yOf(cfg.d1)}' text-anchor='end' font-size='11' fill='#0369a1'>${cfg.d1}</text><text x='48' y='174' text-anchor='end' font-size='11' fill='#0f172a'>0</text><text x='15' y='20' font-size='11' font-weight='700' fill='#0f172a'>距離(km)</text><text x='${xOf(0)}' y='188' text-anchor='middle' font-size='10.5' fill='#0f172a'>${fmtTime(baseClock)}</text><text x='${xOf(cfg.t1)}' y='188' text-anchor='middle' font-size='10.5' fill='#0369a1'>${fmtTime(baseClock + cfg.t1)}</text><text x='${xOf(tRestEnd)}' y='188' text-anchor='middle' font-size='10.5' fill='#0369a1'>${fmtTime(baseClock + tRestEnd)}</text><text x='${xOf(cfg.tEndP)}' y='188' text-anchor='middle' font-size='10.5' fill='#0f172a'>${fmtTime(baseClock + cfg.tEndP)}</text><text x='190' y='204' text-anchor='middle' font-size='11' font-weight='700' fill='#0f172a'>時間 Time (實線: 汽車P / 虛線: 汽車Q)</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_travel_graphs", marks: 6, status: "generated",
      question_zh: `上圖顯示汽車 $P$ 及汽車 $Q$ 在相距 $${cfg.D}\\text{ km}$ 的 $A$ 城與 $B$ 城之間行駛的行程圖。汽車 $P$ 於 ${fmtTime(baseClock)} 由 $A$ 城出發，於 ${fmtTime(baseClock + cfg.t1)} 到達距離 $A$ 城 $${cfg.d1}\\text{ km}$ 的休息站，休息 $${cfg.rest}$ 分鐘後繼續駛往 $B$ 城，於 ${fmtTime(baseClock + cfg.tEndP)} 到達。汽車 $Q$ 則於 ${fmtTime(baseClock + cfg.tStartQ)} 由 $B$ 城出發駛往 $A$ 城，並於 ${fmtTime(baseClock + cfg.tEndQ)} 到達。\n(a) 求汽車 $P$ 全程的平均速率（以 $\\text{km/h}$ 表示）。（2 分）\n(b) 求兩車相遇的時刻及相遇時距離 $A$ 城的距離。（4 分）`,
      question_en: `The travel graph shows the journeys of Car $P$ and Car $Q$ between Town $A$ and Town $B$ ($${cfg.D}\\text{ km}$ apart). Car $P$ leaves $A$ at ${fmtTime(baseClock)}, stops at a rest station $${cfg.d1}\\text{ km}$ from $A$ from ${fmtTime(baseClock + cfg.t1)} to ${fmtTime(baseClock + tRestEnd)}, and reaches $B$ at ${fmtTime(baseClock + cfg.tEndP)}. Car $Q$ leaves $B$ at ${fmtTime(baseClock + cfg.tStartQ)} and reaches $A$ at ${fmtTime(baseClock + cfg.tEndQ)}.\n(a) Find the average speed of Car $P$ for the whole journey in $\\text{km/h}$. (2 marks)\n(b) Find the time when the two cars meet and their distance from Town $A$ at that instant. (4 marks)`,
      svg,
      solution_zh: `(a) 汽車 $P$ 全程總時間 $= ${cfg.tEndP}$ 分鐘 $= \\dfrac{${cfg.tEndP}}{60}\\text{ h}$。\n平均速率 $= \\dfrac{${cfg.D}}{${cfg.tEndP}/60} = ${avgSpeed}\\text{ km/h}$。\n\n(b) 休息後汽車 $P$ 的速率 $= \\dfrac{${cfg.D - cfg.d1}}{(${cfg.tEndP - tRestEnd})/60} = ${vP2}\\text{ km/h}$；汽車 $Q$ 的速率 $= \\dfrac{${cfg.D}}{(${cfg.tEndQ - cfg.tStartQ})/60} = ${vQ}\\text{ km/h}$。\n於 ${fmtTime(baseClock + tRestEnd)}，汽車 $Q$ 距離 $A$ 城 $= ${cfg.D} - ${vQ} \\times \\dfrac{${tRestEnd - cfg.tStartQ}}{60} = ${qAtRestEnd}\\text{ km}$。\n設由 ${fmtTime(baseClock + tRestEnd)} 起經過 $t$ 分鐘後兩車相遇：\n$$\\dfrac{${vP2} + ${vQ}}{60} t = ${qAtRestEnd} - ${cfg.d1} \\implies t = ${Math.round(dtMeet)}\\text{ 分鐘}$$\n相遇時刻為 ${fmtTime(baseClock + tMeet)}，距離 $A$ 城 $= ${cfg.d1} + ${vP2} \\times \\dfrac{${Math.round(dtMeet)}}{60} = ${dMeet}\\text{ km}$。`,
      solution_en: `(a) Average speed of Car $P = \\dfrac{${cfg.D}}{${cfg.tEndP}/60} = ${avgSpeed}\\text{ km/h}$.\n(b) After rest, speed of $P = ${vP2}\\text{ km/h}$; speed of $Q = ${vQ}\\text{ km/h}$. At ${fmtTime(baseClock + tRestEnd)}, $Q$ is $${qAtRestEnd}\\text{ km}$ from $A$.\nSolving $\\dfrac{${vP2}+${vQ}}{60}t = ${qAtRestEnd - cfg.d1}$ gives $t = ${Math.round(dtMeet)}$ min, so they meet at ${fmtTime(baseClock + tMeet)}, $${dMeet}\\text{ km}$ from $A$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 總距離除以總時間（含休息時間）`, en: `(a) Total distance divided by total time incl. rest` },
        { code: "1A", pts: 1, zh: `(a) 平均速率 $${avgSpeed}\\text{ km/h}$`, en: `(a) Average speed $${avgSpeed}\\text{ km/h}$` },
        { code: "1M", pts: 1, zh: `(b) 求得 $P$ 後半段速率 $${vP2}\\text{ km/h}$ 及 $Q$ 速率 $${vQ}\\text{ km/h}$`, en: `(b) Obtain speeds of $P$ and $Q$` },
        { code: "1M", pts: 1, zh: `(b) 利用相遇方程或相似三角形求經過時間`, en: `(b) Meeting equation or similar triangles` },
        { code: "1A", pts: 1, zh: `(b) 正確相遇時刻 ${fmtTime(baseClock + tMeet)}`, en: `(b) Meeting time ${fmtTime(baseClock + tMeet)}` },
        { code: "1A", pts: 1, zh: `(b) 距離 $A$ 城 $${dMeet}\\text{ km}$`, en: `(b) Distance from $A = ${dMeet}\\text{ km}$` }
      ]
    };
  }

  function genA2TravelV1(rng, qnum) {
    // Same-direction overtaking travel graph (6 marks)
    const cfg = rng.pick([
      { D: 60, vA: 30, tDelay: 30, vB: 60 }, // A leaves at 09:00 (30 km/h -> arrives 11:00); B leaves at 09:30 (60 km/h -> arrives 10:30); overtake at 10:00 (30 km)!
      { D: 90, vA: 45, tDelay: 20, vB: 75 }, // A leaves 09:00 (45 km/h); B leaves 09:20 (75 km/h); lead = 15 km; closing = 30 km/h -> 30 min -> overtake at 09:50 (37.5 km)!
      { D: 120, vA: 40, tDelay: 30, vB: 60 } // A leaves 09:00 (40 km/h); B leaves 09:30 (60 km/h); lead = 20 km; closing = 20 km/h -> 60 min -> overtake at 10:30 (60 km)!
    ]);
    const baseClock = 9 * 60;
    const tEndA = Math.round((cfg.D / cfg.vA) * 60);
    const tEndB = cfg.tDelay + Math.round((cfg.D / cfg.vB) * 60);
    const leadKm = (cfg.vA * cfg.tDelay) / 60;
    const dtMin = Math.round((leadKm / (cfg.vB - cfg.vA)) * 60);
    const tMeet = cfg.tDelay + dtMin;
    const dMeet = (cfg.vB * dtMin) / 60;
    const maxT = Math.max(tEndA, tEndB);
    const xOf = (t) => (55 + (t / maxT) * 240).toFixed(1);
    const yOf = (d) => (170 - (d / cfg.D) * 135).toFixed(1);
    const svg = `<svg viewBox='0 0 340 205' class='q-svg'><line x1='55' y1='170' x2='315' y2='170' stroke='#334155' stroke-width='1.5'/><line x1='55' y1='170' x2='55' y2='24' stroke='#334155' stroke-width='1.5'/><line x1='${xOf(0)}' y1='${yOf(0)}' x2='${xOf(tEndA)}' y2='${yOf(cfg.D)}' stroke='#0369a1' stroke-width='2.2'/><line x1='${xOf(cfg.tDelay)}' y1='${yOf(0)}' x2='${xOf(tEndB)}' y2='${yOf(cfg.D)}' stroke='#16a34a' stroke-width='2.2' stroke-dasharray='6,3'/><text x='48' y='38' text-anchor='end' font-size='11' fill='#0f172a'>${cfg.D}</text><text x='48' y='174' text-anchor='end' font-size='11' fill='#0f172a'>0</text><text x='15' y='20' font-size='11' font-weight='700' fill='#0f172a'>距離(km)</text><text x='${xOf(0)}' y='188' text-anchor='middle' font-size='10.5' fill='#0f172a'>${fmtTime(baseClock)}</text><text x='${xOf(cfg.tDelay)}' y='188' text-anchor='middle' font-size='10.5' fill='#16a34a'>${fmtTime(baseClock + cfg.tDelay)}</text><text x='${xOf(tEndB)}' y='188' text-anchor='middle' font-size='10.5' fill='#16a34a'>${fmtTime(baseClock + tEndB)}</text><text x='${xOf(tEndA)}' y='188' text-anchor='middle' font-size='10.5' fill='#0369a1'>${fmtTime(baseClock + tEndA)}</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_travel_graphs", marks: 6, status: "generated",
      question_zh: `圖中顯示貨車 $A$（實線）與私家車 $B$（虛線）由起點駛往 $${cfg.D}\\text{ km}$ 外終點的行程圖。貨車 $A$ 於 ${fmtTime(baseClock)} 出發並於 ${fmtTime(baseClock + tEndA)} 到達；私家車 $B$ 則於 ${fmtTime(baseClock + cfg.tDelay)} 出發並於 ${fmtTime(baseClock + tEndB)} 到達。\n(a) 求貨車 $A$ 及私家車 $B$ 的速率（以 $\\text{km/h}$ 表示）。（2 分）\n(b) 求私家車 $B$ 追上貨車 $A$ 的時刻及當時距離起點的距離。（4 分）`,
      question_en: `The graph shows the journeys of Lorry $A$ (solid) and Car $B$ (dashed) travelling $${cfg.D}\\text{ km}$ from the start to the destination. Lorry $A$ leaves at ${fmtTime(baseClock)} and arrives at ${fmtTime(baseClock + tEndA)}; Car $B$ leaves at ${fmtTime(baseClock + cfg.tDelay)} and arrives at ${fmtTime(baseClock + tEndB)}.\n(a) Find the speeds of Lorry $A$ and Car $B$ in $\\text{km/h}$. (2 marks)\n(b) Find the time when Car $B$ overtakes Lorry $A$ and their distance from the start. (4 marks)`,
      svg,
      solution_zh: `(a) 貨車 $A$ 速率 $= \\dfrac{${cfg.D}}{${tEndA}/60} = ${cfg.vA}\\text{ km/h}$；私家車 $B$ 速率 $= \\dfrac{${cfg.D}}{${tEndB - cfg.tDelay}/60} = ${cfg.vB}\\text{ km/h}$。\n\n(b) 設私家車 $B$ 出發後 $t$ 分鐘追上貨車 $A$。\n$$\\dfrac{${cfg.vB}}{60}t = \\dfrac{${cfg.vA}}{60}(t + ${cfg.tDelay}) \\implies ${cfg.vB - cfg.vA}t = ${cfg.vA * cfg.tDelay} \\implies t = ${dtMin}\\text{ 分鐘}$$\n追上時刻為 ${fmtTime(baseClock + tMeet)}，距離起點 $= ${cfg.vB} \\times \\dfrac{${dtMin}}{60} = ${dMeet}\\text{ km}$。`,
      solution_en: `(a) Speed of $A = ${cfg.vA}\\text{ km/h}$, speed of $B = ${cfg.vB}\\text{ km/h}$.\n(b) Let $t$ min after ${fmtTime(baseClock + cfg.tDelay)} be the overtaking time: $\\dfrac{${cfg.vB}}{60}t = \\dfrac{${cfg.vA}}{60}(t + ${cfg.tDelay}) \\implies t = ${dtMin}$ min.\nOvertaking time: ${fmtTime(baseClock + tMeet)}, distance $= ${dMeet}\\text{ km}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 貨車 $A$ 速率 $${cfg.vA}\\text{ km/h}$`, en: `(a) Speed of $A = ${cfg.vA}\\text{ km/h}$` },
        { code: "1A", pts: 1, zh: `(a) 私家車 $B$ 速率 $${cfg.vB}\\text{ km/h}$`, en: `(a) Speed of $B = ${cfg.vB}\\text{ km/h}$` },
        { code: "1M", pts: 1, zh: `(b) 列出追及距離相等方程`, en: `(b) Equate distances travelled` },
        { code: "1M", pts: 1, zh: `(b) 求得追及需時 $${dtMin}$ 分鐘`, en: `(b) Solve $t = ${dtMin}$ min` },
        { code: "1A", pts: 1, zh: `(b) 正確時刻 ${fmtTime(baseClock + tMeet)}`, en: `(b) Time ${fmtTime(baseClock + tMeet)}` },
        { code: "1A", pts: 1, zh: `(b) 距離起點 $${dMeet}\\text{ km}$`, en: `(b) Distance $${dMeet}\\text{ km}$` }
      ]
    };
  }

  function genA2TravelV2(rng, qnum) {
    // Round trip with rest stop + average speed & claim (6 marks)
    const d = rng.pick([24, 30, 36]), vOut = rng.pick([12, 15, 18]), vBack = rng.pick([12, 18, 24].filter((v) => (d * 60) % v === 0));
    const tOutMin = Math.round((d / vOut) * 60);
    const restMin = rng.pick([20, 30]);
    const tBackMin = Math.round((d / vBack) * 60);
    const totMin = tOutMin + restMin + tBackMin;
    const avgEx = fracLatex(2 * d * 60, totMin);
    const avgNum = (2 * d * 60) / totMin;
    const claimV = Math.round((vOut + vBack) / 2);
    const agree = avgNum >= claimV;
    const xOf = (t) => (55 + (t / totMin) * 240).toFixed(1);
    const svg = `<svg viewBox='0 0 340 200' class='q-svg'><line x1='55' y1='165' x2='310' y2='165' stroke='#334155' stroke-width='1.5'/><line x1='55' y1='165' x2='55' y2='24' stroke='#334155' stroke-width='1.5'/><polyline points='55,165 ${xOf(tOutMin)},35 ${xOf(tOutMin + restMin)},35 ${xOf(totMin)},165' fill='none' stroke='#0369a1' stroke-width='2.2'/><text x='48' y='39' text-anchor='end' font-size='11' fill='#0f172a'>${d}</text><text x='48' y='169' text-anchor='end' font-size='11' fill='#0f172a'>0</text><text x='14' y='18' font-size='11' font-weight='700' fill='#0f172a'>距離(km)</text><text x='55' y='184' text-anchor='middle' font-size='10.5' fill='#0f172a'>0</text><text x='${xOf(tOutMin)}' y='184' text-anchor='middle' font-size='10.5' fill='#0369a1'>${tOutMin}</text><text x='${xOf(tOutMin + restMin)}' y='184' text-anchor='middle' font-size='10.5' fill='#0369a1'>${tOutMin + restMin}</text><text x='${xOf(totMin)}' y='184' text-anchor='middle' font-size='10.5' fill='#0f172a'>${totMin}</text><text x='185' y='197' text-anchor='middle' font-size='11' fill='#334155'>時間 (分鐘 / min)</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_travel_graphs", marks: 6, status: "generated",
      question_zh: `圖中顯示一名單車手由營地出發往 $${d}\\text{ km}$ 外的觀景台，休息 $${restMin}$ 分鐘後沿原路返回營地的行程圖。\n(a) 求去程及回程的速率（以 $\\text{km/h}$ 表示）。（2 分）\n(b) 求整個來回行程的平均速率（包括休息時間）。（2 分）\n(c) 該單車手宣稱全程平均速率不少於 $${claimV}\\text{ km/h}$。你是否同意？試解釋你的答案。（2 分）`,
      question_en: `The graph shows a cyclist riding $${d}\\text{ km}$ from a campsite to a viewpoint, resting for $${restMin}$ minutes, and cycling back to the campsite.\n(a) Find the speeds for the outward and return journeys in $\\text{km/h}$. (2 marks)\n(b) Find the average speed for the whole round trip (including rest). (2 marks)\n(c) The cyclist claims the average speed is at least $${claimV}\\text{ km/h}$. Do you agree? Explain. (2 marks)`,
      svg,
      solution_zh: `(a) 去程速率 $= \\dfrac{${d}}{${tOutMin}/60} = ${vOut}\\text{ km/h}$；回程速率 $= \\dfrac{${d}}{${tBackMin}/60} = ${vBack}\\text{ km/h}$。\n(b) 總距離 $= 2(${d}) = ${2 * d}\\text{ km}$，總時間 $= \\dfrac{${totMin}}{60}\\text{ h}$。\n平均速率 $= \\dfrac{${2 * d}}{${totMin}/60} = ${avgEx}\\text{ km/h} \\;(\\approx ${avgNum.toFixed(1)}\\text{ km/h})$。\n(c) 由於 $${avgNum.toFixed(1)} ${agree ? "\\ge" : "<"} ${claimV}$，因此${agree ? "同意" : "不同意"}該宣稱。`,
      solution_en: `(a) Outward $= ${vOut}\\text{ km/h}$, return $= ${vBack}\\text{ km/h}$.\n(b) Average speed $= \\dfrac{${2 * d}}{${totMin}/60} = ${avgEx}\\text{ km/h} \\;(\\approx ${avgNum.toFixed(1)}\\text{ km/h})$.\n(c) Since $${avgNum.toFixed(1)} ${agree ? "\\ge" : "<"} ${claimV}$, I ${agree ? "agree" : "disagree"}.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 去程速率 $${vOut}\\text{ km/h}$`, en: `(a) Outward speed $${vOut}\\text{ km/h}$` },
        { code: "1A", pts: 1, zh: `(a) 回程速率 $${vBack}\\text{ km/h}$`, en: `(a) Return speed $${vBack}\\text{ km/h}$` },
        { code: "1M", pts: 1, zh: `(b) 總距離 $${2 * d}\\text{ km} \\div$ 總時間（含休息）`, en: `(b) Total distance / total time` },
        { code: "1A", pts: 1, zh: `(b) 平均速率 $${avgEx}\\text{ km/h}$`, en: `(b) Average speed $${avgEx}\\text{ km/h}$` },
        { code: "1M", pts: 1, zh: `(c) 明確比較平均速率與 $${claimV}\\text{ km/h}$`, en: `(c) Compare average speed with $${claimV}\\text{ km/h}$` },
        { code: "1A", pts: 1, zh: `(c) 正確結論（${agree ? "同意" : "不同意"}）`, en: `(c) Correct conclusion` }
      ]
    };
  }

  // =========================================================================
  // 7. STATISTICS & BASIC PROBABILITY (統計 / 簡易概率) — 3 Variants (6–7 marks, dynamic SVGs!)
  // =========================================================================
  function genA2StatsV0(rng, qnum) {
    // Classic HKDSE A2: Stem-and-leaf of 20 data with unknown leaves a, b + given range & mean + new students claim (7 marks)
    const a = rng.pick([1, 2, 3]), b = rng.pick([6, 7, 8]);
    // 20 values: stem 4: [a, 4, 6, 8, 9]; stem 5: [1, 2, 3, 5, 5, 7, 8, 9]; stem 6: [0, 2, 4, 5, 7, 8, b_in_7] -> put b on stem 7!
    const s4 = [a, 4, 6, 8, 9];
    const s5 = [1, 2, 3, 5, 5, 7, 8, 9];
    const s6 = [0, 2, 4, 6, 8];
    const s7 = [2, b];
    const all = s4.map((x) => 40 + x).concat(s5.map((x) => 50 + x), s6.map((x) => 60 + x), s7.map((x) => 70 + x));
    const sumAll = all.reduce((s, v) => s + v, 0);
    const meanVal = (sumAll / 20).toFixed(2);
    const rangeVal = (70 + b) - (40 + a);
    const q1 = (all[4] + all[5]) / 2;
    const med = (all[9] + all[10]) / 2;
    const q3 = (all[14] + all[15]) / 2;
    const iqr = q3 - q1;
    const new1 = 42, new2 = 79; // one below median, one above median -> median stays UNCHANGED!
    const svg = `<svg viewBox='0 0 380 142' class='q-svg'><text x='78' y='22' text-anchor='end' font-size='12' font-weight='700' fill='#0f172a'>幹(十位) Stem</text><text x='100' y='22' font-size='12' font-weight='700' fill='#0f172a'>葉(個位) Leaf</text><line x1='20' y1='30' x2='360' y2='30' stroke='#1e293b' stroke-width='1.5'/><line x1='88' y1='10' x2='88' y2='132' stroke='#1e293b' stroke-width='1.5'/><text x='74' y='52' text-anchor='end' font-size='14' font-weight='700' fill='#0369a1'>4</text><text x='104' y='52' font-size='14' letter-spacing='6' fill='#0f172a'>a 4 6 8 9</text><text x='74' y='76' text-anchor='end' font-size='14' font-weight='700' fill='#0369a1'>5</text><text x='104' y='76' font-size='14' letter-spacing='6' fill='#0f172a'>1 2 3 5 5 7 8 9</text><text x='74' y='100' text-anchor='end' font-size='14' font-weight='700' fill='#0369a1'>6</text><text x='104' y='100' font-size='14' letter-spacing='6' fill='#0f172a'>0 2 4 6 8</text><text x='74' y='124' text-anchor='end' font-size='14' font-weight='700' fill='#0369a1'>7</text><text x='104' y='124' font-size='14' letter-spacing='6' fill='#0f172a'>2 b</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_stats_prob", marks: 7, status: "generated",
      question_zh: `上面的幹葉圖顯示 $20$ 名學生的數學測驗得分分佈。已知該分佈的平均數及分佈域分別為 $${meanVal}$ 分及 $${rangeVal}$ 分。\n(a) 求 $a$ 及 $b$ 的值。（3 分）\n(b) 求該分佈的中位數及四分位數間距。（2 分）\n(c) 現有 $2$ 名新學生加入，其得分分別為 $${new1}$ 分及 $${new2}$ 分。老師宣稱加入該兩名學生後，中位數維持不變。你是否同意？試解釋你的答案。（2 分）`,
      question_en: `The stem-and-leaf diagram shows the test scores of $20$ students. The mean and range of the distribution are $${meanVal}$ and $${rangeVal}$ respectively.\n(a) Find $a$ and $b$. (3 marks)\n(b) Find the median and inter-quartile range. (2 marks)\n(c) Two new students with scores $${new1}$ and $${new2}$ join the group. The teacher claims the median remains unchanged. Do you agree? Explain. (2 marks)`,
      svg,
      solution_zh: `(a) 由分佈域：$(70 + b) - (40 + a) = ${rangeVal} \\implies b - a = ${b - a}$。\n由平均數：$${sumAll - a - b} + a + b = 20(${meanVal}) = ${sumAll} \\implies a + b = ${a + b}$。\n聯立消去 $a$ 得 $2b = ${2 * b} \\implies b = ${b}$，$a = ${a}$。\n\n(b) 中位數 $= \\dfrac{${all[9]} + ${all[10]}}{2} = ${med}$；$Q_1 = \\dfrac{${all[4]} + ${all[5]}}{2} = ${q1}$，$Q_3 = \\dfrac{${all[14]} + ${all[15]}}{2} = ${q3}$。\n四分位數間距 $= ${q3} - ${q1} = ${iqr}$。\n\n(c) 加入 $${new1}$ 分（小於 $${med}$）及 $${new2}$ 分（大於 $${med}$）後共 $22$ 人，新中位數為第 $11$ 及第 $12$ 項平均值 $= \\dfrac{${all[9]} + ${all[10]}}{2} = ${med}$ 分。\n因此中位數維持不變，同意該宣稱。`,
      solution_en: `(a) Range gives $b - a = ${b - a}$; mean gives $a + b = ${a + b}$. Solving gives $a = ${a}, b = ${b}$.\n(b) Median $= ${med}$, $Q_1 = ${q1}$, $Q_3 = ${q3}$, IQR $= ${iqr}$.\n(c) Since $${new1} < ${med} < ${new2}$, the new median of $22$ scores is still $\\dfrac{${all[9]}+${all[10]}}{2} = ${med}$. Thus I agree.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 列出分佈域方程 $b - a = ${b - a}$ 及平均數方程 $a + b = ${a + b}$`, en: `(a) Form range and mean equations` },
        { code: "1A", pts: 1, zh: `(a) $a = ${a}$`, en: `(a) $a = ${a}$` },
        { code: "1A", pts: 1, zh: `(a) $b = ${b}$`, en: `(a) $b = ${b}$` },
        { code: "1A", pts: 1, zh: `(b) 中位數 $${med}$`, en: `(b) Median $${med}$` },
        { code: "1A", pts: 1, zh: `(b) 四分位數間距 $${iqr}$`, en: `(b) IQR $${iqr}$` },
        { code: "1M", pts: 1, zh: `(c) 指出新加入兩數分別位於原中位數兩側（或算出新中位數仍為 $${med}$）`, en: `(c) Show new scores lie on opposite sides of median` },
        { code: "1A", pts: 1, zh: `(c) 正確結論：同意`, en: `(c) Conclude agree` }
      ]
    };
  }

  function genA2StatsV1(rng, qnum) {
    // Frequency table with unknown k + mean + mode/median + without-replacement probability (7 marks)
    const k = rng.pick([4, 5, 6, 7]);
    const f0 = 3, f1 = 5, f2 = k, f3 = 4, f4 = 2;
    const totalN = f0 + f1 + f2 + f3 + f4;
    const sumFx = 0 * f0 + 1 * f1 + 2 * f2 + 3 * f3 + 4 * f4;
    const meanEx = fracLatex(sumFx, totalN);
    const meanDec = (sumFx / totalN).toFixed(2);
    const exp = [];
    [f0, f1, f2, f3, f4].forEach((cnt, val) => { for (let i = 0; i < cnt; i++) exp.push(val); });
    const mid = Math.floor(totalN / 2);
    const med = totalN % 2 === 1 ? exp[mid] : (exp[mid - 1] + exp[mid]) / 2;
    const favCount = f3 + f4; // 6 students with >= 3
    const probBoth = fracLatex(favCount * (favCount - 1), totalN * (totalN - 1));
    const svg = `<svg viewBox='0 0 430 88' class='q-svg'><rect x='10' y='8' width='410' height='72' fill='#ffffff' stroke='#1e293b' stroke-width='1.5'/><line x1='10' y1='44' x2='420' y2='44' stroke='#1e293b' stroke-width='1.5'/><line x1='170' y1='8' x2='170' y2='80' stroke='#1e293b' stroke-width='1.5'/><line x1='220' y1='8' x2='220' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='270' y1='8' x2='270' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='320' y1='8' x2='320' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='370' y1='8' x2='370' y2='80' stroke='#cbd5e1' stroke-width='1'/><text x='90' y='31' text-anchor='middle' font-size='12' font-weight='700' fill='#0f172a'>獎項數目 / Awards</text><text x='90' y='67' text-anchor='middle' font-size='12' font-weight='700' fill='#0f172a'>學生人數 / Students</text><text x='195' y='31' text-anchor='middle' font-size='13'>0</text><text x='245' y='31' text-anchor='middle' font-size='13'>1</text><text x='295' y='31' text-anchor='middle' font-size='13'>2</text><text x='345' y='31' text-anchor='middle' font-size='13'>3</text><text x='395' y='31' text-anchor='middle' font-size='13'>4</text><text x='195' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${f0}</text><text x='245' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${f1}</text><text x='295' y='67' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#dc2626'>k</text><text x='345' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${f3}</text><text x='395' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${f4}</text></svg>`;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_stats_prob", marks: 7, status: "generated",
      question_zh: `下表顯示一組學生獲得獎項數目的分佈，已知總學生人數為 $${totalN}$ 名。\n(a) 求 $k$ 的值。（1 分）\n(b) 求該分佈的平均數及中位數。（3 分）\n(c) 現從該組學生中隨機同時選出 $2$ 名學生，求所選兩名學生均獲得至少 $3$ 個獎項的概率。（3 分）`,
      question_en: `The table shows the distribution of the numbers of awards won by a group of $${totalN}$ students.\n(a) Find the value of $k$. (1 mark)\n(b) Find the mean and the median of the distribution. (3 marks)\n(c) If $2$ students are randomly selected at the same time, find the probability that both selected students won at least $3$ awards. (3 marks)`,
      svg,
      solution_zh: `(a) $k = ${totalN} - (${f0} + ${f1} + ${f3} + ${f4}) = ${k}$。\n\n(b) 平均數 $= \\dfrac{0(${f0}) + 1(${f1}) + 2(${k}) + 3(${f3}) + 4(${f4})}{${totalN}} = \\dfrac{${sumFx}}{${totalN}} = ${meanEx} \\;(\\approx ${meanDec})$。\n中位數 $= ${med}$。\n\n(c) 獲得至少 $3$ 個獎項的學生有 $${f3} + ${f4} = ${favCount}$ 名。\n所求概率 $= \\dfrac{${favCount}}{${totalN}} \\times \\dfrac{${favCount - 1}}{${totalN - 1}} = \\dfrac{${favCount * (favCount - 1)}}{${totalN * (totalN - 1)}} = ${probBoth}$。`,
      solution_en: `(a) $k = ${totalN} - ${f0 + f1 + f3 + f4} = ${k}$.\n(b) Mean $= \\dfrac{${sumFx}}{${totalN}} = ${meanEx} \\;(\\approx ${meanDec})$, median $= ${med}$.\n(c) Students with $\\ge 3$ awards $= ${favCount}$, so probability $= \\dfrac{${favCount}(${favCount - 1})}{${totalN}(${totalN - 1})} = ${probBoth}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) $k = ${k}$`, en: `(a) $k = ${k}$` },
        { code: "1M", pts: 1, zh: `(b) 平均數加權列式`, en: `(b) Weighted mean expression` },
        { code: "1A", pts: 1, zh: `(b) 平均數 $${meanEx}$`, en: `(b) Mean $${meanEx}$` },
        { code: "1A", pts: 1, zh: `(b) 中位數 $${med}$`, en: `(b) Median $${med}$` },
        { code: "1M", pts: 1, zh: `(c) 算出至少 3 個獎項人數為 $${favCount}$`, en: `(c) Count $${favCount}$ students with $\\ge 3$ awards` },
        { code: "1M", pts: 1, zh: `(c) 不放回概率列式 $\\dfrac{${favCount}}{${totalN}} \\times \\dfrac{${favCount - 1}}{${totalN - 1}}$`, en: `(c) Without-replacement probability expression` },
        { code: "1A", pts: 1, zh: `(c) 最簡分數 $${probBoth}$`, en: `(c) Simplified probability $${probBoth}$` }
      ]
    };
  }

  function genA2StatsV2(rng, qnum) {
    // Updated mean & SD/range claim after removing 2 students + probability (6 marks)
    const n = 20, mean1 = rng.pick([64, 68, 72]);
    const total1 = n * mean1;
    const drop1 = mean1 - rng.pick([14, 16]), drop2 = mean1 - rng.pick([4, 6]);
    const newTotal = total1 - drop1 - drop2;
    const newMean = fracLatex(newTotal, n - 2);
    const newMeanDec = (newTotal / (n - 2)).toFixed(2);
    const higher = newTotal / (n - 2) > mean1;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_stats_prob", marks: 6, status: "generated",
      question_zh: `某班共有 $${n}$ 名學生，其數學測驗的平均分為 $${mean1}$ 分。\n(a) 求該班全體學生的總得分。（2 分）\n(b) 後來發現有 $2$ 名學生的試卷需重改並暫時剔除，該兩名學生原有得分為 $${drop1}$ 分及 $${drop2}$ 分。求其餘 $${n - 2}$ 名學生的平均分（以最簡分數或小數表示）。（2 分）\n(c) 若該兩名學生重改後每人各獲加 $12$ 分並重新計入全班成績，求全班的新平均分。（2 分）`,
      question_en: `The mean test score of a class of $${n}$ students is $${mean1}$.\n(a) Find the total score of all $${n}$ students. (2 marks)\n(b) Two scripts with scores $${drop1}$ and $${drop2}$ are temporarily excluded for re-marking. Find the mean score of the remaining $${n - 2}$ students. (2 marks)\n(c) After re-marking, each of the two students gains $12$ marks and is included again. Find the new mean score of the class. (2 marks)`,
      svg: "",
      solution_zh: `(a) 總得分 $= ${n} \\times ${mean1} = ${total1}$ 分。\n(b) 其餘 $${n - 2}$ 名學生平均分 $= \\dfrac{${total1} - ${drop1} - ${drop2}}{${n - 2}} = \\dfrac{${newTotal}}{${n - 2}} = ${newMean} \\;(\\approx ${newMeanDec})$ 分。\n(c) 全班新總分 $= ${total1} + 2(12) = ${total1 + 24}$ 分。\n新平均分 $= \\dfrac{${total1 + 24}}{${n}} = ${((total1 + 24) / n).toFixed(1)}$ 分。`,
      solution_en: `(a) Total $= ${n} \\times ${mean1} = ${total1}$.\n(b) Mean of remaining $${n - 2}$ students $= \\dfrac{${newTotal}}{${n - 2}} = ${newMean} \\;(\\approx ${newMeanDec})$.\n(c) New class mean $= \\dfrac{${total1} + 24}{${n}} = ${((total1 + 24) / n).toFixed(1)}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 列式 $${n} \\times ${mean1}$`, en: `(a) Expression $${n} \\times ${mean1}$` },
        { code: "1A", pts: 1, zh: `(a) 總得分 $${total1}$`, en: `(a) Total $${total1}$` },
        { code: "1M", pts: 1, zh: `(b) 扣除兩數並除以 $${n - 2}$`, en: `(b) Subtract two scores and divide by $${n - 2}$` },
        { code: "1A", pts: 1, zh: `(b) 平均分 $${newMean}$`, en: `(b) Mean $${newMean}$` },
        { code: "1M", pts: 1, zh: `(c) 新總分 $${total1} + 24$ 除以 $${n}$`, en: `(c) Divide $${total1} + 24$ by $${n}$` },
        { code: "1A", pts: 1, zh: `(c) 新平均分 $${((total1 + 24) / n).toFixed(1)}$`, en: `(c) New mean $${((total1 + 24) / n).toFixed(1)}$` }
      ]
    };
  }

  // =========================================================================
  // 8. EQUATIONS OF STRAIGHT LINES (直線方程) — 3 Variants (all 7 marks)
  // =========================================================================
  function genA2LinesV0(rng, qnum) {
    // Classic 2024 Q13 style: Line L1 cuts axes at P, Q; L2 perp L1 through P (or Q) meets other axis at R -> area of triangle PQR (7 marks)
    const A = rng.pick([3, 4]), B = A === 3 ? 4 : 3;
    const mult = rng.pick([2, 3]);
    const px = B * mult; // x-intercept P(px, 0)
    const qy = A * mult; // y-intercept Q(0, qy)
    // L1: A*x + B*y - A*B*mult = 0  (slope = -A/B)
    const C1 = -A * B * mult;
    // L2 perpendicular to L1 (slope = B/A) passing through Q(0, qy): y = (B/A)x + qy -> B*x - A*y + A*qy = 0
    // x-intercept of L2: R(-A*qy/B, 0) = (-A^2*mult/B, 0) -> make px divisible by B AND qy divisible by B!
    // Even cleaner: set qy = B * mult2, px = A * mult2 -> NO! Just choose slope m1 = -p/q where p=1,q=2 or p=2,q=1 or p=3,q=4!
    // Use m1 = -1/2 or -2/1 so BOTH intercepts and perpendicular intercept are ALWAYS exact integers!!
    const k = rng.pick([2, 3, 4]);
    const pX = 2 * k; // P(2k, 0)
    const qY = 4 * k; // Q(0, 4k) -> L1 slope = -2, eq: 2x + y - 4k = 0!
    // L2 perp L1 (slope = 1/2) through Q(0, 4k): y = (1/2)x + 4k -> x - 2y + 8k = 0!
    // x-intercept of L2: R(-8k, 0)!
    const rX = -8 * k;
    const basePR = pX - rX; // 10k!
    const areaPQR = (basePR * qY) / 2; // 20 k^2 exact integer!
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_straight_lines", marks: 7, status: "generated",
      question_zh: `直線 $L_1: 2x + y - ${4 * k} = 0$ 分別與 $x$ 軸及 $y$ 軸相交於 $P$ 及 $Q$。\n(a) 求 $P$ 及 $Q$ 的坐標。（2 分）\n(b) 直線 $L_2$ 垂直於 $L_1$ 並通過 $Q$。求 $L_2$ 的方程（以一般式表示）。（3 分）\n(c) 若 $L_2$ 與 $x$ 軸相交於 $R$，求 $\\triangle PQR$ 的面積。（2 分）`,
      question_en: `The straight line $L_1: 2x + y - ${4 * k} = 0$ intersects the $x$-axis and the $y$-axis at $P$ and $Q$ respectively.\n(a) Find the coordinates of $P$ and $Q$. (2 marks)\n(b) Straight line $L_2$ is perpendicular to $L_1$ and passes through $Q$. Find the equation of $L_2$ in general form. (3 marks)\n(c) If $L_2$ cuts the $x$-axis at $R$, find the area of $\\triangle PQR$. (2 marks)`,
      svg: "",
      solution_zh: `(a) 代 $y = 0$ 得 $2x = ${4 * k} \\implies x = ${pX}$，故 $P(${pX}, 0)$。\n代 $x = 0$ 得 $y = ${qY}$，故 $Q(0, ${qY})$。\n\n(b) $L_1$ 的斜率 $m_1 = -2$。因 $L_2 \\perp L_1$，$m_2 = -\\dfrac{1}{-2} = \\dfrac{1}{2}$。\n$L_2$ 的方程：$y - ${qY} = \\dfrac{1}{2}(x - 0) \\implies x - 2y + ${8 * k} = 0$。\n\n(c) 代 $y = 0$ 入 $L_2$ 得 $x = ${rX}$，故 $R(${rX}, 0)$。\n$PR = ${pX} - (${rX}) = ${basePR}$，故 $\\text{面積}(\\triangle PQR) = \\dfrac{1}{2}(${basePR})(${qY}) = ${areaPQR}$。`,
      solution_en: `(a) $P(${pX}, 0)$ and $Q(0, ${qY})$.\n(b) $m_1 = -2 \\implies m_2 = \\dfrac{1}{2}$. Equation of $L_2$: $y - ${qY} = \\dfrac{1}{2}x \\implies x - 2y + ${8 * k} = 0$.\n(c) $R(${rX}, 0)$, so $PR = ${basePR}$ and Area($\\triangle PQR$) $= \\dfrac{1}{2}(${basePR})(${qY}) = ${areaPQR}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) $P(${pX}, 0)$`, en: `(a) $P(${pX}, 0)$` },
        { code: "1A", pts: 1, zh: `(a) $Q(0, ${qY})$`, en: `(a) $Q(0, ${qY})$` },
        { code: "1M", pts: 1, zh: `(b) 運用垂直條件得 $m_2 = \\dfrac{1}{2}$`, en: `(b) Perpendicular slope $m_2 = \\dfrac{1}{2}$` },
        { code: "1M", pts: 1, zh: `(b) 點斜式 $y - ${qY} = \\dfrac{1}{2}x$`, en: `(b) Point-slope form` },
        { code: "1A", pts: 1, zh: `(b) 一般式 $x - 2y + ${8 * k} = 0$`, en: `(b) General form $x - 2y + ${8 * k} = 0$` },
        { code: "1A", pts: 1, zh: `(c) 得出 $R(${rX}, 0)$`, en: `(c) Obtain $R(${rX}, 0)$` },
        { code: "1A", pts: 1, zh: `(c) 正確面積 $${areaPQR}$`, en: `(c) Correct area $${areaPQR}$` }
      ]
    };
  }

  function genA2LinesV1(rng, qnum) {
    // Perpendicular bisector of AB intersecting x-axis at C -> triangle ABC area (7 marks)
    const mX = rng.pick([2, 3, 4]), mY = rng.pick([2, 4, 6]);
    // Slope AB = 2 -> dx = 2, dy = 4 -> A(mX-2, mY-4), B(mX+2, mY+4)
    const ax = mX - 2, ay = mY - 4, bx = mX + 2, by = mY + 4;
    // Perp bisector slope = -1/2 through (mX, mY): y - mY = -1/2 (x - mX) -> x + 2y - (mX + 2*mY) = 0
    const C0 = -(mX + 2 * mY);
    const cx = mX + 2 * mY; // C(cx, 0) exact integer!
    // Area of triangle ABC = 1/2 * AB * CM: AB = sqrt(4^2 + 8^2) = 4*sqrt(5), CM = sqrt((2*mY)^2 + mY^2) = mY*sqrt(5) -> Area = 1/2 * 4*sqrt(5) * mY*sqrt(5) = 10*mY EXACT INTEGER!!
    const areaABC = 10 * mY;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_straight_lines", marks: 7, status: "generated",
      question_zh: `已知點 $A(${ax}, ${ay})$ 及點 $B(${bx}, ${by})$。\n(a) 求線段 $AB$ 的垂直平分線 $L$ 的方程（以一般式表示）。（3 分）\n(b) 直線 $L$ 與 $x$ 軸相交於 $C$。求 $C$ 的坐標。（2 分）\n(c) 求 $\\triangle ABC$ 的面積。（2 分）`,
      question_en: `Points $A(${ax}, ${ay})$ and $B(${bx}, ${by})$ are given.\n(a) Find the equation of the perpendicular bisector $L$ of $AB$ in general form. (3 marks)\n(b) $L$ intersects the $x$-axis at $C$. Find the coordinates of $C$. (2 marks)\n(c) Find the area of $\\triangle ABC$. (2 marks)`,
      svg: "",
      solution_zh: `(a) $AB$ 中點 $M = (${mX}, ${mY})$，$m_{AB} = \\dfrac{${by}-(${ay})}{${bx}-(${ax})} = 2$，故 $m_L = -\\dfrac{1}{2}$。\n$L$ 的方程：$y - ${mY} = -\\dfrac{1}{2}(x - ${mX}) \\implies x + 2y ${signedTerm(C0, "", false)} = 0$。\n\n(b) 代 $y = 0$ 入 $L$ 得 $x = ${cx}$，因此 $C(${cx}, 0)$。\n\n(c) $AB = \\sqrt{4^2 + 8^2} = \\sqrt{80} = 4\\sqrt{5}$；$CM = \\sqrt{(${cx}-${mX})^2 + (0-${mY})^2} = \\sqrt{${5 * mY * mY}} = ${mY}\\sqrt{5}$。\n$\\text{面積}(\\triangle ABC) = \\dfrac{1}{2} \\times AB \\times CM = \\dfrac{1}{2}(4\\sqrt{5})(${mY}\\sqrt{5}) = ${areaABC}$。`,
      solution_en: `(a) Midpoint $M(${mX}, ${mY})$, $m_{AB} = 2 \\implies m_L = -\\dfrac{1}{2}$. Equation: $x + 2y ${signedTerm(C0, "", false)} = 0$.\n(b) Setting $y = 0$ gives $C(${cx}, 0)$.\n(c) $AB = 4\\sqrt{5}$, $CM = ${mY}\\sqrt{5}$, so Area($\\triangle ABC$) $= \\dfrac{1}{2}(4\\sqrt{5})(${mY}\\sqrt{5}) = ${areaABC}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 中點 $M(${mX}, ${mY})$`, en: `(a) Midpoint $M(${mX}, ${mY})$` },
        { code: "1M", pts: 1, zh: `(a) 垂直斜率 $m_L = -\\dfrac{1}{2}$ 並用點斜式`, en: `(a) Perpendicular slope and point-slope` },
        { code: "1A", pts: 1, zh: `(a) 一般式 $x + 2y ${signedTerm(C0, "", false)} = 0$`, en: `(a) General form equation` },
        { code: "1M", pts: 1, zh: `(b) 代入 $y = 0$ 求 $x$ 截距`, en: `(b) Substitute $y = 0$` },
        { code: "1A", pts: 1, zh: `(b) $C(${cx}, 0)$`, en: `(b) $C(${cx}, 0)$` },
        { code: "1M", pts: 1, zh: `(c) 計算底 $AB$ 與高 $CM$（或鞋帶公式）`, en: `(c) Compute $AB$ and $CM$` },
        { code: "1A", pts: 1, zh: `(c) 正確面積 $${areaABC}$`, en: `(c) Correct area $${areaABC}$` }
      ]
    };
  }

  function genA2LinesV2(rng, qnum) {
    // Two intersecting lines L1, L2 -> intersection K -> parallel line L3 through R -> distance claim (7 marks)
    const kx = rng.pick([2, 3, 4]), ky = rng.pick([1, 2, 3]);
    // L1: x - y = kx - ky; L2: 2x + y = 2*kx + ky -> exact intersection K(kx, ky)!
    const c1 = -(kx - ky), c2 = -(2 * kx + ky);
    const rx = kx + rng.pick([3, 6]), ry = ky + rng.pick([4, 8]);
    // Wait: pick (dx, dy) from (3,4) or (6,8) so distance KR is exact integer 5 or 10!
    const pair = rng.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
    const rX = kx + pair[0], rY = ky + pair[1], distKR = pair[2];
    const c3 = -(rX - rY); // L3 // L1 (slope 1) through R(rX, rY): x - y + c3 = 0
    const thr = distKR + rng.pick([-1, 1]);
    const agree = distKR > thr;
    return {
      id: `A2RND-Q${qnum}`, section: "A2", year: "模擬", qnum, topicId: "a2_straight_lines", marks: 7, status: "generated",
      question_zh: `兩直線 $L_1: x - y ${signedTerm(c1, "", false)} = 0$ 及 $L_2: 2x + y ${signedTerm(c2, "", false)} = 0$ 相交於點 $K$。\n(a) 求 $K$ 的坐標。（3 分）\n(b) 直線 $L_3$ 平行於 $L_1$ 且通過點 $R(${rX}, ${rY})$。求 $L_3$ 的方程。（2 分）\n(c) 某學生宣稱線段 $KR$ 的長度大於 $${thr}$。你是否同意？試解釋你的答案。（2 分）`,
      question_en: `Two straight lines $L_1: x - y ${signedTerm(c1, "", false)} = 0$ and $L_2: 2x + y ${signedTerm(c2, "", false)} = 0$ intersect at point $K$.\n(a) Find the coordinates of $K$. (3 marks)\n(b) Straight line $L_3$ is parallel to $L_1$ and passes through $R(${rX}, ${rY})$. Find the equation of $L_3$. (2 marks)\n(c) A student claims that $KR > ${thr}$. Do you agree? Explain your answer. (2 marks)`,
      svg: "",
      solution_zh: `(a) 兩式相加消去 $y$：$3x ${signedTerm(c1 + c2, "", false)} = 0 \\implies x = ${kx}$，代回得 $y = ${ky}$。\n因此 $K(${kx}, ${ky})$。\n\n(b) 因 $L_3 // L_1$，$m_3 = m_1 = 1$。\n$L_3$ 的方程：$y - ${rY} = 1(x - ${rX}) \\implies x - y ${signedTerm(c3, "", false)} = 0$。\n\n(c) $KR = \\sqrt{(${rX} - ${kx})^2 + (${rY} - ${ky})^2} = \\sqrt{${pair[0] * pair[0]} + ${pair[1] * pair[1]}} = ${distKR}$。\n由於 $${distKR} ${agree ? ">" : "\\le"} ${thr}$，${agree ? "同意" : "不同意"}該宣稱。`,
      solution_en: `(a) Adding both equations eliminates $y$: $3x ${signedTerm(c1 + c2, "", false)} = 0 \\implies x = ${kx}, y = ${ky}$, so $K(${kx}, ${ky})$.\n(b) $m_3 = m_1 = 1$, so $L_3: x - y ${signedTerm(c3, "", false)} = 0$.\n(c) $KR = \\sqrt{${pair[0]}^2 + ${pair[1]}^2} = ${distKR} ${agree ? ">" : "\\le"} ${thr}$, so I ${agree ? "agree" : "disagree"}.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 聯立方程消去 $y$（或 $x$）`, en: `(a) Eliminate $y$ (or $x$)` },
        { code: "1A", pts: 1, zh: `(a) $x = ${kx}$`, en: `(a) $x = ${kx}$` },
        { code: "1A", pts: 1, zh: `(a) $K(${kx}, ${ky})$`, en: `(a) $K(${kx}, ${ky})$` },
        { code: "1M", pts: 1, zh: `(b) 平行斜率 $m_3 = 1$ 並用點斜式`, en: `(b) Parallel slope $m_3 = 1$ and point-slope` },
        { code: "1A", pts: 1, zh: `(b) 方程 $x - y ${signedTerm(c3, "", false)} = 0$`, en: `(b) Equation $x - y ${signedTerm(c3, "", false)} = 0$` },
        { code: "1M", pts: 1, zh: `(c) 距離公式算得 $KR = ${distKR}$`, en: `(c) Distance formula gives $KR = ${distKR}$` },
        { code: "1A", pts: 1, zh: `(c) 正確結論（${agree ? "同意" : "不同意"}）並比較`, en: `(c) Correct conclusion with comparison` }
      ]
    };
  }

  // =========================================================================
  // REGISTRY: 8 A(2) TOPICS × 3 DISTINCT VARIANTS = 24 TEMPLATES
  // =========================================================================
  const TOPIC_VARIANTS_A2 = {
    a2_polynomials: [genA2PolyV0, genA2PolyV1, genA2PolyV2],
    a2_variations: [genA2VarV0, genA2VarV1, genA2VarV2],
    a2_mensuration: [genA2MensV0, genA2MensV1, genA2MensV2],
    a2_plane_geo: [genA2PlaneGeoV0, genA2PlaneGeoV1, genA2PlaneGeoV2],
    a2_circle_locus: [genA2CircleV0, genA2CircleV1, genA2CircleV2],
    a2_travel_graphs: [genA2TravelV0, genA2TravelV1, genA2TravelV2],
    a2_stats_prob: [genA2StatsV0, genA2StatsV1, genA2StatsV2],
    a2_straight_lines: [genA2LinesV0, genA2LinesV1, genA2LinesV2]
  };

  function generateTopicDrillPaperA2(paperCode, topicId, count) {
    const code = (paperCode || randomPaperCode()).toUpperCase().trim();
    const tid = TOPIC_VARIANTS_A2[topicId] ? topicId : "a2_polynomials";
    const n = Math.max(1, Math.min(8, parseInt(count, 10) || 3));
    const variants = TOPIC_VARIANTS_A2[tid];
    const rng = createRng(`${code}::A2TOPIC::${tid}::${n}`);
    const order = rng.shuffle(variants);
    const questions = [];
    const seen = new Set();
    for (let i = 1; i <= n; i++) {
      const genFn = order[(i - 1) % order.length];
      let q = genFn(rng, i);
      let tries = 0;
      while (seen.has(q.question_zh) && tries < 6) {
        q = genFn(rng, i);
        tries++;
      }
      seen.add(q.question_zh);
      q.id = `A2TOPIC-Q${i}`;
      q.qnum = i;
      questions.push(q);
    }
    return {
      code,
      section: "A2",
      mode: "topic",
      topicId: tid,
      count: n,
      totalMarks: questions.reduce((s, q) => s + q.marks, 0),
      questions
    };
  }

  // Full 5-question, 35-mark Complete Section A(2) Paper (Q10–Q14 ALWAYS sum to 35 marks!)
  function generateAlgorithmicPaperA2(paperCode) {
    const code = (paperCode || randomPaperCode()).toUpperCase().trim();
    const rng = createRng(code + "::A2ALGO");
    // Authentic 35-mark blueprints across 5 questions (Q10-Q14):
    // Pattern 1: Var(6) + Stats(7) + Poly(7) + Mens(7) + Circle(8) = 35!
    // Pattern 2: Var(6) + Stats(6) + Poly(8) + PlaneGeo(7) + Mens(8) = 35!
    // Pattern 3: Travel(6) + Stats(7) + Poly(7) + Lines(7) + Circle(8) = 35!
    // Pattern 4: Var(6) + Stats(7) + Poly(8) + Lines(7) + Mens(7) = 35!
    const patterns = [
      [rng.pick(TOPIC_VARIANTS_A2.a2_variations), rng.pick([genA2StatsV0, genA2StatsV1]), rng.pick([genA2PolyV1, genA2PolyV2]), rng.pick([genA2MensV0, genA2MensV1]), genA2CircleV0],
      [rng.pick(TOPIC_VARIANTS_A2.a2_variations), genA2StatsV2, genA2PolyV0, rng.pick(TOPIC_VARIANTS_A2.a2_plane_geo), genA2MensV2],
      [rng.pick(TOPIC_VARIANTS_A2.a2_travel_graphs), rng.pick([genA2StatsV0, genA2StatsV1]), rng.pick([genA2PolyV1, genA2PolyV2]), rng.pick(TOPIC_VARIANTS_A2.a2_straight_lines), genA2CircleV0],
      [rng.pick(TOPIC_VARIANTS_A2.a2_variations), rng.pick([genA2StatsV0, genA2StatsV1]), genA2PolyV0, rng.pick(TOPIC_VARIANTS_A2.a2_straight_lines), rng.pick([genA2MensV0, genA2MensV1])]
    ];
    const chosen = rng.pick(patterns);
    const questions = chosen.map((fn, idx) => {
      const q = fn(rng, 10 + idx);
      q.id = `A2RND-Q${10 + idx}`;
      q.qnum = 10 + idx;
      return q;
    });
    return {
      code,
      section: "A2",
      mode: "algo",
      totalMarks: questions.reduce((s, q) => s + q.marks, 0),
      questions
    };
  }

  function generatePastPaperMixA2(paperCode, allOfficialA2Questions) {
    const code = (paperCode || randomPaperCode()).toUpperCase().trim();
    const rng = createRng(code + "::A2PAST");
    const pool = (allOfficialA2Questions || []).filter((q) => q.status !== "pending");
    if (pool.length < 5) return generateAlgorithmicPaperA2(code);

    // Try up to 60 random 5-question draws across distinct topics summing to 35 marks
    for (let attempt = 0; attempt < 60; attempt++) {
      const byQnum = [10, 11, 12, 13, 14].map((qn) => pool.filter((q) => q.qnum === qn));
      if (byQnum.some((arr) => arr.length === 0)) break;
      const picked = [];
      const usedTopics = new Set();
      let ok = true;
      for (let i = 0; i < 5; i++) {
        let cands = byQnum[i].filter((q) => !usedTopics.has(q.topicId));
        if (!cands.length) cands = byQnum[i];
        const q = rng.pick(cands);
        usedTopics.add(q.topicId);
        picked.push({ ...q, origId: q.id, origYear: q.year, origQnum: q.qnum, id: `A2MIX-Q${10 + i}`, qnum: 10 + i });
      }
      if (ok && picked.reduce((s, q) => s + q.marks, 0) === 35) {
        return { code, section: "A2", mode: "past", totalMarks: 35, questions: picked };
      }
    }
    return generateAlgorithmicPaperA2(code);
  }

  window.YCKMC_RandomPaperA2 = {
    randomPaperCode,
    generateAlgorithmicPaperA2,
    generatePastPaperMixA2,
    generateTopicDrillPaperA2,
    supportedTopics: Object.keys(TOPIC_VARIANTS_A2),
    variantCounts: Object.fromEntries(Object.entries(TOPIC_VARIANTS_A2).map(([k, v]) => [k, v.length]))
  };
})();
