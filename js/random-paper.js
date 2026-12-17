/**
 * YCKMC HKDSE Paper 1 Section A(1) Random Paper & Diverse Topic Generator (v2)
 * 17 Core Topics × 3 Distinct Authentic HKDSE Question Types = 51 Templates!
 * - Round-robin variant scheduling ensures diverse question types in every Topic Drill.
 * - Polar Coordinates permanently excluded from all modes.
 * - Deterministic Paper Code seeding for instant whole-class sync.
 */
(function () {
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || "YCK-10001").toUpperCase().trim();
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

  function linearFracLatex(coeffVar, varName, constTerm, den) {
    if (den < 0) { coeffVar = -coeffVar; constTerm = -constTerm; den = -den; }
    const g = gcd(gcd(coeffVar, constTerm), den);
    const a = coeffVar / g;
    const b = constTerm / g;
    const d = den / g;
    const numStr = `${signedTerm(a, varName, true)}${signedTerm(b, "", false)}`.trim();
    const expr = d === 1 ? numStr : `\\dfrac{${numStr}}{${d}}`;
    return { g, a, b, d, expr };
  }

  function randomPaperCode() {
    return "YCK-" + Math.floor(10000 + Math.random() * 90000);
  }

  // =========================================================================
  // 1. LAWS OF INDICES (指數定律) — 3 Variants (all 3 marks)
  // =========================================================================
  function genIndicesV0(rng, qnum) {
    const [u, v] = rng.pick([["m", "n"], ["x", "y"], ["a", "b"], ["p", "q"]]);
    const a = rng.int(3, 5), p = rng.int(2, 3), c = rng.int(2, a * p - 2);
    const expU = a * p - c;
    const b = -rng.int(2, 4), d = rng.int(2, 5);
    const expV = Math.abs(b * p) + d;
    const expr = `\\dfrac{(${u}^{${a}} ${v}^{${b}})^{${p}}}{${u}^{${c}} ${v}^{${d}}}`;
    const ans = `\\dfrac{${u}^{${expU}}}{${v}^{${expV}}}`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "indices", marks: 3, status: "generated",
      question_zh: `化簡 $${expr}$，並以正指數表示答案。`,
      question_en: `Simplify $${expr}$ and express your answer with positive indices.`,
      svg: "",
      solution_zh: `$$\\begin{aligned}${expr} &= \\dfrac{${u}^{${a * p}} ${v}^{${b * p}}}{${u}^{${c}} ${v}^{${d}}} = ${ans}\\end{aligned}$$`,
      solution_en: `$$\\begin{aligned}${expr} &= \\dfrac{${u}^{${a * p}} ${v}^{${b * p}}}{${u}^{${c}} ${v}^{${d}}} = ${ans}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `展開分子括號得 $${u}^{${a * p}} ${v}^{${b * p}}$`, en: `Expand numerator power to $${u}^{${a * p}} ${v}^{${b * p}}$` },
        { code: "1M", pts: 1, zh: `運用同底相除及負指數定律化簡`, en: `Apply quotient & negative index laws` },
        { code: "1A", pts: 1, zh: `正確正指數答案 $${ans}$`, en: `Correct positive-index answer $${ans}$` }
      ]
    };
  }

  function genIndicesV1(rng, qnum) {
    // Power of product in DENOMINATOR with negative exponents: (x^a y^b) / (x^-c y^d)^p
    const [u, v] = rng.pick([["x", "y"], ["m", "n"], ["h", "k"]]);
    const a = rng.int(2, 5), c = rng.int(2, 4), p = rng.int(2, 3);
    const expU = a + c * p; // positive in numerator
    const d = rng.int(3, 5), b = rng.int(1, d * p - 2);
    const expV = d * p - b; // positive in denominator
    const expr = `\\dfrac{${u}^{${a}} ${v}^{${b}}}{(${u}^{-${c}} ${v}^{${d}})^{${p}}}`;
    const ans = `\\dfrac{${u}^{${expU}}}{${v}^{${expV}}}`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "indices", marks: 3, status: "generated",
      question_zh: `化簡 $${expr}$，並以正指數表示答案。`,
      question_en: `Simplify $${expr}$ and express your answer with positive indices.`,
      svg: "",
      solution_zh: `$$\\begin{aligned}${expr} &= \\dfrac{${u}^{${a}} ${v}^{${b}}}{${u}^{-${c * p}} ${v}^{${d * p}}} \\\\ &= \\dfrac{${u}^{${a} + ${c * p}}}{${v}^{${d * p} - ${b}}} = ${ans}\\end{aligned}$$`,
      solution_en: `$$\\begin{aligned}${expr} &= \\dfrac{${u}^{${a}} ${v}^{${b}}}{${u}^{-${c * p}} ${v}^{${d * p}}} \\\\ &= \\dfrac{${u}^{${a} + ${c * p}}}{${v}^{${d * p} - ${b}}} = ${ans}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `展開分母括號得 $${u}^{-${c * p}} ${v}^{${d * p}}$`, en: `Expand denominator to $${u}^{-${c * p}} ${v}^{${d * p}}$` },
        { code: "1M", pts: 1, zh: `正確處理負指數 $\\dfrac{1}{${u}^{-${c * p}}} = ${u}^{${c * p}}$ 及相除定律`, en: `Handle negative index and quotient law` },
        { code: "1A", pts: 1, zh: `正確正指數答案 $${ans}$`, en: `Correct positive-index answer $${ans}$` }
      ]
    };
  }

  function genIndicesV2(rng, qnum) {
    // Negative outer power! ((u^a)/(v^b))^{-p} * u^c / v^d  -> v^{bp - d} / u^{ap - c}
    const [u, v] = rng.pick([["a", "b"], ["p", "q"], ["x", "y"]]);
    const p = rng.int(2, 3), a = rng.int(2, 4), b = rng.int(3, 5);
    const c = rng.int(1, a * p - 2);
    const d = rng.int(1, b * p - 2);
    const expV = b * p - d;
    const expU = a * p - c;
    const expr = `\\left(\\dfrac{${u}^{${a}}}{${v}^{${b}}}\\right)^{-${p}} \\cdot \\dfrac{${u}^{${c}}}{${v}^{${d}}}`;
    const ans = `\\dfrac{${v}^{${expV}}}{${u}^{${expU}}}`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "indices", marks: 3, status: "generated",
      question_zh: `化簡 $${expr}$，並以正指數表示答案。`,
      question_en: `Simplify $${expr}$ and express your answer with positive indices.`,
      svg: "",
      solution_zh: `$$\\begin{aligned}${expr} &= \\dfrac{${v}^{${b * p}}}{${u}^{${a * p}}} \\cdot \\dfrac{${u}^{${c}}}{${v}^{${d}}} \\\\ &= \\dfrac{${v}^{${b * p} - ${d}}}{${u}^{${a * p} - ${c}}} = ${ans}\\end{aligned}$$`,
      solution_en: `$$\\begin{aligned}${expr} &= \\dfrac{${v}^{${b * p}}}{${u}^{${a * p}}} \\cdot \\dfrac{${u}^{${c}}}{${v}^{${d}}} \\\\ &= \\dfrac{${v}^{${b * p} - ${d}}}{${u}^{${a * p} - ${c}}} = ${ans}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `正確處理負括號次方得 $\\dfrac{${v}^{${b * p}}}{${u}^{${a * p}}}$`, en: `Handle negative outer power to $\\dfrac{${v}^{${b * p}}}{${u}^{${a * p}}}$` },
        { code: "1M", pts: 1, zh: `運用同底乘除定律合併次方`, en: `Combine exponents via index laws` },
        { code: "1A", pts: 1, zh: `正確正指數答案 $${ans}$`, en: `Correct positive-index answer $${ans}$` }
      ]
    };
  }

  // =========================================================================
  // 2. CHANGE OF SUBJECT (主項變換) — 3 Variants (all 3 marks)
  // =========================================================================
  function genSubjectV0(rng, qnum) {
    const [s, o] = rng.pick([["a", "b"], ["x", "y"], ["h", "k"]]);
    let A, B, C, D;
    do {
      A = rng.int(2, 5);
      B = rng.int(2, 6);
      C = rng.int(A + 1, A + 4);
      D = rng.int(1, 5);
    } while (gcd(gcd(A, B), C) !== 1);
    const diff = C - A;
    const formula = `\\dfrac{${A}${s} + ${B}${o}}{${C}} = ${s} - ${D}`;
    const simp = linearFracLatex(B, o, C * D, diff);
    const ans = `${s} = ${simp.expr}`;
    const rawFrac = `\\dfrac{${B}${o} + ${C * D}}{${diff}}`;
    const finalStep = diff === 1
      ? `${s} &= ${simp.expr}`
      : (simp.g > 1 ? `${s} &= ${rawFrac} \\\\ ${s} &= ${simp.expr}` : `${s} &= ${simp.expr}`);
    const sol = `$$\\begin{aligned}${A}${s} + ${B}${o} &= ${C}(${s} - ${D}) \\\\ ${A}${s} + ${B}${o} &= ${C}${s} - ${C * D} \\\\ ${B}${o} + ${C * D} &= ${diff === 1 ? "" : diff}${s} \\\\ ${finalStep}\\end{aligned}$$`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "subject", marks: 3, status: "generated",
      question_zh: `令 $${s}$ 成為公式 $${formula}$ 的主項。`,
      question_en: `Make $${s}$ the subject of the formula $${formula}$.`,
      svg: "",
      solution_zh: sol,
      solution_en: sol,
      rubric: [
        { code: "1M", pts: 1, zh: `去分母展開得 $${A}${s} + ${B}${o} = ${C}${s} - ${C * D}$`, en: `Clear fraction & expand to $${A}${s} + ${B}${o} = ${C}${s} - ${C * D}$` },
        { code: "1M", pts: 1, zh: `將含有 $${s}$ 的項移至等號同一邊`, en: `Group $${s}$ terms on one side` },
        { code: "1A", pts: 1, zh: `正確最簡答案 $${ans}$`, en: `Correct simplified answer $${ans}$` }
      ]
    };
  }

  function genSubjectV1(rng, qnum) {
    // Subject appears in denominator of a rational equation: (A*s + B) / (s - o) = C
    const [s, o] = rng.pick([["x", "y"], ["p", "q"], ["m", "n"]]);
    let A, B, C;
    do {
      A = rng.int(2, 4);
      B = rng.int(3, 7);
      C = rng.int(A + 1, A + 4);
    } while (gcd(gcd(A, B), C) !== 1);
    const diff = C - A;
    const formula = `\\dfrac{${A}${s} + ${B}}{${s} - ${o}} = ${C}`;
    const simp = linearFracLatex(C, o, B, diff);
    const ans = `${s} = ${simp.expr}`;
    const rawFrac = `\\dfrac{${C}${o} + ${B}}{${diff}}`;
    const finalStep = diff === 1
      ? `${s} &= ${simp.expr}`
      : (simp.g > 1 ? `${s} &= ${rawFrac} \\\\ ${s} &= ${simp.expr}` : `${s} &= ${simp.expr}`);
    const sol = `$$\\begin{aligned}${A}${s} + ${B} &= ${C}(${s} - ${o}) \\\\ ${A}${s} + ${B} &= ${C}${s} - ${C}${o} \\\\ ${C}${o} + ${B} &= ${diff === 1 ? "" : diff}${s} \\\\ ${finalStep}\\end{aligned}$$`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "subject", marks: 3, status: "generated",
      question_zh: `令 $${s}$ 成為公式 $${formula}$ 的主項。`,
      question_en: `Make $${s}$ the subject of the formula $${formula}$.`,
      svg: "",
      solution_zh: sol,
      solution_en: sol,
      rubric: [
        { code: "1M", pts: 1, zh: `去分母並展開：$${A}${s} + ${B} = ${C}${s} - ${C}${o}$`, en: `Multiply by $(${s}-${o})$ and expand` },
        { code: "1M", pts: 1, zh: `將 $${s}$ 移至同一邊得 $${diff === 1 ? "" : diff}${s} = ${C}${o} + ${B}$`, en: `Group $${s}$ terms on one side` },
        { code: "1A", pts: 1, zh: `正確最簡答案 $${ans}$`, en: `Correct simplified answer $${ans}$` }
      ]
    };
  }

  function genSubjectV2(rng, qnum) {
    // Reciprocal formula (classic 2016/2018/2021 DSE): A/s + B/o = C  -> s = A*o / (C*o - B)
    const [s, o] = rng.pick([["a", "b"], ["u", "v"], ["x", "y"]]);
    let A, B, C;
    do {
      A = rng.int(2, 5);
      B = rng.int(1, 5);
      C = rng.int(2, 6);
    } while (gcd(gcd(A, B), C) !== 1);
    const g = gcd(A, gcd(C, B));
    const aS = A / g, cS = C / g, bS = B / g;
    const formula = `\\dfrac{${A}}{${s}} + \\dfrac{${B}}{${o}} = ${C}`;
    const ansExpr = `\\dfrac{${aS === 1 ? "" : aS}${o}}{${cS === 1 ? "" : cS}${o} - ${bS}}`;
    const ans = `${s} = ${ansExpr}`;
    const sol = `$$\\begin{aligned}\\dfrac{${A}}{${s}} &= ${C} - \\dfrac{${B}}{${o}} \\\\ \\dfrac{${A}}{${s}} &= \\dfrac{${C}${o} - ${B}}{${o}} \\\\ ${s} &= ${ansExpr}\\end{aligned}$$`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "subject", marks: 3, status: "generated",
      question_zh: `令 $${s}$ 成為公式 $${formula}$ 的主項。`,
      question_en: `Make $${s}$ the subject of the formula $${formula}$.`,
      svg: "",
      solution_zh: sol,
      solution_en: sol,
      rubric: [
        { code: "1M", pts: 1, zh: `移項或全式乘 $${s}${o}$ 去分母得 $${A}${o} + ${B === 1 ? "" : B}${s} = ${C}${s}${o}$`, en: `Isolate $\\frac{${A}}{${s}}$ or multiply by $${s}${o}$` },
        { code: "1M", pts: 1, zh: `通分或抽公因式得 $${s}(${C}${o} - ${B}) = ${A}${o}$`, en: `Combine fraction or factorize $${s}(${C}${o} - ${B}) = ${A}${o}$` },
        { code: "1A", pts: 1, zh: `正確最簡答案 $${ans}$`, en: `Correct simplified answer $${ans}$` }
      ]
    };
  }

  // =========================================================================
  // 3. FACTORIZATION (因式分解) — 3 Variants (all 4 marks)
  // =========================================================================
  function genFactorizationV0(rng, qnum) {
    // Cross-method quadratic + linear common factor
    const p = rng.pick([2, 3, 4]);
    const q = rng.pick([1, 2, 3, 5].filter((x) => gcd(p, x) === 1));
    const r = rng.int(2, 5), k = rng.int(3, 8);
    const mid = p * r - q, last = -q * r;
    const partA = `${p}x^2 ${signedTerm(mid, "xy", false)} ${signedTerm(last, "y^2", false)}`;
    const partB = `${partA} ${signedTerm(-k * p, "x", false)} ${signedTerm(k * q, "y", false)}`;
    const f1 = `${p}x - ${q === 1 ? "" : q}y`, f2 = `x + ${r}y`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "factorization", marks: 4, status: "generated",
      question_zh: `因式分解\n(a) $${partA}$，\n(b) $${partB}$。`,
      question_en: `Factorize\n(a) $${partA}$,\n(b) $${partB}$.`,
      svg: "",
      solution_zh: `(a) $${partA} = (${f1})(${f2})$\n\n(b) $${partB} = (${f1})(${f2}) - ${k}(${f1}) = (${f1})(${f2} - ${k})$`,
      solution_en: `(a) $${partA} = (${f1})(${f2})$\n\n(b) $${partB} = (${f1})(${f2}) - ${k}(${f1}) = (${f1})(${f2} - ${k})$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 正確運用十字相乘法`, en: `(a) Cross-method factorization` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $(${f1})(${f2})$`, en: `(a) Correct answer $(${f1})(${f2})$` },
        { code: "1M", pts: 1, zh: `(b) 承接 (a) 並抽出公因式 $(${f1})$`, en: `(b) Reuse (a) and factor out $(${f1})$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $(${f1})(${f2} - ${k})$`, en: `(b) Correct answer $(${f1})(${f2} - ${k})$` }
      ]
    };
  }

  function genFactorizationV1(rng, qnum) {
    // Difference of squares + 2-term grouping (classic 2015/2018/2022 DSE!)
    const a = rng.pick([2, 3, 4]), b = rng.pick([3, 5, 7].filter((x) => gcd(a, x) === 1));
    const k = rng.int(2, 6);
    const partA = `${a * a}m^2 - ${b * b}n^2`;
    const partB = `${partA} + ${k * a}m - ${k * b}n`;
    const ansA = `(${a}m + ${b}n)(${a}m - ${b}n)`;
    const ansB = `(${a}m - ${b}n)(${a}m + ${b}n + ${k})`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "factorization", marks: 4, status: "generated",
      question_zh: `因式分解\n(a) $${partA}$，\n(b) $${partB}$。`,
      question_en: `Factorize\n(a) $${partA}$,\n(b) $${partB}$.`,
      svg: "",
      solution_zh: `(a) $${partA} = ${ansA}$\n\n(b) $$\\begin{aligned}${partB} &= ${ansA} + ${k}(${a}m - ${b}n) \\\\ &= ${ansB}\\end{aligned}$$`,
      solution_en: `(a) $${partA} = ${ansA}$\n\n(b) $$\\begin{aligned}${partB} &= ${ansA} + ${k}(${a}m - ${b}n) \\\\ &= ${ansB}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 辨識平方差 $(${a}m)^2 - (${b}n)^2$`, en: `(a) Recognize difference of squares $(${a}m)^2 - (${b}n)^2$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${ansA}$`, en: `(a) Correct answer $${ansA}$` },
        { code: "1M", pts: 1, zh: `(b) 代入 (a) 並把尾兩項抽公因式 $+${k}(${a}m-${b}n)$`, en: `(b) Use (a) and factor $+${k}(${a}m-${b}n)$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${ansB}$`, en: `(b) Correct answer $${ansB}$` }
      ]
    };
  }

  function genFactorizationV2(rng, qnum) {
    // Perfect square inside difference of two squares: (a) x^2 - 2ax + a^2, (b) c^2 y^2 - x^2 + 2ax - a^2
    const a = rng.int(2, 6), c = rng.int(2, 5);
    const partA = `x^2 - ${2 * a}x + ${a * a}`;
    const partB = `${c * c}y^2 - x^2 + ${2 * a}x - ${a * a}`;
    const ansA = `(x - ${a})^2`;
    const ansB = `(${c}y + x - ${a})(${c}y - x + ${a})`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "factorization", marks: 4, status: "generated",
      question_zh: `因式分解\n(a) $${partA}$，\n(b) $${partB}$。`,
      question_en: `Factorize\n(a) $${partA}$,\n(b) $${partB}$.`,
      svg: "",
      solution_zh: `(a) $${partA} = ${ansA}$\n\n(b) $$\\begin{aligned}${partB} &= (${c}y)^2 - (${partA}) \\\\ &= (${c}y)^2 - ${ansA} \\\\ &= ${ansB}\\end{aligned}$$`,
      solution_en: `(a) $${partA} = ${ansA}$\n\n(b) $$\\begin{aligned}${partB} &= (${c}y)^2 - (${partA}) \\\\ &= (${c}y)^2 - ${ansA} \\\\ &= ${ansB}\\end{aligned}$$`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 正確完全平方 $${ansA}$`, en: `(a) Correct perfect square $${ansA}$` },
        { code: "1M", pts: 1, zh: `(b) 抽負號改寫為 $(${c}y)^2 - (x - ${a})^2$`, en: `(b) Rewrite as $(${c}y)^2 - (x - ${a})^2$` },
        { code: "1M", pts: 1, zh: `(b) 運用平方差展開括號並正確轉正負號`, en: `(b) Apply difference of squares with correct signs` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${ansB}$`, en: `(b) Correct answer $${ansB}$` }
      ]
    };
  }

  // =========================================================================
  // 4. ALGEBRAIC FRACTIONS (代數分式) — 3 Variants (all 3 marks, strictly degree-1 denominators)
  // =========================================================================
  function genAlgFracV0(rng, qnum) {
    // Subtraction of two distinct linear-denominator fractions: a/(pv + q) - b/(rv - s)
    const v = rng.pick(["x", "k", "m"]);
    const a = rng.int(2, 5), b = rng.int(1, 4), p = rng.int(1, 3), r = rng.int(1, 3);
    const q = rng.pick([2, 3, 4, 5, 6].filter((x) => gcd(p, x) === 1));
    const s = rng.pick([2, 3, 4, 5, 6].filter((x) => gcd(r, x) === 1));
    const numV = a * r - b * p, numC = -a * s - b * q;
    const pS = p === 1 ? "" : p, rS = r === 1 ? "" : r;
    const expr = `\\dfrac{${a}}{${pS}${v} + ${q}} - \\dfrac{${b}}{${rS}${v} - ${s}}`;
    const numExpr = (numV === 0 ? `${numC}` : `${signedTerm(numV, v, true)}${signedTerm(numC, "", false)}`).trim();
    const ans = `\\dfrac{${numExpr}}{(${pS}${v} + ${q})(${rS}${v} - ${s})}`;
    const arStr = a * r === 1 ? v : `${a * r}${v}`;
    const bpStr = b * p === 1 ? v : `${b * p}${v}`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "alg_frac", marks: 3, status: "generated",
      question_zh: `化簡 $${expr}$。`,
      question_en: `Simplify $${expr}$.`,
      svg: "",
      solution_zh: `$$\\begin{aligned}${expr} &= \\dfrac{${a}(${rS}${v} - ${s}) - ${b}(${pS}${v} + ${q})}{(${pS}${v} + ${q})(${rS}${v} - ${s})} \\\\ &= \\dfrac{${arStr} - ${a * s} - ${bpStr} - ${b * q}}{(${pS}${v} + ${q})(${rS}${v} - ${s})} \\\\ &= ${ans}\\end{aligned}$$`,
      solution_en: `$$\\begin{aligned}${expr} &= \\dfrac{${a}(${rS}${v} - ${s}) - ${b}(${pS}${v} + ${q})}{(${pS}${v} + ${q})(${rS}${v} - ${s})} \\\\ &= \\dfrac{${arStr} - ${a * s} - ${bpStr} - ${b * q}}{(${pS}${v} + ${q})(${rS}${v} - ${s})} \\\\ &= ${ans}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `正確通分（公分母 $(${pS}${v} + ${q})(${rS}${v} - ${s})$）`, en: `Correct common denominator $(${pS}${v} + ${q})(${rS}${v} - ${s})$` },
        { code: "1M", pts: 1, zh: `正確展開分子並處理減號`, en: `Expand numerator correctly with minus sign` },
        { code: "1A", pts: 1, zh: `正確答案 $${ans}$`, en: `Correct answer $${ans}$` }
      ]
    };
  }

  function genAlgFracV1(rng, qnum) {
    // Classic HKDSE 2022-Q3 style: Addition with linear denominators where constant terms cancel!
    const v = rng.pick(["k", "x", "h", "d"]);
    const [a, b] = rng.pick([[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2]]);
    const m = rng.pick([2, 3]);
    const q = a * m, s = b * m; // ensures a*s - b*q = 0
    const p = rng.pick([1, 2, 3, 5].filter((x) => gcd(x, q) === 1));
    const r = rng.pick([2, 3, 4, 5, 7].filter((x) => gcd(x, s) === 1));
    const pS = p === 1 ? "" : p, rS = r === 1 ? "" : r;
    const sumV = a * r + b * p;
    const expr = `\\dfrac{${a}}{${pS}${v} - ${q}} + \\dfrac{${b}}{${rS}${v} + ${s}}`;
    const ans = `\\dfrac{${sumV}${v}}{(${pS}${v} - ${q})(${rS}${v} + ${s})}`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "alg_frac", marks: 3, status: "generated",
      question_zh: `化簡 $${expr}$。`,
      question_en: `Simplify $${expr}$.`,
      svg: "",
      solution_zh: `$$\\begin{aligned}${expr} &= \\dfrac{${a}(${rS}${v} + ${s}) + ${b}(${pS}${v} - ${q})}{(${pS}${v} - ${q})(${rS}${v} + ${s})} \\\\ &= \\dfrac{${a * r}${v} + ${a * s} + ${b * p}${v} - ${b * q}}{(${pS}${v} - ${q})(${rS}${v} + ${s})} \\\\ &= ${ans}\\end{aligned}$$`,
      solution_en: `$$\\begin{aligned}${expr} &= \\dfrac{${a}(${rS}${v} + ${s}) + ${b}(${pS}${v} - ${q})}{(${pS}${v} - ${q})(${rS}${v} + ${s})} \\\\ &= \\dfrac{${a * r}${v} + ${a * s} + ${b * p}${v} - ${b * q}}{(${pS}${v} - ${q})(${rS}${v} + ${s})} \\\\ &= ${ans}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `正確通分（公分母 $(${pS}${v} - ${q})(${rS}${v} + ${s})$）`, en: `Common denominator $(${pS}${v} - ${q})(${rS}${v} + ${s})$` },
        { code: "1M", pts: 1, zh: `正確展開分子並合併同類項`, en: `Expand numerator and combine like terms` },
        { code: "1A", pts: 1, zh: `正確答案 $${ans}$`, en: `Correct answer $${ans}$` }
      ]
    };
  }

  function genAlgFracV2(rng, qnum) {
    // Classic HKDSE 2016-Q3 style: Reversed linear denominator (s - rv) where variable terms cancel!
    const v = rng.pick(["x", "h", "d", "m"]);
    const [a, b] = rng.pick([[2, 3], [3, 2], [2, 5], [3, 4], [4, 3]]);
    const mult = rng.pick([1, 2]);
    const p = a * mult, r = b * mult; // ensures a*r = b*p so variable terms cancel cleanly
    const q = rng.pick([3, 5, 7, 9].filter((x) => gcd(p, x) === 1));
    const s = rng.pick([1, 2, 3, 5, 7].filter((x) => gcd(r, x) === 1 && a * x !== b * q));
    const pS = p === 1 ? "" : p, rS = r === 1 ? "" : r;
    const expr = `\\dfrac{${a}}{${pS}${v} - ${q}} + \\dfrac{${b}}{${s} - ${rS}${v}}`;
    const diffC = a * s - b * q;
    const isNeg = diffC < 0;
    const C = Math.abs(diffC);
    const ans = isNeg
      ? `\\dfrac{${C}}{(${pS}${v} - ${q})(${rS}${v} - ${s})}`
      : `\\dfrac{${C}}{(${pS}${v} - ${q})(${s} - ${rS}${v})}`;
    const finalStep = isNeg
      ? `\\\\ &= \\dfrac{-${C}}{(${pS}${v} - ${q})(${s} - ${rS}${v})} \\\\ &= ${ans}`
      : `\\\\ &= ${ans}`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "alg_frac", marks: 3, status: "generated",
      question_zh: `化簡 $${expr}$。`,
      question_en: `Simplify $${expr}$.`,
      svg: "",
      solution_zh: `$$\\begin{aligned}${expr} &= \\dfrac{${a}(${s} - ${rS}${v}) + ${b}(${pS}${v} - ${q})}{(${pS}${v} - ${q})(${s} - ${rS}${v})} \\\\ &= \\dfrac{${a * s} - ${a * r}${v} + ${b * p}${v} - ${b * q}}{(${pS}${v} - ${q})(${s} - ${rS}${v})} ${finalStep}\\end{aligned}$$`,
      solution_en: `$$\\begin{aligned}${expr} &= \\dfrac{${a}(${s} - ${rS}${v}) + ${b}(${pS}${v} - ${q})}{(${pS}${v} - ${q})(${s} - ${rS}${v})} \\\\ &= \\dfrac{${a * s} - ${a * r}${v} + ${b * p}${v} - ${b * q}}{(${pS}${v} - ${q})(${s} - ${rS}${v})} ${finalStep}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `正確通分（公分母 $(${pS}${v} - ${q})(${s} - ${rS}${v})$ 或 $(${pS}${v} - ${q})(${rS}${v} - ${s})$）`, en: `Correct common denominator $(${pS}${v} - ${q})(${s} - ${rS}${v})$ or $(${pS}${v} - ${q})(${rS}${v} - ${s})$` },
        { code: "1M", pts: 1, zh: `正確展開分子並抵銷 $${v}$ 項`, en: `Expand numerator and cancel the $${v}$ terms` },
        { code: "1A", pts: 1, zh: `最簡答案 $${ans}$`, en: `Simplified answer $${ans}$` }
      ]
    };
  }

  // =========================================================================
  // 5. COMPOUND INEQUALITY (複合不等式) — 3 Variants (all 4 marks)
  // =========================================================================
  function genInequalityV0(rng, qnum) {
    // "and" + count of positive integers
    const d = rng.pick([2, 3, 4, 5]), c = rng.int(2, 3), a = rng.int(1, c * d - 2);
    const coeff1 = c * d - a, targetMax = rng.int(4, 8), rem = rng.int(1, coeff1 - 1);
    const rhsNum = targetMax * coeff1 + rem, b = rhsNum - c * d;
    const bound1 = fracLatex(rhsNum, coeff1);
    const k = rng.int(2, 5), L2 = rng.pick([-2, -1, 0, 1, 2]), m = -k * L2;
    const ineq1 = `\\dfrac{${a === 1 ? "" : a}x ${signedTerm(b, "", false)}}{${d}} > ${c}(x - 1)`;
    const ineq2 = `${k}x ${signedTerm(m, "", false)} \\ge 0`;
    const posInts = [];
    for (let z = Math.max(1, L2); z <= targetMax; z++) posInts.push(z);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "inequality", marks: 4, status: "generated",
      question_zh: `(a) 求同時滿足 $${ineq1}$ 及 $${ineq2}$ 的 $x$ 值的範圍。\n(b) 有多少個正整數同時滿足 (a) 的不等式？`,
      question_en: `(a) Find the range of values of $x$ which satisfy both $${ineq1}$ and $${ineq2}$.\n(b) How many positive integers satisfy both inequalities in (a)?`,
      svg: "",
      solution_zh: `(a) 解第一式：$${a === 1 ? "" : a}x ${signedTerm(b, "", false)} > ${c * d}x - ${c * d} \\implies ${coeff1}x < ${rhsNum} \\implies x < ${bound1}$。\n解第二式：$${k}x \\ge ${-m} \\implies x \\ge ${L2}$。\n取交集得所求範圍為 $${L2} \\le x < ${bound1}$。\n\n(b) 符合範圍的正整數為 $${posInts.join(", ")}$，共有 $${posInts.length}$ 個。`,
      solution_en: `(a) 1st inequality: $${a === 1 ? "" : a}x ${signedTerm(b, "", false)} > ${c * d}x - ${c * d} \\implies ${coeff1}x < ${rhsNum} \\implies x < ${bound1}$.\n2nd inequality: $${k}x \\ge ${-m} \\implies x \\ge ${L2}$.\nTaking intersection: $${L2} \\le x < ${bound1}$.\n\n(b) Positive integers are $${posInts.join(", ")}$, so there are $${posInts.length}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 解出 $x < ${bound1}$`, en: `(a) Obtain $x < ${bound1}$` },
        { code: "1A", pts: 1, zh: `(a) 解出 $x \\ge ${L2}$`, en: `(a) Obtain $x \\ge ${L2}$` },
        { code: "1M", pts: 1, zh: `(a) 正確取交集 $${L2} \\le x < ${bound1}$`, en: `(a) Intersection $${L2} \\le x < ${bound1}$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${posInts.length}$`, en: `(b) Correct answer $${posInts.length}$` }
      ]
    };
  }

  function genInequalityV1(rng, qnum) {
    // "or" compound inequality + least integer! (Classic DSE 2015/2018/2020/2024)
    // Ineq 1: (a*x + b)/d >= c  => x >= L1 (non-integer)
    // Ineq 2: p - q*x <= r      => x >= L2 (where L2 < L1 so union is x >= L2!)
    const d = rng.pick([2, 3, 4]), a = rng.int(2, 5), c = rng.int(2, 5);
    const L1Int = rng.int(2, 5), rem1 = rng.int(1, a - 1);
    const rhs1 = L1Int * a + rem1; // x >= rhs1/a
    const b = c * d - rhs1;
    const bound1 = fracLatex(rhs1, a);

    const q = rng.int(2, 5), L2Int = rng.int(-4, 0), rem2 = rng.int(1, q - 1);
    // Want q*x >= L2Int*q + rem2  (so x >= L2Int + rem2/q -> least integer is L2Int + 1!)
    const num2 = L2Int * q + rem2;
    const p = rng.int(3, 9);
    const r = p - num2;
    const bound2 = fracLatex(num2, q);
    const leastInt = L2Int + 1;
    const ineq1 = `\\dfrac{${a}x ${signedTerm(b, "", false)}}{${d}} \\ge ${c}`;
    const ineq2 = `${p} - ${q}x \\le ${r}`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "inequality", marks: 4, status: "generated",
      question_zh: `(a) 解複合不等式 $${ineq1}$ 或 $${ineq2}$。\n(b) 寫出滿足 (a) 的複合不等式的最小整數。`,
      question_en: `(a) Solve the compound inequality $${ineq1}$ or $${ineq2}$.\n(b) Write down the least integer satisfying the compound inequality in (a).`,
      svg: "",
      solution_zh: `(a) 解第一式：$${a}x ${signedTerm(b, "", false)} \\ge ${c * d} \\implies x \\ge ${bound1}$。\n解第二式：$-${q}x \\le ${r - p} \\implies x \\ge ${bound2}$。\n由於兩式以「或」連接，取聯集得 $x \\ge ${bound2}$。\n\n(b) 由於 $${bound2} \\approx ${(num2 / q).toFixed(2)}$，最小整數為 $${leastInt}$。`,
      solution_en: `(a) 1st inequality: $x \\ge ${bound1}$.\n2nd inequality: $-${q}x \\le ${r - p} \\implies x \\ge ${bound2}$.\nTaking the union ("or"): $x \\ge ${bound2}$.\n\n(b) Least integer is $${leastInt}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 正確解出 $x \\ge ${bound1}$`, en: `(a) Obtain $x \\ge ${bound1}$` },
        { code: "1A", pts: 1, zh: `(a) 除負數並反轉不等號得 $x \\ge ${bound2}$`, en: `(a) Flip sign on negative division to $x \\ge ${bound2}$` },
        { code: "1M", pts: 1, zh: `(a) 正確取「或」之聯集 $x \\ge ${bound2}$`, en: `(a) Correct union $x \\ge ${bound2}$` },
        { code: "1A", pts: 1, zh: `(b) 正確最小整數 $${leastInt}$`, en: `(b) Correct least integer $${leastInt}$` }
      ]
    };
  }

  function genInequalityV2(rng, qnum) {
    // "and" where both give upper bounds -> greatest integer (tests overlapping same-direction inequalities!)
    const a = rng.int(2, 5), b = rng.int(1, 7), c = rng.int(a + 2, a + 6);
    // a*x + b > c*x - d => (c-a)x < b + d
    const diff = c - a;
    const maxInt = rng.int(-3, 5);
    const rem = rng.int(1, diff - 1);
    const num1 = maxInt * diff + rem;
    const d = num1 - b;
    const bound1 = fracLatex(num1, diff);
    const U2 = maxInt + rng.int(2, 4);
    const k = rng.int(2, 4);
    const ineq1 = `${a}x + ${b} > ${c}x ${signedTerm(-d, "", false)}`;
    const ineq2 = `${k}(x - ${U2}) \\le 0`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "inequality", marks: 4, status: "generated",
      question_zh: `(a) 解複合不等式 $${ineq1}$ 及 $${ineq2}$。\n(b) 寫出同時滿足 (a) 的不等式的最大整數。`,
      question_en: `(a) Solve the compound inequality $${ineq1}$ and $${ineq2}$.\n(b) Write down the greatest integer satisfying both inequalities in (a).`,
      svg: "",
      solution_zh: `(a) 解第一式：$${diff}x < ${num1} \\implies x < ${bound1} \\;(\\approx ${(num1 / diff).toFixed(2)})$。\n解第二式：$x \\le ${U2}$。\n取交集得 $x < ${bound1}$。\n\n(b) 最大整數為 $${maxInt}$。`,
      solution_en: `(a) 1st inequality: $x < ${bound1}$; 2nd inequality: $x \\le ${U2}$.\nTaking the intersection ("and"): $x < ${bound1}$.\n\n(b) Greatest integer is $${maxInt}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 正確解出 $x < ${bound1}$`, en: `(a) Obtain $x < ${bound1}$` },
        { code: "1A", pts: 1, zh: `(a) 正確解出 $x \\le ${U2}$`, en: `(a) Obtain $x \\le ${U2}$` },
        { code: "1M", pts: 1, zh: `(a) 正確取交集 $x < ${bound1}$`, en: `(a) Correct intersection $x < ${bound1}$` },
        { code: "1A", pts: 1, zh: `(b) 正確最大整數 $${maxInt}$`, en: `(b) Correct greatest integer $${maxInt}$` }
      ]
    };
  }

  // =========================================================================
  // 6. SIMULTANEOUS EQUATIONS (聯立方程) — 3 Variants (all 4 marks)
  // =========================================================================
  function genSimultaneousV0(rng, qnum) {
    const sc = rng.pick([
      { aZ: "成人門票", bZ: "小童門票", aE: "adult tickets", bE: "child tickets", u: "張" },
      { aZ: "原子筆", bZ: "螢光筆", aE: "pens", bE: "highlighters", u: "支" },
      { aZ: "蘋果", bZ: "橙", aE: "apples", bE: "oranges", u: "個" }
    ]);
    const x = rng.int(12, 30), y = x + rng.int(4, 12);
    const pA = rng.int(9, 18), pB = rng.int(5, pA - 2);
    const totQty = x + y, totCost = pA * x + pB * y;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "simultaneous", marks: 4, status: "generated",
      question_zh: `某商店售賣${sc.aZ}及${sc.bZ}，單價分別為 $\\$${pA}$ 及 $\\$${pB}$。已知共售出 $${totQty}$ ${sc.u}，總收入為 $\\$${totCost}$。求售出${sc.aZ}的數目。`,
      question_en: `A shop sells ${sc.aE} and ${sc.bE} at $\\$${pA}$ and $\\$${pB}$ each respectively. A total of $${totQty}$ items are sold for $\\$${totCost}$. Find the number of ${sc.aE} sold.`,
      svg: "",
      solution_zh: `設 $x$ 及 $y$ 分別為${sc.aZ}及${sc.bZ}的數目。\n$$\\begin{cases} x + y = ${totQty} & \\cdots (1) \\\\ ${pA}x + ${pB}y = ${totCost} & \\cdots (2) \\end{cases}$$\n由 $(1)$ 得 $y = ${totQty} - x$，代入 $(2)$ 消去 $y$：\n$$\\begin{aligned}${pA}x + ${pB}(${totQty} - x) &= ${totCost} \\\\ ${pA - pB}x &= ${totCost - pB * totQty} \\\\ x &= ${x}\\end{aligned}$$\n因此，售出${sc.aZ}的數目為 $${x}$。`,
      solution_en: `Let $x$ and $y$ be the numbers of ${sc.aE} and ${sc.bE} respectively.\n$$\\begin{cases} x + y = ${totQty} & \\cdots (1) \\\\ ${pA}x + ${pB}y = ${totCost} & \\cdots (2) \\end{cases}$$\nFrom $(1)$, $y = ${totQty} - x$. Substituting into $(2)$ to eliminate $y$:\n$$\\begin{aligned}${pA}x + ${pB}(${totQty} - x) &= ${totCost} \\\\ ${pA - pB}x &= ${totCost - pB * totQty} \\\\ x &= ${x}\\end{aligned}$$\nThus, the number of ${sc.aE} sold is $${x}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `列出方程 $x + y = ${totQty}$（未定義變數扣 $pp\\text{-}1$）`, en: `Equation $x + y = ${totQty}$` },
        { code: "1A", pts: 1, zh: `列出方程 $${pA}x + ${pB}y = ${totCost}$`, en: `Equation $${pA}x + ${pB}y = ${totCost}$` },
        { code: "1M", pts: 1, zh: `消去其中一個未知數得出單一未知數方程（例如 $${pA}x + ${pB}(${totQty} - x) = ${totCost}$ 或 $${pA - pB}x = ${totCost - pB * totQty}$）`, en: `Eliminate one unknown to form a linear equation in one unknown (e.g. $${pA}x + ${pB}(${totQty} - x) = ${totCost}$)` },
        { code: "1A", pts: 1, zh: `正確答案 $${x}$`, en: `Correct answer $${x}$` }
      ]
    };
  }

  function genSimultaneousV1(rng, qnum) {
    // Redistribution / transfer problem (classic 2015/2019/2021 DSE!)
    // A has x stamps, B has y stamps. x + y = S. If A gives k to B, they have the same (or A has 2 times B)!
    const y = rng.int(16, 36);
    const k = rng.int(5, 14);
    const x = y + 2 * k; // after A gives k to B: x - k = y + k!
    const total = x + y;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "simultaneous", marks: 4, status: "generated",
      question_zh: `志明與美玲共有 $${total}$ 張貼紙。若志明把 $${k}$ 張貼紙送給美玲，兩人擁有的貼紙數目便會相同。求志明原有貼紙的數目。`,
      question_en: `Peter and Mary have a total of $${total}$ stickers. If Peter gives $${k}$ stickers to Mary, they will have the same number of stickers. Find the original number of stickers owned by Peter.`,
      svg: "",
      solution_zh: `設 $x$ 及 $y$ 分別為志明及美玲原有貼紙的數目。\n$$\\begin{cases} x + y = ${total} & \\cdots (1) \\\\ x - ${k} = y + ${k} & \\cdots (2) \\end{cases}$$\n由 $(2)$ 得 $y = x - ${2 * k}$，代入 $(1)$ 消去 $y$：\n$$\\begin{aligned}x + (x - ${2 * k}) &= ${total} \\\\ 2x &= ${total + 2 * k} \\\\ x &= ${x}\\end{aligned}$$\n因此，志明原有 $${x}$ 張貼紙。`,
      solution_en: `Let $x$ and $y$ be the original numbers of stickers owned by Peter and Mary respectively.\n$$\\begin{cases} x + y = ${total} & \\cdots (1) \\\\ x - ${k} = y + ${k} & \\cdots (2) \\end{cases}$$\nFrom $(2)$, $y = x - ${2 * k}$. Substituting into $(1)$ to eliminate $y$:\n$$\\begin{aligned}x + (x - ${2 * k}) &= ${total} \\\\ 2x &= ${total + 2 * k} \\\\ x &= ${x}\\end{aligned}$$\nThus, Peter originally had $${x}$ stickers.`,
      rubric: [
        { code: "1A", pts: 1, zh: `列出 $x + y = ${total}$`, en: `Formulate $x + y = ${total}$` },
        { code: "1A", pts: 1, zh: `列出轉移關係 $x - ${k} = y + ${k}$`, en: `Formulate transfer equation $x - ${k} = y + ${k}$` },
        { code: "1M", pts: 1, zh: `消去其中一個未知數得出單一未知數方程（例如 $x + (x - ${2 * k}) = ${total}$ 或 $2x - ${2 * k} = ${total}$）`, en: `Eliminate one unknown to form a linear equation in one unknown (e.g. $x + (x - ${2 * k}) = ${total}$)` },
        { code: "1A", pts: 1, zh: `正確答案 $${x}$`, en: `Correct answer $${x}$` }
      ]
    };
  }

  function genSimultaneousV2(rng, qnum) {
    // Ratio + difference problem (classic 2013/2017/2022 DSE): $2 and $5 coins, ratio of counts + total value!
    const p = rng.pick([2, 3, 4]), q = rng.pick([3, 5].filter((v) => v !== p));
    const mult = rng.int(4, 10);
    const x = p * mult; // $2 coins
    const y = q * mult; // $5 coins
    const val = 2 * x + 5 * y;
    const tot = x + y;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "simultaneous", marks: 4, status: "generated",
      question_zh: `某錢箱內只有 $\\$2$ 硬幣及 $\\$5$ 硬幣，兩者的數目之比為 $${p} : ${q}$。已知該錢箱內硬幣的總值為 $\\$${val}$。求錢箱內硬幣的總數。`,
      question_en: `A piggy bank contains only $\\$2$ coins and $\\$5$ coins. The ratio of the number of $\\$2$ coins to the number of $\\$5$ coins is $${p} : ${q}$. If the total value of the coins is $\\$${val}$, find the total number of coins in the piggy bank.`,
      svg: "",
      solution_zh: `設 $x$ 及 $y$ 分別為 $\\$2$ 及 $\\$5$ 硬幣的數目。\n$$\\begin{cases} \\dfrac{x}{y} = \\dfrac{${p}}{${q}} & \\cdots (1) \\\\ 2x + 5y = ${val} & \\cdots (2) \\end{cases}$$\n由 $(1)$ 得 $x = \\dfrac{${p}}{${q}}y$，代入 $(2)$ 消去 $x$：\n$$\\begin{aligned}2\\left(\\dfrac{${p}}{${q}}y\\right) + 5y &= ${val} \\\\ \\dfrac{${2 * p + 5 * q}}{${q}}y &= ${val} \\\\ y &= ${y}\\end{aligned}$$\n代回得 $x = \\dfrac{${p}}{${q}}(${y}) = ${x}$，故硬幣總數 $= ${x} + ${y} = ${tot}$。`,
      solution_en: `Let $x$ and $y$ be the numbers of $\\$2$ and $\\$5$ coins respectively.\n$$\\begin{cases} \\dfrac{x}{y} = \\dfrac{${p}}{${q}} & \\cdots (1) \\\\ 2x + 5y = ${val} & \\cdots (2) \\end{cases}$$\nFrom $(1)$, $x = \\dfrac{${p}}{${q}}y$. Substituting into $(2)$ to eliminate $x$:\n$$\\begin{aligned}2\\left(\\dfrac{${p}}{${q}}y\\right) + 5y &= ${val} \\\\ \\dfrac{${2 * p + 5 * q}}{${q}}y &= ${val} \\\\ y &= ${y}\\end{aligned}$$\nHence $x = ${x}$, and total number of coins $= ${x} + ${y} = ${tot}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `列出比例關係 $\\dfrac{x}{y} = \\dfrac{${p}}{${q}}$（或設 $${p}k, ${q}k$）`, en: `Ratio equation $\\dfrac{x}{y} = \\dfrac{${p}}{${q}}$` },
        { code: "1A", pts: 1, zh: `列出總值方程 $2x + 5y = ${val}$`, en: `Value equation $2x + 5y = ${val}$` },
        { code: "1M", pts: 1, zh: `消去其中一個未知數得出單一未知數方程（例如 $2\\left(\\dfrac{${p}}{${q}}y\\right) + 5y = ${val}$ 或 $2(${p}k) + 5(${q}k) = ${val}$）`, en: `Eliminate one unknown to form a linear equation in one unknown (e.g. $2\\left(\\dfrac{${p}}{${q}}y\\right) + 5y = ${val}$)` },
        { code: "1A", pts: 1, zh: `正確硬幣總數 $${tot}$`, en: `Correct total $${tot}$` }
      ]
    };
  }

  // =========================================================================
  // 7. QUADRATIC EQUATIONS (二次方程) — 3 Variants (all 4 marks)
  // =========================================================================
  function genQuadraticV0(rng, qnum) {
    const a = rng.pick([1, 2, 3]), b = rng.pick([4, 6, 8, 10, 12]), c = rng.int(1, 6);
    const num = b * b + 4 * a * c, den = 4 * a;
    const bound = fracLatex(num, den), maxInt = Math.floor(num / den), aS = a === 1 ? "" : a;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "quadratic", marks: 4, status: "generated",
      question_zh: `已知二次方程 $${aS}x^2 + ${b}x + (k - ${c}) = 0$ 有實根，其中 $k$ 為一常數。\n(a) 求 $k$ 值的範圍。\n(b) 寫出 $k$ 的最大整數值。`,
      question_en: `The quadratic equation $${aS}x^2 + ${b}x + (k - ${c}) = 0$ has real root(s), where $k$ is a constant.\n(a) Find the range of values of $k$.\n(b) Write down the greatest integral value of $k$.`,
      svg: "",
      solution_zh: `(a) $\\Delta = ${b}^2 - 4(${a})(k - ${c}) \\ge 0 \\implies ${4 * a}k \\le ${num} \\implies k \\le ${bound}$。\n(b) 最大整數值為 $${maxInt}$。`,
      solution_en: `(a) $\\Delta = ${b}^2 - 4(${a})(k - ${c}) \\ge 0 \\implies k \\le ${bound}$.\n(b) Greatest integer is $${maxInt}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 寫出 $\\Delta \\ge 0$`, en: `(a) State $\\Delta \\ge 0$` },
        { code: "1M", pts: 1, zh: `(a) 展開整理得 $${4 * a}k \\le ${num}$`, en: `(a) Simplify to $${4 * a}k \\le ${num}$` },
        { code: "1A", pts: 1, zh: `(a) 正確範圍 $k \\le ${bound}$`, en: `(a) Range $k \\le ${bound}$` },
        { code: "1A", pts: 1, zh: `(b) 最大整數 $${maxInt}$`, en: `(b) Greatest integer $${maxInt}$` }
      ]
    };
  }

  function genQuadraticV1(rng, qnum) {
    // Equal real roots (Delta = 0) -> find k AND solve for the double root!
    const p = rng.pick([1, 2, 3]), r = rng.int(2, 6);
    // p(x - r)^2 = p*x^2 - 2*p*r*x + p*r^2 = 0 -> put constant = (k + d) so k = p*r^2 - d
    const b = -2 * p * r, d = rng.int(2, 8);
    const kVal = p * r * r - d, pS = p === 1 ? "" : p;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "quadratic", marks: 4, status: "generated",
      question_zh: `已知二次方程 $${pS}x^2 ${signedTerm(b, "x", false)} + (k + ${d}) = 0$ 有二重實根（相等實根），其中 $k$ 為一常數。\n(a) 求 $k$ 的值。\n(b) 求該方程的根。`,
      question_en: `The quadratic equation $${pS}x^2 ${signedTerm(b, "x", false)} + (k + ${d}) = 0$ has equal real roots, where $k$ is a constant.\n(a) Find the value of $k$.\n(b) Find the root of the equation.`,
      svg: "",
      solution_zh: `(a) 由於方程有相等實根，$\\Delta = 0$：\n$$(${b})^2 - 4(${p})(k + ${d}) = 0 \\implies ${b * b} - ${4 * p}k - ${4 * p * d} = 0 \\implies k = ${kVal}$$\n\n(b) 代 $k = ${kVal}$ 入方程得 $${pS}x^2 ${signedTerm(b, "x", false)} + ${p * r * r} = 0 \\implies ${p === 1 ? "" : p}(x - ${r})^2 = 0 \\implies x = ${r}$。`,
      solution_en: `(a) Since the equation has equal real roots, $\\Delta = 0$:\n$$(${b})^2 - 4(${p})(k + ${d}) = 0 \\implies k = ${kVal}$$\n\n(b) Substituting $k = ${kVal}$ gives $${p === 1 ? "" : p}(x - ${r})^2 = 0 \\implies x = ${r}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 寫出判別式 $\\Delta = (${b})^2 - 4(${p})(k + ${d}) = 0$`, en: `(a) Set $\\Delta = 0$` },
        { code: "1A", pts: 1, zh: `(a) 正確得出 $k = ${kVal}$`, en: `(a) Obtain $k = ${kVal}$` },
        { code: "1M", pts: 1, zh: `(b) 代回方程分解或用求根公式`, en: `(b) Substitute back and solve` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $x = ${r}$`, en: `(b) Correct root $x = ${r}$` }
      ]
    };
  }

  function genQuadraticV2(rng, qnum) {
    // Rectangle geometry word problem leading to quadratic equation (reject negative root!)
    const w = rng.int(5, 12), diff = rng.int(3, 8), l = w + diff;
    const area = w * l, perim = 2 * (w + l);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "quadratic", marks: 4, status: "generated",
      question_zh: `一個長方形花圃的長度較闊度長 $${diff}\\text{ m}$。已知該花圃的面積為 $${area}\\text{ m}^2$。求該花圃的周界。`,
      question_en: `The length of a rectangular garden is $${diff}\\text{ m}$ longer than its width. If the area of the garden is $${area}\\text{ m}^2$, find the perimeter of the garden.`,
      svg: "",
      solution_zh: `設 $x\\text{ m}$ 為該花圃的闊度，則長度為 $(x + ${diff})\\text{ m}$。\n$$\\begin{aligned}x(x + ${diff}) &= ${area} \\\\ x^2 + ${diff}x - ${area} &= 0 \\\\ (x - ${w})(x + ${l}) &= 0 \\\\ x = ${w} \\quad &\\text{或} \\quad x = -${l} \\;(\\text{捨去})\\end{aligned}$$\n周界 $= 2(${w} + ${l}) = ${perim}\\text{ m}$。`,
      solution_en: `Let $x\\text{ m}$ be the width. Then $x(x + ${diff}) = ${area} \\implies (x - ${w})(x + ${l}) = 0$.\nThus $x = ${w}$ (or $-${l}$, rejected).\nPerimeter $= 2(${w} + ${l}) = ${perim}\\text{ m}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `列出二次方程 $x(x + ${diff}) = ${area}$`, en: `Formulate $x(x + ${diff}) = ${area}$` },
        { code: "1M", pts: 1, zh: `解二次方程並捨去負根`, en: `Solve quadratic and reject negative root` },
        { code: "1A", pts: 1, zh: `得出闊度 $x = ${w}\\text{ m}$`, en: `Obtain width $x = ${w}\\text{ m}$` },
        { code: "1A", pts: 1, zh: `正確周界 $${perim}\\text{ m}$（漏單位扣 $u\\text{-}1$）`, en: `Correct perimeter $${perim}\\text{ m}$ ($u\\text{-}1$)` }
      ]
    };
  }

  // =========================================================================
  // 8. PERCENTAGES (百分法) — 3 Variants (all 4 marks)
  // =========================================================================
  function discountZh(discPct) {
    const pay = 100 - discPct;
    return pay % 10 === 0 ? `${pay / 10} 折` : `${pay} 折`;
  }

  function genPercentagesV0(rng, qnum) {
    const item = rng.pick([{ zh: "計算機", en: "calculator" }, { zh: "背囊", en: "backpack" }, { zh: "運動鞋", en: "pair of sports shoes" }]);
    const cost = rng.pick([160, 200, 240, 250, 300, 400]);
    const markup = rng.pick([40, 50, 60, 80]), disc = rng.pick([10, 15, 20, 25, 30]);
    const mp = Math.round(cost * (1 + markup / 100));
    const sp = Math.round(mp * (1 - disc / 100));
    const pct = Math.round(((sp - cost) / cost) * 1000) / 10;
    const thr = rng.pick([5, 10, 15, 20]), agree = pct > thr;
    const zhe = discountZh(disc);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "percentages", marks: 4, status: "generated",
      question_zh: `一件${item.zh}的成本為 $\\$${cost}$。現按高於成本 $${markup}\\%$ 標價，再以 ${zhe} 售出。\n(a) 求售價。\n(b) 店主宣稱盈利百分率大於 $${thr}\\%$。你是否同意？試解釋你的答案。`,
      question_en: `The cost of a ${item.en} is $\\$${cost}$. It is marked at $${markup}\\%$ above cost and sold at a $${disc}\\%$ discount.\n(a) Find the selling price.\n(b) The shopkeeper claims the percentage profit is greater than $${thr}\\%$. Do you agree? Explain.`,
      svg: "",
      solution_zh: `(a) 售價 $= ${cost}(1 + ${markup}\\%)(1 - ${disc}\\%) = ${cost}(1 + ${markup}\\%) \\times ${100 - disc}\\% = \\$${sp}$\n(b) 盈利百分率 $= \\dfrac{${sp} - ${cost}}{${cost}} \\times 100\\% = ${pct}\\%$。\n由於 $${pct}\\% ${agree ? ">" : "\\le"} ${thr}\\%$，${agree ? "同意" : "不同意"}該宣稱。`,
      solution_en: `(a) Selling price $= ${cost}(1 + ${markup}\\%)(1 - ${disc}\\%) = \\$${sp}$\n(b) Percentage profit $= \\dfrac{${sp} - ${cost}}{${cost}} \\times 100\\% = ${pct}\\%$.\nSince $${pct}\\% ${agree ? ">" : "\\le"} ${thr}\\%$, I ${agree ? "agree" : "disagree"} with the claim.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 列式 $${cost}(1 + ${markup}\\%)(1 - ${disc}\\%)$（即 ${zhe} 乘 $${100 - disc}\\%$）`, en: `(a) Expression $${cost}(1 + ${markup}\\%)(1 - ${disc}\\%)$` },
        { code: "1A", pts: 1, zh: `(a) 正確售價 $\\$${sp}$`, en: `(a) Selling price $\\$${sp}$` },
        { code: "1M", pts: 1, zh: `(b) 計算盈利百分率 $${pct}\\%$`, en: `(b) Compute profit % $= ${pct}\\%$` },
        { code: "1A", pts: 1, zh: `(b) 正確結論（${agree ? "同意" : "不同意"}）並顯示理由`, en: `(b) Correct conclusion with reason` }
      ]
    };
  }

  function genPercentagesV1(rng, qnum) {
    // 3-person percentage comparison (2012 Q4 classic!)
    const r = rng.pick([10, 20, 25]);
    const mult = rng.pick([3, 4, 5, 6]);
    const cWage = mult * 100; // e.g. $400, $500, $600
    const bWage = Math.round(cWage * (1 - r / 100)); // Billy is r% lower than Christine
    const aWage = Math.round(bWage * (1 + r / 100)); // Ada is r% higher than Billy (always < cWage since 1 - r^2 < 1!)
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "percentages", marks: 4, status: "generated",
      question_zh: `佩玲的日薪較志偉高 $${r}\\%$，而志偉的日薪較潔儀低 $${r}\\%$。已知志偉的日薪為 $\\$${bWage}$。\n(a) 求佩玲的日薪。\n(b) 誰的日薪最高？試解釋你的答案。`,
      question_en: `Ada's daily wage is $${r}\\%$ higher than Billy's, while Billy's daily wage is $${r}\\%$ lower than Christine's. Given that Billy's daily wage is $\\$${bWage}$,\n(a) find Ada's daily wage;\n(b) who has the highest daily wage? Explain your answer.`,
      svg: "",
      solution_zh: `(a) 佩玲的日薪 $= ${bWage}(1 + ${r}\\%) = \\$${aWage}$\n(b) 潔儀的日薪 $= \\dfrac{${bWage}}{1 - ${r}\\%} = \\$${cWage}$\n由於 $\\$${cWage} > \\$${aWage} > \\$${bWage}$，因此潔儀的日薪最高。`,
      solution_en: `(a) Ada's wage $= ${bWage}(1 + ${r}\\%) = \\$${aWage}$\n(b) Christine's wage $= \\dfrac{${bWage}}{1 - ${r}\\%} = \\$${cWage} > \\$${aWage} > \\$${bWage}$. Thus Christine has the highest daily wage.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 列式 $${bWage}(1 + ${r}\\%)$`, en: `(a) Expression $${bWage}(1 + ${r}\\%)$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $\\$${aWage}$`, en: `(a) Correct answer $\\$${aWage}$` },
        { code: "1M", pts: 1, zh: `(b) 運用正確基數求潔儀日薪 $\\dfrac{${bWage}}{1 - ${r}\\%} = \\$${cWage}$`, en: `(b) Find Christine's wage $\\dfrac{${bWage}}{1 - ${r}\\%} = \\$${cWage}$` },
        { code: "1A", pts: 1, zh: `(b) 正確結論：潔儀最高（必須顯示比較）`, en: `(b) Conclude Christine is highest with reason` }
      ]
    };
  }

  function genPercentagesV2(rng, qnum) {
    // Reverse find Marked Price & Cost from Selling Price (2015/2019/2022 classic!)
    const disc = rng.pick([10, 20, 25]);
    const profit = rng.pick([20, 25, 50]);
    const sp = rng.pick([360, 540, 720, 900]); // divisible by 0.9, 0.8, 0.75, 1.2, 1.25, 1.5!
    const mp = Math.round(sp / (1 - disc / 100));
    const cost = Math.round(sp / (1 + profit / 100));
    const zhe = discountZh(disc);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "percentages", marks: 4, status: "generated",
      question_zh: `一部耳機以 ${zhe} 售出，售價為 $\\$${sp}$。\n(a) 求該耳機的標價。\n(b) 若售出該耳機獲利 $${profit}\\%$，求其成本。`,
      question_en: `A pair of headphones is sold at a discount of $${disc}\\%$ for $\\$${sp}$.\n(a) Find the marked price of the headphones.\n(b) If a profit of $${profit}\\%$ is made by selling the headphones, find its cost.`,
      svg: "",
      solution_zh: `(a) 標價 $= \\dfrac{${sp}}{${100 - disc}\\%} = \\$${mp}$\n(b) 成本 $= \\dfrac{${sp}}{1 + ${profit}\\%} = \\$${cost}$`,
      solution_en: `(a) Marked price $= \\dfrac{${sp}}{1 - ${disc}\\%} = \\$${mp}$\n(b) Cost $= \\dfrac{${sp}}{1 + ${profit}\\%} = \\$${cost}$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 列式 $\\dfrac{${sp}}{${100 - disc}\\%}$（或 $\\dfrac{${sp}}{1 - ${disc}\\%}$）`, en: `(a) Expression $\\dfrac{${sp}}{1 - ${disc}\\%}$` },
        { code: "1A", pts: 1, zh: `(a) 正確標價 $\\$${mp}$`, en: `(a) Marked price $\\$${mp}$` },
        { code: "1M", pts: 1, zh: `(b) 列式 $\\dfrac{${sp}}{1 + ${profit}\\%}$`, en: `(b) Expression $\\dfrac{${sp}}{1 + ${profit}\\%}$` },
        { code: "1A", pts: 1, zh: `(b) 正確成本 $\\$${cost}$`, en: `(b) Cost $\\$${cost}$` }
      ]
    };
  }

  // =========================================================================
  // 9. APPROXIMATION, ESTIMATION & ERRORS (近似、估算與誤差) — 3 Variants
  // =========================================================================
  function genApproxV0(rng, qnum) {
    const h = rng.int(2, 8), t = rng.int(1, 8), o = rng.pick([1, 2, 3, 4, 6, 7, 8, 9]);
    const d1 = rng.int(1, 8), d2 = rng.pick([1, 2, 3, 4, 6, 7, 8, 9]), d3 = rng.int(1, 9);
    const ip = h * 100 + t * 10 + o, numStr = `${ip}.${d1}${d2}${d3}`;
    const ansA = ip + 1, ansB = `${ip}.${d1}`, ansC = Math.round(ip / 10) * 10;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "approx", marks: 3, status: "generated",
      question_zh: `(a) 把 $${numStr}$ 上捨入至最接近的整數。\n(b) 把 $${numStr}$ 下捨入至一位小數。\n(c) 把 $${numStr}$ 捨入至二位有效數字。`,
      question_en: `(a) Round up $${numStr}$ to the nearest integer.\n(b) Round down $${numStr}$ to 1 decimal place.\n(c) Round off $${numStr}$ to 2 significant figures.`,
      svg: "",
      solution_zh: `(a) $${ansA}$　(b) $${ansB}$　(c) $${ansC}$`,
      solution_en: `(a) $${ansA}$　(b) $${ansB}$　(c) $${ansC}$`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) $${ansA}$`, en: `(a) $${ansA}$` },
        { code: "1A", pts: 1, zh: `(b) $${ansB}$`, en: `(b) $${ansB}$` },
        { code: "1A", pts: 1, zh: `(c) $${ansC}$`, en: `(c) $${ansC}$` }
      ]
    };
  }

  function genApproxV1(rng, qnum) {
    // Maximum absolute error + percentage error (3 marks)
    const measured = rng.pick([20, 25, 40, 50, 80, 100]);
    const unit = rng.pick([1, 2]);
    const mae = unit / 2;
    const pctErr = Math.round((mae / measured) * 10000) / 100;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "approx", marks: 3, status: "generated",
      question_zh: `量得一條木棒的長度為 $${measured}\\text{ cm}$，準確至最接近的 $${unit}\\text{ cm}$。\n(a) 求該量度值的最大絕對誤差。\n(b) 求該量度值的百分誤差。`,
      question_en: `The length of a wooden rod is measured as $${measured}\\text{ cm}$ correct to the nearest $${unit}\\text{ cm}$.\n(a) Find the maximum absolute error of the measurement.\n(b) Find the percentage error of the measurement.`,
      svg: "",
      solution_zh: `(a) 最大絕對誤差 $= \\dfrac{${unit}}{2} = ${mae}\\text{ cm}$\n(b) 百分誤差 $= \\dfrac{${mae}}{${measured}} \\times 100\\% = ${pctErr}\\%$`,
      solution_en: `(a) Maximum absolute error $= \\dfrac{${unit}}{2} = ${mae}\\text{ cm}$\n(b) Percentage error $= \\dfrac{${mae}}{${measured}} \\times 100\\% = ${pctErr}\\%$`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 正確最大絕對誤差 $${mae}\\text{ cm}$`, en: `(a) MAE $= ${mae}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 百分誤差列式 $\\dfrac{${mae}}{${measured}} \\times 100\\%$`, en: `(b) Percentage error formula` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${pctErr}\\%$`, en: `(b) Correct answer $${pctErr}\\%$` }
      ]
    };
  }

  function genApproxV2(rng, qnum) {
    // Upper-bound feasibility claim (classic 2013/2017 DSE!)
    const w = rng.pick([200, 250, 300, 400]); // grams, nearest 10 g -> MAE = 5 g -> upper bound < w + 5
    const n = rng.pick([20, 25, 30, 40]);
    const upperEach = w + 5;
    const maxTotalG = upperEach * n;
    const maxTotalKg = maxTotalG / 1000;
    const claimKg = rng.pick([maxTotalKg, Number((maxTotalKg - 0.1).toFixed(2))]);
    const possible = claimKg < maxTotalKg; // since total < maxTotalKg strictly!
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "approx", marks: 4, status: "generated",
      question_zh: `量得每包餅乾的重量為 $${w}\\text{ g}$，準確至最接近的 $10\\text{ g}$。\n(a) 求每包餅乾真實重量的上限。\n(b) 現有 $${n}$ 包相同的餅乾。該些餅乾的真實總重量有沒有可能超過 $${claimKg}\\text{ kg}$？試解釋你的答案。`,
      question_en: `The weight of a pack of biscuits is measured as $${w}\\text{ g}$ correct to the nearest $10\\text{ g}$.\n(a) Find the upper limit of the actual weight of a pack of biscuits.\n(b) Is it possible that the total actual weight of $${n}$ such packs exceeds $${claimKg}\\text{ kg}$? Explain your answer.`,
      svg: "",
      solution_zh: `(a) 上限 $= ${w} + \\dfrac{10}{2} = ${upperEach}\\text{ g}$\n(b) $${n}$ 包餅乾的總重量上限 $= ${upperEach} \\times ${n} = ${maxTotalG}\\text{ g} = ${maxTotalKg}\\text{ kg}$。\n由於真實總重量必嚴格小於 $${maxTotalKg}\\text{ kg}$，${possible ? `而 $${claimKg}\\text{ kg} < ${maxTotalKg}\\text{ kg}$，因此有可能超過 $${claimKg}\\text{ kg}$。` : `因此不可能超過 $${claimKg}\\text{ kg}$。`}`,
      solution_en: `(a) Upper limit $= ${w} + \\dfrac{10}{2} = ${upperEach}\\text{ g}$.\n(b) Upper limit of total weight $= ${upperEach} \\times ${n} = ${maxTotalG}\\text{ g} = ${maxTotalKg}\\text{ kg}$. Since actual total weight $< ${maxTotalKg}\\text{ kg}$, it is ${possible ? "possible" : "impossible"} to exceed $${claimKg}\\text{ kg}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 計算最大絕對誤差 $5\\text{ g}$`, en: `(a) Compute MAE $= 5\\text{ g}$` },
        { code: "1A", pts: 1, zh: `(a) 上限 $${upperEach}\\text{ g}$`, en: `(a) Upper limit $${upperEach}\\text{ g}$` },
        { code: "1M", pts: 1, zh: `(b) 計算總重量上限 $${maxTotalKg}\\text{ kg}$`, en: `(b) Total upper limit $${maxTotalKg}\\text{ kg}$` },
        { code: "1A", pts: 1, zh: `(b) 正確判斷（${possible ? "有可能" : "不可能"}）並解釋理由`, en: `(b) Correct conclusion (${possible ? "possible" : "impossible"}) with reason` }
      ]
    };
  }

  // =========================================================================
  // 10. MORE ABOUT POLYNOMIALS (續多項式) — 3 Variants
  // =========================================================================
  function genPolynomialsV0(rng, qnum) {
    const r = rng.pick([1, 2, 3]), p = rng.pick([1, 2]);
    const u = rng.pick(p === 1 ? [-3, -2, 1, 2, 3] : [-3, -1, 1, 3]);
    const v = rng.pick([1, 2, 3, 4]);
    const B = p * v + u, C = u * v, c2 = B - p * r, c1 = C - B * r, kVal = -C * r;
    const pS = p === 1 ? "" : p;
    const poly = `${pS}x^3 ${signedTerm(c2, "x^2", false)} ${signedTerm(c1, "x", false)} + k`;
    const quad = `${pS}x^2 ${signedTerm(B, "x", false)} ${signedTerm(C, "", false)}`;
    const full = `(x - ${r})(${pS}x ${signedTerm(u, "", false)})(x + ${v})`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "polynomials", marks: 5, status: "generated",
      question_zh: `設 $f(x) = ${poly}$，其中 $k$ 為常數。已知 $x - ${r}$ 為 $f(x)$ 的因式。\n(a) 求 $k$ 的值。\n(b) 因式分解 $f(x)$。`,
      question_en: `Let $f(x) = ${poly}$, where $k$ is a constant. Given that $x - ${r}$ is a factor of $f(x)$,\n(a) find $k$;\n(b) factorize $f(x)$.`,
      svg: "",
      solution_zh: `(a) 由因式定理 $f(${r}) = 0 \\implies k = ${kVal}$。\n(b) $f(x) = (x - ${r})(${quad}) = ${full}$。`,
      solution_en: `(a) By Factor Theorem, $f(${r}) = 0 \\implies k = ${kVal}$.\n(b) $f(x) = (x - ${r})(${quad}) = ${full}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 運用 $f(${r}) = 0$`, en: `(a) Use $f(${r}) = 0$` },
        { code: "1A", pts: 1, zh: `(a) $k = ${kVal}$`, en: `(a) $k = ${kVal}$` },
        { code: "1M", pts: 1, zh: `(b) 除法／比較係數得 $(x-${r})(${quad})$`, en: `(b) Get $(x-${r})(${quad})$` },
        { code: "1M", pts: 1, zh: `(b) 分解二次因式`, en: `(b) Factorize quadratic` },
        { code: "1A", pts: 1, zh: `(b) 完整答案 $${full}$`, en: `(b) Complete answer $${full}$` }
      ]
    };
  }

  function genPolynomialsV1(rng, qnum) {
    // Remainder Theorem (4 marks)
    const a = rng.int(1, 3), b = rng.int(1, 3), p = rng.int(2, 4), kVal = rng.int(-5, 6);
    const c = rng.int(1, 8);
    // f(x) = p*x^3 + k*x^2 - c -> f(a) = R1
    const R1 = p * a * a * a + kVal * a * a - c;
    const R2 = p * (-b) * (-b) * (-b) + kVal * b * b - c;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "polynomials", marks: 4, status: "generated",
      question_zh: `設 $f(x) = ${p}x^3 + kx^2 - ${c}$，其中 $k$ 為常數。已知當 $f(x)$ 除以 $x - ${a}$ 時，餘數為 $${R1}$。\n(a) 求 $k$ 的值。\n(b) 求當 $f(x)$ 除以 $x + ${b}$ 時的餘數。`,
      question_en: `Let $f(x) = ${p}x^3 + kx^2 - ${c}$, where $k$ is a constant. When $f(x)$ is divided by $x - ${a}$, the remainder is $${R1}$.\n(a) Find the value of $k$.\n(b) Find the remainder when $f(x)$ is divided by $x + ${b}$.`,
      svg: "",
      solution_zh: `(a) 由餘式定理，$f(${a}) = ${R1}$：\n$$${p}(${a})^3 + k(${a})^2 - ${c} = ${R1} \\implies ${a * a}k = ${kVal * a * a} \\implies k = ${kVal}$$\n(b) 所求餘數 $= f(-${b}) = ${p}(-${b})^3 + (${kVal})(-${b})^2 - ${c} = ${R2}$。`,
      solution_en: `(a) By Remainder Theorem, $f(${a}) = ${R1} \\implies k = ${kVal}$.\n(b) Required remainder $= f(-${b}) = ${R2}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 運用餘式定理 $f(${a}) = ${R1}$`, en: `(a) Apply $f(${a}) = ${R1}$` },
        { code: "1A", pts: 1, zh: `(a) $k = ${kVal}$`, en: `(a) $k = ${kVal}$` },
        { code: "1M", pts: 1, zh: `(b) 代入 $f(-${b})$`, en: `(b) Evaluate $f(-${b})$` },
        { code: "1A", pts: 1, zh: `(b) 正確餘數 $${R2}$`, en: `(b) Remainder $${R2}$` }
      ]
    };
  }

  function genPolynomialsV2(rng, qnum) {
    // Polynomial identity comparing coefficients (classic 2014 DSE!)
    const p = rng.int(2, 4), m = rng.int(2, 5), n = rng.int(-6, 6);
    const a = rng.int(1, 5);
    // (x + a)(p*x + m) + n = p*x^2 + (m + p*a)x + (a*m + n)
    const B = m + p * a, C = a * m + n;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "polynomials", marks: 4, status: "generated",
      question_zh: `已知 $(x + ${a})(${p}x + m) + n \\equiv ${p}x^2 ${signedTerm(B, "x", false)} ${signedTerm(C, "", false)}$，其中 $m$ 及 $n$ 均為常數。求 $m$ 及 $n$ 的值。`,
      question_en: `It is given that $(x + ${a})(${p}x + m) + n \\equiv ${p}x^2 ${signedTerm(B, "x", false)} ${signedTerm(C, "", false)}$, where $m$ and $n$ are constants. Find the values of $m$ and $n$.`,
      svg: "",
      solution_zh: `左方 $= ${p}x^2 + (m + ${p * a})x + (${a}m + n)$。\n比較同次項係數：\n$m + ${p * a} = ${B} \\implies m = ${m}$。\n$${a}(${m}) + n = ${C} \\implies n = ${n}$。`,
      solution_en: `LHS $= ${p}x^2 + (m + ${p * a})x + (${a}m + n)$.\nComparing coefficients: $m + ${p * a} = ${B} \\implies m = ${m}$, and $${a}(${m}) + n = ${C} \\implies n = ${n}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `正確展開左方為 $${p}x^2 + (m + ${p * a})x + (${a}m + n)$`, en: `Expand LHS properly` },
        { code: "1M", pts: 1, zh: `比較 $x$ 項與常數項係數`, en: `Compare like-power coefficients` },
        { code: "1A", pts: 1, zh: `正確得出 $m = ${m}$`, en: `Obtain $m = ${m}$` },
        { code: "1A", pts: 1, zh: `正確得出 $n = ${n}$`, en: `Obtain $n = ${n}$` }
      ]
    };
  }

  // =========================================================================
  // 11. RATES AND RATIOS (率及比) — 3 Variants (all 4 marks)
  // =========================================================================
  function genRatesV0(rng, qnum) {
    const p = rng.pick([2, 3, 4, 5]);
    const q = rng.pick([3, 4, 5, 7].filter((x) => x !== p && gcd(p, x) === 1));
    const m = rng.pick([2, 3, 4, 5]);
    const n = rng.pick([3, 5, 6, 7].filter((x) => x !== m && gcd(m, x) === 1));
    const lcmB = (q * m) / gcd(q, m);
    let A = p * (lcmB / q), B = lcmB, C = n * (lcmB / m);
    const gAll = gcd(gcd(A, B), C); A /= gAll; B /= gAll; C /= gAll;
    const mult = rng.pick([4, 5, 6, 8, 10]), totalSum = (A + B + C) * mult, shareC = C * mult;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "rates", marks: 4, status: "generated",
      question_zh: `已知 $a : b = ${p} : ${q}$ 及 $b : c = ${m} : ${n}$。\n(a) 求 $a : b : c$。\n(b) 現把 $\\$${totalSum}$ 按 $a : b : c$ 分給甲、乙、丙三人，求丙分得的金額。`,
      question_en: `Given $a : b = ${p} : ${q}$ and $b : c = ${m} : ${n}$,\n(a) find $a : b : c$;\n(b) $\\$${totalSum}$ is shared among A, B and C in the ratio $a : b : c$. Find C's share.`,
      svg: "",
      solution_zh: `(a) 統一 $b$ 為 $\\text{LCM}(${q}, ${m}) = ${lcmB}$：\n$a : b = ${p * (lcmB / q)} : ${lcmB}$ 及 $b : c = ${lcmB} : ${n * (lcmB / m)}$，故 $a : b : c = ${A} : ${B} : ${C}$。\n(b) 丙分得 $= ${totalSum} \\times \\dfrac{${C}}{${A} + ${B} + ${C}} = ${totalSum} \\times \\dfrac{${C}}{${A + B + C}} = \\$${shareC}$`,
      solution_en: `(a) Matching $b = \\text{LCM}(${q}, ${m}) = ${lcmB}$: $a : b = ${p * (lcmB / q)} : ${lcmB}$ and $b : c = ${lcmB} : ${n * (lcmB / m)}$, so $a : b : c = ${A} : ${B} : ${C}$.\n(b) C's share $= ${totalSum} \\times \\dfrac{${C}}{${A} + ${B} + ${C}} = ${totalSum} \\times \\dfrac{${C}}{${A + B + C}} = \\$${shareC}$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 統一共通項 $b$`, en: `(a) Match common term $b$` },
        { code: "1A", pts: 1, zh: `(a) $${A} : ${B} : ${C}$`, en: `(a) $${A} : ${B} : ${C}$` },
        { code: "1M", pts: 1, zh: `(b) 按比例分配列式`, en: `(b) Proportional sharing formula` },
        { code: "1A", pts: 1, zh: `(b) $\\$${shareC}$`, en: `(b) $\\$${shareC}$` }
      ]
    };
  }

  function genRatesV1(rng, qnum) {
    // Average speed two-stage journey (tests Total Distance / Total Time + minutes->hours!)
    const v1 = rng.pick([40, 50, 60, 72]), t1Min = rng.pick([30, 45, 60]);
    const d1 = (v1 * t1Min) / 60;
    const v2 = rng.pick([60, 80, 90, 100].filter((v) => v !== v1));
    const t2Min = rng.pick([30, 60, 90]);
    const d2 = (v2 * t2Min) / 60;
    const totD = d1 + d2, totMin = t1Min + t2Min;
    const avgSpeed = fracLatex(totD * 60, totMin);
    const avgDec = (totD * 60 / totMin).toFixed(1);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "rates", marks: 4, status: "generated",
      question_zh: `一輛汽車先以 $${v1}\\text{ km/h}$ 的速率行駛 $${t1Min}$ 分鐘，然後再以 $${v2}\\text{ km/h}$ 的速率行駛 $${t2Min}$ 分鐘。\n(a) 求該汽車行駛的總距離。\n(b) 求該汽車全程的平均速率（以 $\\text{km/h}$ 表示）。`,
      question_en: `A car travels at $${v1}\\text{ km/h}$ for $${t1Min}$ minutes and then at $${v2}\\text{ km/h}$ for $${t2Min}$ minutes.\n(a) Find the total distance travelled.\n(b) Find the average speed of the car for the whole journey in $\\text{km/h}$.`,
      svg: "",
      solution_zh: `(a) 總距離 $= ${v1} \\times \\dfrac{${t1Min}}{60} + ${v2} \\times \\dfrac{${t2Min}}{60} = ${d1} + ${d2} = ${totD}\\text{ km}$\n(b) 總時間 $= \\dfrac{${totMin}}{60}\\text{ h}$。\n平均速率 $= \\dfrac{${totD}}{${totMin}/60} = ${avgSpeed}\\text{ km/h} \\;(\\approx ${avgDec}\\text{ km/h})$`,
      solution_en: `(a) Total distance $= ${v1} \\times \\dfrac{${t1Min}}{60} + ${v2} \\times \\dfrac{${t2Min}}{60} = ${d1} + ${d2} = ${totD}\\text{ km}$.\n(b) Total time $= \\dfrac{${totMin}}{60}\\text{ h}$. Average speed $= \\dfrac{${totD}}{${totMin}/60} = ${avgSpeed}\\text{ km/h} \\;(\\approx ${avgDec}\\text{ km/h})$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 分鐘換算小時並計算兩段距離之和`, en: `(a) Convert minutes to hours and sum distances` },
        { code: "1A", pts: 1, zh: `(a) 總距離 $${totD}\\text{ km}$`, en: `(a) Total distance $${totD}\\text{ km}$` },
        { code: "1M", pts: 1, zh: `(b) 運用平均速率 $=$ 總距離 $\\div$ 總時間`, en: `(b) Average speed = Total distance / Total time` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${avgSpeed}\\text{ km/h}$`, en: `(b) Correct speed $${avgSpeed}\\text{ km/h}$` }
      ]
    };
  }

  function genRatesV2(rng, qnum) {
    // Mixture cost & ratio problem (classic 2023/2024 DSE!)
    const wA = rng.int(2, 5), wB = rng.int(3, 6);
    const pA = rng.pick([40, 50, 60, 80]), pB = rng.pick([20, 30, 45, 70].filter((x) => x !== pA));
    const totW = wA + wB, totCost = wA * pA + wB * pB;
    const unitCost = fracLatex(totCost, totW);
    const unitDec = (totCost / totW).toFixed(2);
    const sellPrice = Math.ceil(totCost / totW) + rng.pick([8, 12, 15]);
    const totalProfit = sellPrice * totW - totCost;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "rates", marks: 4, status: "generated",
      question_zh: `把 $${wA}\\text{ kg}$ 成本為 $\\$${pA}/\\text{kg}$ 的甲茶葉與 $${wB}\\text{ kg}$ 成本為 $\\$${pB}/\\text{kg}$ 的乙茶葉混合製成混合茶。\n(a) 求每 $\\text{kg}$ 混合茶的成本。\n(b) 若把全部混合茶以每 $\\text{kg}$ $\\$${sellPrice}$ 售出，求總盈利。`,
      question_en: `$${wA}\\text{ kg}$ of Tea A costing $\\$${pA}/\\text{kg}$ is mixed with $${wB}\\text{ kg}$ of Tea B costing $\\$${pB}/\\text{kg}$.\n(a) Find the cost of the mixture per $\\text{kg}$.\n(b) If all the mixture is sold at $\\$${sellPrice}/\\text{kg}$, find the total profit.`,
      svg: "",
      solution_zh: `(a) 總成本 $= ${wA}(${pA}) + ${wB}(${pB}) = \\$${totCost}$。\n每 $\\text{kg}$ 成本 $= \\dfrac{${totCost}}{${totW}} = \\$${unitCost} \\;(\\approx \\$${unitDec})/\\text{kg}$。\n(b) 總盈利 $= ${sellPrice}(${totW}) - ${totCost} = \\$${totalProfit}$。`,
      solution_en: `(a) Total cost $= ${wA}(${pA}) + ${wB}(${pB}) = \\$${totCost}$. Cost per kg $= \\dfrac{${totCost}}{${totW}} = \\$${unitCost} \\;(\\approx \\$${unitDec})/\\text{kg}$.\n(b) Total profit $= ${sellPrice}(${totW}) - ${totCost} = \\$${totalProfit}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 計算混合總成本 $\\$${totCost}$ 並除以總重量 $${totW}\\text{ kg}$`, en: `(a) Compute total cost $\\$${totCost}$ and divide by $${totW}\\text{ kg}$` },
        { code: "1A", pts: 1, zh: `(a) 每公斤成本 $\\$${unitCost}$`, en: `(a) Unit cost $\\$${unitCost}$` },
        { code: "1M", pts: 1, zh: `(b) 總售價減總成本 $${sellPrice}(${totW}) - ${totCost}$`, en: `(b) Total revenue minus total cost` },
        { code: "1A", pts: 1, zh: `(b) 總盈利 $\\$${totalProfit}$`, en: `(b) Total profit $\\$${totalProfit}$` }
      ]
    };
  }

  // =========================================================================
  // 12. VARIATIONS (變分) — 3 Variants
  // =========================================================================
  function genVariationsV0(rng, qnum) {
    const k1 = rng.pick([40, 50, 60, 80, 100]), k2 = rng.pick([4, 5, 6, 8, 10]);
    const n1 = rng.int(4, 8), n2 = n1 + rng.pick([4, 5, 6]), n3 = n2 + rng.pick([3, 5, 7]), n4 = n3 + rng.pick([4, 6]);
    const c1 = k1 + k2 * n1, c2 = k1 + k2 * n2, c3 = k1 + k2 * n3, c4 = k1 + k2 * n4;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "variations", marks: 5, status: "generated",
      question_zh: `製作 $n$ 件紀念品的成本為 $\\$C$。已知 $C$ 為兩部分之和，一部分為常數，另一部分隨 $n$ 正變。當 $n = ${n1}$ 時，$C = ${c1}$；當 $n = ${n2}$ 時，$C = ${c2}$。\n(a) 求製作 $${n3}$ 件紀念品的成本。\n(b) 若成本為 $\\$${c4}$，求紀念品數目。`,
      question_en: `The cost of making $n$ souvenirs is $\\$C$, which is partly constant and partly varies directly as $n$. When $n = ${n1}$, $C = ${c1}$; when $n = ${n2}$, $C = ${c2}$.\n(a) Find $C$ when $n = ${n3}$.\n(b) Find $n$ when $C = ${c4}$.`,
      svg: "",
      solution_zh: `(a) 設 $C = k_1 + k_2 n$（其中 $k_1, k_2$ 為非零常數）。\n$$\\begin{cases} k_1 + ${n1}k_2 = ${c1} \\\\ k_1 + ${n2}k_2 = ${c2} \\end{cases} \\implies k_1 = ${k1},\\; k_2 = ${k2}$$\n當 $n = ${n3}$ 時，$C = ${k1} + ${k2}(${n3}) = \\$${c3}$。\n(b) $${k1} + ${k2}n = ${c4} \\implies ${k2}n = ${c4 - k1} \\implies n = ${n4}$。`,
      solution_en: `(a) Let $C = k_1 + k_2 n$ ($k_1, k_2 \\neq 0$).\n$$\\begin{cases} k_1 + ${n1}k_2 = ${c1} \\\\ k_1 + ${n2}k_2 = ${c2} \\end{cases} \\implies k_1 = ${k1},\\; k_2 = ${k2}$$\nWhen $n = ${n3}$, $C = ${k1} + ${k2}(${n3}) = \\$${c3}$.\n(b) $${k1} + ${k2}n = ${c4} \\implies ${k2}n = ${c4 - k1} \\implies n = ${n4}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 設 $C = k_1 + k_2 n$（非零常數）`, en: `(a) $C = k_1 + k_2 n$ (non-zero constants)` },
        { code: "1M", pts: 1, zh: `(a) 代入已知值列聯立方程並消去 $k_1$ 或 $k_2$（解得 $k_1 = ${k1}, k_2 = ${k2}$）`, en: `(a) Substitute given values and eliminate $k_1$ or $k_2$ ($k_1 = ${k1}, k_2 = ${k2}$)` },
        { code: "1A", pts: 1, zh: `(a) $\\$${c3}$`, en: `(a) $\\$${c3}$` },
        { code: "1M", pts: 1, zh: `(b) 列式 $${k1} + ${k2}n = ${c4}$`, en: `(b) Formulate $${k1} + ${k2}n = ${c4}$` },
        { code: "1A", pts: 1, zh: `(b) $n = ${n4}$`, en: `(b) $n = ${n4}$` }
      ]
    };
  }

  function genVariationsV1(rng, qnum) {
    // Partial variation: f(x) = k1*x + k2*x^2 (classic 2016/2017 DSE!)
    const k1 = rng.pick([2, 3, 4, 5]), k2 = rng.pick([1, 2, 3]);
    const x1 = 2, x2 = 5, x3 = rng.pick([4, 6, 7]);
    const y1 = k1 * x1 + k2 * x1 * x1;
    const y2 = k1 * x2 + k2 * x2 * x2;
    const y3 = k1 * x3 + k2 * x3 * x3;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "variations", marks: 5, status: "generated",
      question_zh: `已知 $f(x)$ 為兩部分之和，一部分隨 $x$ 正變，而另一部分隨 $x^2$ 正變。假定 $f(${x1}) = ${y1}$ 及 $f(${x2}) = ${y2}$。\n(a) 求 $f(${x3})$。\n(b) 解方程 $f(x) = 0$。`,
      question_en: `It is given that $f(x)$ is the sum of two parts, one part varies as $x$ and the other part varies as $x^2$. Suppose $f(${x1}) = ${y1}$ and $f(${x2}) = ${y2}$.\n(a) Find $f(${x3})$.\n(b) Solve the equation $f(x) = 0$.`,
      svg: "",
      solution_zh: `(a) 設 $f(x) = k_1 x + k_2 x^2$（$k_1, k_2 \\neq 0$）。\n$$\\begin{cases} ${x1}k_1 + ${x1 * x1}k_2 = ${y1} \\\\ ${x2}k_1 + ${x2 * x2}k_2 = ${y2} \\end{cases} \\implies k_1 = ${k1},\\; k_2 = ${k2}$$\n$f(${x3}) = ${k1}(${x3}) + ${k2}(${x3})^2 = ${y3}$。\n(b) $${k1}x + ${k2}x^2 = 0 \\implies x(${k1} + ${k2}x) = 0 \\implies x = 0$ 或 $x = ${fracLatex(-k1, k2)}$。`,
      solution_en: `(a) Let $f(x) = k_1 x + k_2 x^2$. Solving gives $k_1 = ${k1}, k_2 = ${k2}$, so $f(${x3}) = ${y3}$.\n(b) $x(${k1} + ${k2}x) = 0 \\implies x = 0$ or $x = ${fracLatex(-k1, k2)}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 設 $f(x) = k_1 x + k_2 x^2$`, en: `(a) Set $f(x) = k_1 x + k_2 x^2$` },
        { code: "1M", pts: 1, zh: `(a) 代入已知值列聯立方程並消去 $k_1$ 或 $k_2$（解得 $k_1 = ${k1}, k_2 = ${k2}$）`, en: `(a) Substitute given values and eliminate $k_1$ or $k_2$ ($k_1 = ${k1}, k_2 = ${k2}$)` },
        { code: "1A", pts: 1, zh: `(a) $f(${x3}) = ${y3}$`, en: `(a) $f(${x3}) = ${y3}$` },
        { code: "1M", pts: 1, zh: `(b) 抽公因式 $x(${k1} + ${k2}x) = 0$`, en: `(b) Factorize $x(${k1} + ${k2}x) = 0$` },
        { code: "1A", pts: 1, zh: `(b) $x = 0$ 或 $x = ${fracLatex(-k1, k2)}$`, en: `(b) $x = 0$ or $x = ${fracLatex(-k1, k2)}$` }
      ]
    };
  }

  function genVariationsV2(rng, qnum) {
    // Joint variation (direct & inverse) + percentage change!
    const k = rng.pick([12, 18, 24, 30, 36]);
    const x1 = rng.pick([2, 3, 4]), y1 = rng.pick([2, 3]);
    const z1 = (k * x1) / y1;
    const x2 = rng.pick([5, 6, 8]), y2 = rng.pick([2, 3, 4].filter((v) => (k * x2) % v === 0));
    const z2 = (k * x2) / y2;
    const incX = rng.pick([20, 40, 50]), decY = rng.pick([20, 25]);
    const newFactor = (1 + incX / 100) / (1 - decY / 100);
    const pctChange = Math.round((newFactor - 1) * 1000) / 10;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "variations", marks: 4, status: "generated",
      question_zh: `已知 $z$ 隨 $x$ 正變且隨 $y$ 反變。當 $x = ${x1}$ 及 $y = ${y1}$ 時，$z = ${z1}$。\n(a) 求當 $x = ${x2}$ 及 $y = ${y2}$ 時 $z$ 的值。\n(b) 若 $x$ 增加 $${incX}\\%$ 且 $y$ 減少 $${decY}\\%$，求 $z$ 的百分變化。`,
      question_en: `It is given that $z$ varies directly as $x$ and inversely as $y$. When $x = ${x1}$ and $y = ${y1}$, $z = ${z1}$.\n(a) Find $z$ when $x = ${x2}$ and $y = ${y2}$.\n(b) If $x$ increases by $${incX}\\%$ and $y$ decreases by $${decY}\\%$, find the percentage change in $z$.`,
      svg: "",
      solution_zh: `(a) 設 $z = \\dfrac{kx}{y}$（$k \\neq 0$）。代入得 $k = ${k}$，故當 $x = ${x2}, y = ${y2}$ 時，$z = \\dfrac{${k}(${x2})}{${y2}} = ${z2}$。\n(b) $z_{\\text{新}} = \\dfrac{k(1+${incX}\\%)x}{(1-${decY}\\%)y} = ${newFactor}z$，百分變化 $= +${pctChange}\\%$（增加 $${pctChange}\\%$）。`,
      solution_en: `(a) Let $z = \\dfrac{kx}{y}$ ($k \\neq 0$). Substituting gives $k = ${k}$, so when $x = ${x2}, y = ${y2}$, $z = \\dfrac{${k}(${x2})}{${y2}} = ${z2}$.\n(b) $z_{\\text{new}} = \\dfrac{k(1+${incX}\\%)x}{(1-${decY}\\%)y} = ${newFactor}z$, so percentage change $= +${pctChange}\\%$ (increase of $${pctChange}\\%$).`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 設 $z = \\frac{kx}{y}$ 並求得 $k = ${k}$`, en: `(a) Set $z = \\frac{kx}{y}$ and find $k = ${k}$` },
        { code: "1A", pts: 1, zh: `(a) $z = ${z2}$`, en: `(a) $z = ${z2}$` },
        { code: "1M", pts: 1, zh: `(b) 計算倍率 $\\dfrac{1 + ${incX}\\%}{1 - ${decY}\\%} = ${newFactor}$`, en: `(b) Ratio $\\dfrac{1 + ${incX}\\%}{1 - ${decY}\\%} = ${newFactor}$` },
        { code: "1A", pts: 1, zh: `(b) 增加 $${pctChange}\\%$（或 $+${pctChange}\\%$）`, en: `(b) $+${pctChange}\\%$ (increase of $${pctChange}\\%$)` }
      ]
    };
  }

  // =========================================================================
  // 13. MENSURATION (求積法) — 3 Variants (ALL 5 marks + dynamic SVG!)
  // =========================================================================
  function genMensurationV0(rng, qnum) {
    const r = rng.pick([6, 9, 10, 12, 15, 18]), theta = rng.pick([72, 108, 120, 144, 150, 216]);
    const rSq = r * r, ratioFrac = fracLatex(theta, 360);
    const areaC = fracLatex(r * r * theta, 360), arcC = fracLatex(2 * r * theta, 360), twoR = 2 * r;
    const rad = (theta * Math.PI) / 180, cx = 130, cy = 115, R = 75;
    const x2 = (cx + R * Math.cos(-rad)).toFixed(1), y2 = (cy + R * Math.sin(-rad)).toFixed(1);
    const svg = `<svg viewBox='0 0 260 215' class='q-svg'><path d='M ${cx} ${cy} L ${cx + R} ${cy} A ${R} ${R} 0 ${theta > 180 ? 1 : 0} 0 ${x2} ${y2} Z' fill='#e0f2fe' stroke='#1e293b' stroke-width='2'/><text x='${cx - 16}' y='${cy + 6}' font-size='14' font-style='italic' fill='#0f172a'>O</text><text x='${cx + R + 8}' y='${cy + 5}' font-size='14' font-style='italic' fill='#0f172a'>A</text><text x='${Number(x2) - 6}' y='${Number(y2) - 8}' font-size='14' font-style='italic' fill='#0f172a'>B</text><text x='${cx + 22}' y='${cy + 20}' font-size='13' fill='#0369a1'>${r} cm</text><text x='${cx + 12}' y='${cy - 12}' font-size='13' font-weight='700' fill='#0f172a'>${theta}°</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "mensuration", marks: 5, status: "generated",
      question_zh: `圖中，扇形 $OAB$ 的半徑為 $${r}\\text{ cm}$，而 $\\angle AOB = ${theta}^\\circ$。\n(a) 求扇形 $OAB$ 的面積，答案以 $\\pi$ 表示。\n(b) 求扇形 $OAB$ 的周界，答案以 $\\pi$ 表示。`,
      question_en: `In the figure, the radius of sector $OAB$ is $${r}\\text{ cm}$ and $\\angle AOB = ${theta}^\\circ$.\n(a) Find the area of sector $OAB$ in terms of $\\pi$.\n(b) Find the perimeter of sector $OAB$ in terms of $\\pi$.`,
      svg,
      solution_zh: `(a) 扇形 $OAB$ 的面積：\n$$\\begin{aligned}\\text{面積} &= \\pi r^2 \\times \\dfrac{\\theta}{360^\\circ} \\\\ &= \\pi(${r})^2 \\times \\dfrac{${theta}^\\circ}{360^\\circ} \\\\ &= ${rSq}\\pi \\times ${ratioFrac} \\\\ &= ${areaC}\\pi\\text{ cm}^2\\end{aligned}$$\n\n(b) 弧 $AB$ 的長度：\n$$\\begin{aligned}\\text{弧長} &= 2\\pi r \\times \\dfrac{\\theta}{360^\\circ} \\\\ &= 2\\pi(${r}) \\times \\dfrac{${theta}^\\circ}{360^\\circ} \\\\ &= ${twoR}\\pi \\times ${ratioFrac} \\\\ &= ${arcC}\\pi\\text{ cm}\\end{aligned}$$\n扇形 $OAB$ 的周界：\n$$\\begin{aligned}\\text{周界} &= \\text{弧長} + 2r \\\\ &= ${arcC}\\pi + 2(${r}) \\\\ &= (${arcC}\\pi + ${twoR})\\text{ cm}\\end{aligned}$$`,
      solution_en: `(a) Area of sector $OAB$:\n$$\\begin{aligned}\\text{Area} &= \\pi r^2 \\times \\dfrac{\\theta}{360^\\circ} \\\\ &= \\pi(${r})^2 \\times \\dfrac{${theta}^\\circ}{360^\\circ} \\\\ &= ${rSq}\\pi \\times ${ratioFrac} \\\\ &= ${areaC}\\pi\\text{ cm}^2\\end{aligned}$$\n\n(b) Arc length of $AB$:\n$$\\begin{aligned}\\text{Arc length} &= 2\\pi r \\times \\dfrac{\\theta}{360^\\circ} \\\\ &= 2\\pi(${r}) \\times \\dfrac{${theta}^\\circ}{360^\\circ} \\\\ &= ${twoR}\\pi \\times ${ratioFrac} \\\\ &= ${arcC}\\pi\\text{ cm}\\end{aligned}$$\nPerimeter of sector $OAB$:\n$$\\begin{aligned}\\text{Perimeter} &= \\text{Arc length} + 2r \\\\ &= ${arcC}\\pi + 2(${r}) \\\\ &= (${arcC}\\pi + ${twoR})\\text{ cm}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 扇形面積公式 $\\pi(${r})^2 \\times \\dfrac{${theta}}{360}$`, en: `(a) Sector area formula $\\pi(${r})^2 \\times \\dfrac{${theta}}{360}$` },
        { code: "1A", pts: 1, zh: `(a) 正確面積 $${areaC}\\pi\\text{ cm}^2$`, en: `(a) Correct area $${areaC}\\pi\\text{ cm}^2$` },
        { code: "1M", pts: 1, zh: `(b) 弧長公式 $2\\pi(${r}) \\times \\dfrac{${theta}}{360} = ${arcC}\\pi\\text{ cm}$`, en: `(b) Arc length formula $2\\pi(${r}) \\times \\dfrac{${theta}}{360} = ${arcC}\\pi\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 加上兩條半徑 $+ 2(${r}) = + ${twoR}$`, en: `(b) Add two radii $+ 2(${r}) = + ${twoR}$` },
        { code: "1A", pts: 1, zh: `(b) 正確周界 $(${arcC}\\pi + ${twoR})\\text{ cm}$`, en: `(b) Correct perimeter $(${arcC}\\pi + ${twoR})\\text{ cm}$` }
      ]
    };
  }

  function genMensurationV1(rng, qnum) {
    // Solid right circular cone with exact Pythagorean (r, h, l) -> volume & TSA (SVG cone!)
    const triple = rng.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]]);
    const r = triple[0], h = triple[1], l = triple[2];
    const volC = fracLatex(r * r * h, 3);
    const csa = r * l, baseA = r * r, tsa = csa + baseA;
    const svg = `<svg viewBox='0 0 240 215' class='q-svg'><polygon points='120,24 52,166 188,166' fill='#eff6ff' stroke='#1e293b' stroke-width='1.8'/><ellipse cx='120' cy='166' rx='68' ry='18' fill='#dbeafe' stroke='#1e293b' stroke-width='1.8'/><line x1='120' y1='24' x2='120' y2='166' stroke='#0369a1' stroke-width='1.4' stroke-dasharray='4,4'/><line x1='120' y1='166' x2='188' y2='166' stroke='#0369a1' stroke-width='1.5'/><rect x='120' y='156' width='10' height='10' fill='none' stroke='#0369a1' stroke-width='1.2'/><text x='100' y='105' font-size='13' fill='#0369a1' font-weight='700'>${h} cm</text><text x='154' y='160' text-anchor='middle' font-size='13' fill='#0f172a' font-weight='700'>${r} cm</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "mensuration", marks: 5, status: "generated",
      question_zh: `圖中，一個實心直立圓錐體的底半徑為 $${r}\\text{ cm}$，高為 $${h}\\text{ cm}$。\n(a) 求該圓錐體的體積，答案以 $\\pi$ 表示。\n(b) 求該圓錐體的總表面面積，答案以 $\\pi$ 表示。`,
      question_en: `In the figure, the base radius and height of a solid right circular cone are $${r}\\text{ cm}$ and $${h}\\text{ cm}$ respectively.\n(a) Find the volume of the cone in terms of $\\pi$.\n(b) Find the total surface area of the cone in terms of $\\pi$.`,
      svg,
      solution_zh: `(a) 圓錐體的體積：\n$$\\begin{aligned}V &= \\dfrac{1}{3}\\pi r^2 h \\\\ &= \\dfrac{1}{3}\\pi(${r})^2(${h}) \\\\ &= ${volC}\\pi\\text{ cm}^3\\end{aligned}$$\n\n(b) 由畢氏定理，斜高：\n$$l = \\sqrt{${r}^2 + ${h}^2} = \\sqrt{${r * r + h * h}} = ${l}\\text{ cm}$$\n總表面面積：\n$$\\begin{aligned}\\text{總表面面積} &= \\pi r l + \\pi r^2 \\\\ &= \\pi(${r})(${l}) + \\pi(${r})^2 \\\\ &= ${csa}\\pi + ${baseA}\\pi \\\\ &= ${tsa}\\pi\\text{ cm}^2\\end{aligned}$$`,
      solution_en: `(a) Volume of the cone:\n$$\\begin{aligned}V &= \\dfrac{1}{3}\\pi r^2 h \\\\ &= \\dfrac{1}{3}\\pi(${r})^2(${h}) \\\\ &= ${volC}\\pi\\text{ cm}^3\\end{aligned}$$\n\n(b) By Pythagoras' theorem, slant height:\n$$l = \\sqrt{${r}^2 + ${h}^2} = \\sqrt{${r * r + h * h}} = ${l}\\text{ cm}$$\nTotal surface area:\n$$\\begin{aligned}\\text{TSA} &= \\pi r l + \\pi r^2 \\\\ &= \\pi(${r})(${l}) + \\pi(${r})^2 \\\\ &= ${csa}\\pi + ${baseA}\\pi \\\\ &= ${tsa}\\pi\\text{ cm}^2\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 圓錐體積公式 $\\frac{1}{3}\\pi r^2 h$`, en: `(a) Cone volume formula $\\frac{1}{3}\\pi r^2 h$` },
        { code: "1A", pts: 1, zh: `(a) $${volC}\\pi\\text{ cm}^3$`, en: `(a) $${volC}\\pi\\text{ cm}^3$` },
        { code: "1M", pts: 1, zh: `(b) 畢氏定理求斜高 $l = ${l}\\text{ cm}$`, en: `(b) Slant height $l = ${l}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 總表面面積 $=$ 曲面面積 $\\pi rl +$ 底面積 $\\pi r^2$`, en: `(b) TSA $= \\pi rl + \\pi r^2$` },
        { code: "1A", pts: 1, zh: `(b) $${tsa}\\pi\\text{ cm}^2$`, en: `(b) $${tsa}\\pi\\text{ cm}^2$` }
      ]
    };
  }

  function genMensurationV2(rng, qnum) {
    // Right trapezoidal prism (2012 Q9 classic!) with exact Pythagorean slant edge (SVG prism!)
    const triple = rng.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10]]);
    const diff = triple[0], AB = triple[1], CD = triple[2];
    const BC = rng.int(4, 8), AD = BC + diff, height = rng.pick([8, 10, 12]);
    const baseArea = ((BC + AD) * AB) / 2;
    const vol = baseArea * height;
    const latArea = (AB + BC + CD + AD) * height;
    const tsa = latArea + 2 * baseArea;
    const svg = `<svg viewBox='0 0 280 210' class='q-svg'><polygon points='110,26 220,26 115,78 65,78' fill='#f1f5f9' stroke='#1e293b' stroke-width='1.8'/><line x1='65' y1='78' x2='65' y2='176' stroke='#1e293b' stroke-width='1.8'/><line x1='115' y1='78' x2='115' y2='176' stroke='#1e293b' stroke-width='1.8'/><line x1='220' y1='26' x2='220' y2='124' stroke='#1e293b' stroke-width='1.8'/><line x1='110' y1='26' x2='110' y2='124' stroke='#64748b' stroke-width='1.4' stroke-dasharray='4,4'/><line x1='65' y1='176' x2='115' y2='176' stroke='#1e293b' stroke-width='1.8'/><line x1='115' y1='176' x2='220' y2='124' stroke='#1e293b' stroke-width='1.8'/><line x1='65' y1='176' x2='110' y2='124' stroke='#64748b' stroke-width='1.4' stroke-dasharray='4,4'/><line x1='110' y1='124' x2='220' y2='124' stroke='#64748b' stroke-width='1.4' stroke-dasharray='4,4'/><text x='114' y='119' font-size='13' font-style='italic' fill='#475569'>A</text><text x='52' y='188' font-size='13' font-style='italic' fill='#0f172a'>B</text><text x='115' y='193' font-size='13' font-style='italic' fill='#0f172a'>C</text><text x='225' y='136' font-size='13' font-style='italic' fill='#0f172a'>D</text><text x='224' y='22' font-size='13' font-style='italic' fill='#0f172a'>E</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "mensuration", marks: 5, status: "generated",
      question_zh: `圖中，實心直立角柱體的體積為 $${vol}\\text{ cm}^3$，其底 $ABCD$ 為梯形（$AD // BC$ 且 $\\angle BAD = 90^\\circ$）。已知 $AB = ${AB}\\text{ cm}$、$BC = ${BC}\\text{ cm}$ 及高 $DE = ${height}\\text{ cm}$。\n(a) 求 $AD$ 的長度。\n(b) 求該角柱體的總表面面積。`,
      question_en: `In the figure, the volume of the solid right prism is $${vol}\\text{ cm}^3$. Its base $ABCD$ is a trapezium with $AD // BC$ and $\\angle BAD = 90^\\circ$. Given $AB = ${AB}\\text{ cm}$, $BC = ${BC}\\text{ cm}$ and $DE = ${height}\\text{ cm}$,\n(a) find $AD$;\n(b) find the total surface area of the prism.`,
      svg,
      solution_zh: `(a) 設 $AD = x\\text{ cm}$。由體積公式：\n$$\\begin{aligned}\\dfrac{(${BC} + x)(${AB})}{2} \\times ${height} &= ${vol} \\\\ ${(AB * height) / 2}(${BC} + x) &= ${vol} \\\\ ${BC} + x &= ${BC + AD} \\\\ x &= ${AD}\\end{aligned}$$\n因此，$AD = ${AD}\\text{ cm}$。\n\n(b) 由畢氏定理：\n$$CD = \\sqrt{${AB}^2 + (${AD} - ${BC})^2} = \\sqrt{${AB * AB} + ${diff * diff}} = ${CD}\\text{ cm}$$\n底面積 $= \\dfrac{(${BC} + ${AD})(${AB})}{2} = ${baseArea}\\text{ cm}^2$。\n總表面面積：\n$$\\begin{aligned}\\text{總表面面積} &= (${AB} + ${BC} + ${CD} + ${AD})(${height}) + 2(${baseArea}) \\\\ &= ${latArea} + ${2 * baseArea} \\\\ &= ${tsa}\\text{ cm}^2\\end{aligned}$$`,
      solution_en: `(a) Let $AD = x\\text{ cm}$. By the prism volume formula:\n$$\\begin{aligned}\\dfrac{(${BC} + x)(${AB})}{2} \\times ${height} &= ${vol} \\\\ ${(AB * height) / 2}(${BC} + x) &= ${vol} \\\\ ${BC} + x &= ${BC + AD} \\\\ x &= ${AD}\\end{aligned}$$\nThus, $AD = ${AD}\\text{ cm}$.\n\n(b) By Pythagoras' theorem:\n$$CD = \\sqrt{${AB}^2 + (${AD} - ${BC})^2} = \\sqrt{${AB * AB} + ${diff * diff}} = ${CD}\\text{ cm}$$\nBase area $= \\dfrac{(${BC} + ${AD})(${AB})}{2} = ${baseArea}\\text{ cm}^2$.\nTotal surface area:\n$$\\begin{aligned}\\text{TSA} &= (${AB} + ${BC} + ${CD} + ${AD})(${height}) + 2(${baseArea}) \\\\ &= ${latArea} + ${2 * baseArea} \\\\ &= ${tsa}\\text{ cm}^2\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 體積方程 $\\frac{(${BC}+x)(${AB})}{2}(${height}) = ${vol}$`, en: `(a) Volume equation` },
        { code: "1A", pts: 1, zh: `(a) $AD = ${AD}\\text{ cm}$`, en: `(a) $AD = ${AD}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 畢氏定理得 $CD = ${CD}\\text{ cm}$`, en: `(b) Pythagoras for $CD = ${CD}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 側面面積 $+$ 兩個梯形底面積`, en: `(b) Lateral area + 2 base areas` },
        { code: "1A", pts: 1, zh: `(b) $${tsa}\\text{ cm}^2$`, en: `(b) $${tsa}\\text{ cm}^2$` }
      ]
    };
  }

  // =========================================================================
  // 14. PLANE GEOMETRY (平面幾何) — 3 Variants (ALL 5 marks + dynamic SVG!)
  // =========================================================================
  function genPlaneGeoV0(rng, qnum) {
    const triple = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
    const scale = rng.pick([1, 2]), scale2 = scale === 1 ? rng.pick([2, 3]) : rng.pick([3, 4]);
    const AE = triple[0] * scale, BE = triple[1] * scale, AB = triple[2] * scale;
    const DE = triple[0] * scale2, CE = triple[1] * scale2;
    const isPerp = rng.pick([true, true, false]), givenAB = isPerp ? AB : AB + 1;
    const svg = `<svg viewBox='0 0 260 220' class='q-svg'><circle cx='130' cy='110' r='82' fill='none' stroke='#1e293b' stroke-width='1.8'/><polygon points='62,64 114,30 211,118 92,183' fill='none' stroke='#1e293b' stroke-width='1.6'/><line x1='62' y1='64' x2='211' y2='118' stroke='#0369a1' stroke-width='1.6'/><line x1='114' y1='30' x2='92' y2='183' stroke='#0369a1' stroke-width='1.6'/><text x='48' y='66' font-size='14' font-style='italic' fill='#0f172a'>A</text><text x='114' y='22' font-size='14' font-style='italic' fill='#0f172a'>B</text><text x='218' y='124' font-size='14' font-style='italic' fill='#0f172a'>C</text><text x='80' y='198' font-size='14' font-style='italic' fill='#0f172a'>D</text><text x='114' y='98' font-size='14' font-style='italic' fill='#0369a1'>E</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "plane_geo", marks: 5, status: "generated",
      question_zh: `圖中，$AB$、$BC$、$CD$ 及 $AD$ 均為圓的弦，$AC$ 與 $BD$ 相交於 $E$。已知 $BE = ${BE}\\text{ cm}$、$CE = ${CE}\\text{ cm}$ 及 $DE = ${DE}\\text{ cm}$。\n(a) 寫出一對相似三角形，並求 $AE$。\n(b) 假定 $AB = ${givenAB}\\text{ cm}$。$AC$ 與 $BD$ 是否互相垂直？試解釋你的答案。`,
      question_en: `In the figure, $AB, BC, CD, AD$ are chords of the circle and $AC$ intersects $BD$ at $E$. Given $BE = ${BE}\\text{ cm}$, $CE = ${CE}\\text{ cm}$ and $DE = ${DE}\\text{ cm}$,\n(a) write down a pair of similar triangles and find $AE$;\n(b) if $AB = ${givenAB}\\text{ cm}$, are $AC$ and $BD$ perpendicular? Explain.`,
      svg,
      solution_zh: `(a) $\\triangle AED \\sim \\triangle BEC$，$\\dfrac{AE}{${BE}} = \\dfrac{${DE}}{${CE}} \\implies AE = ${AE}\\text{ cm}$。\n(b) $AE^2 + BE^2 = ${AE * AE + BE * BE}$，而 $AB^2 = ${givenAB * givenAB}$。因此 $AC$ 與 $BD$ ${isPerp ? "互相垂直" : "不互相垂直"}。`,
      solution_en: `(a) $\\triangle AED \\sim \\triangle BEC$, so $\\dfrac{AE}{${BE}} = \\dfrac{${DE}}{${CE}} \\implies AE = ${AE}\\text{ cm}$.\n(b) $AE^2 + BE^2 = ${AE}^2 + ${BE}^2 = ${AE * AE + BE * BE}$, while $AB^2 = ${givenAB}^2 = ${givenAB * givenAB}$. Hence $AC$ and $BD$ are ${isPerp ? "perpendicular" : "not perpendicular"}.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) $\\triangle AED \\sim \\triangle BEC$（或 $\\triangle AEB \\sim \\triangle DEC$）`, en: `(a) $\\triangle AED \\sim \\triangle BEC$` },
        { code: "1M", pts: 1, zh: `(a) 對應邊比例式`, en: `(a) Corresponding side ratio` },
        { code: "1A", pts: 1, zh: `(a) $AE = ${AE}\\text{ cm}$`, en: `(a) $AE = ${AE}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 比較 $AE^2 + BE^2$ 與 $AB^2$`, en: `(b) Compare $AE^2+BE^2$ and $AB^2$` },
        { code: "1A", pts: 1, zh: `(b) 正確結論並顯示理由`, en: `(b) Correct conclusion with reason` }
      ]
    };
  }

  function genPlaneGeoV1(rng, qnum) {
    // Regular n-gon interior/exterior angles & diagonals (classic 2013/2015/2021 DSE!)
    const cfg = rng.pick([
      { n: 8, k: 3, ext: 45, intA: 135 },
      { n: 10, k: 4, ext: 36, intA: 144 },
      { n: 12, k: 5, ext: 30, intA: 150 },
      { n: 18, k: 8, ext: 20, intA: 160 }
    ]);
    const diag = (cfg.n * (cfg.n - 3)) / 2;
    const pts = [];
    for (let i = 0; i < Math.min(cfg.n, 10); i++) {
      const ang = (2 * Math.PI * i) / Math.min(cfg.n, 10) - Math.PI / 2;
      pts.push(`${(120 + 62 * Math.cos(ang)).toFixed(1)},${(95 + 62 * Math.sin(ang)).toFixed(1)}`);
    }
    const svg = `<svg viewBox='0 0 240 185' class='q-svg'><polygon points='${pts.join(" ")}' fill='#eff6ff' stroke='#1e293b' stroke-width='1.8'/><text x='120' y='100' text-anchor='middle' font-size='13' font-weight='700' fill='#0f294a'>正 n 邊形 / Regular n-gon</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "plane_geo", marks: 5, status: "generated",
      question_zh: `某正 $n$ 邊形的每一內角均為其每一外角的 $${cfg.k}$ 倍。\n(a) 求該正多邊形的每一外角。\n(b) 求 $n$ 的值。\n(c) 求該正 $n$ 邊形的對角線數目。`,
      question_en: `Each interior angle of a regular $n$-sided polygon is $${cfg.k}$ times each exterior angle.\n(a) Find each exterior angle of the polygon.\n(b) Find the value of $n$.\n(c) Find the number of diagonals of the polygon.`,
      svg,
      solution_zh: `(a) 設每一外角為 $\\theta$，則內角為 $${cfg.k}\\theta$。\n$$\\theta + ${cfg.k}\\theta = 180^\\circ \\implies \\theta = ${cfg.ext}^\\circ$$\n(b) $n = \\dfrac{360^\\circ}{${cfg.ext}^\\circ} = ${cfg.n}$\n(c) 對角線數目 $= \\dfrac{${cfg.n}(${cfg.n} - 3)}{2} = ${diag}$`,
      solution_en: `(a) $\\theta + ${cfg.k}\\theta = 180^\\circ \\implies \\theta = ${cfg.ext}^\\circ$.\n(b) $n = 360^\\circ / ${cfg.ext}^\\circ = ${cfg.n}$.\n(c) Diagonals $= \\dfrac{${cfg.n}(${cfg.n}-3)}{2} = ${diag}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 列出 $\\theta + ${cfg.k}\\theta = 180^\\circ$`, en: `(a) Equation $\\theta + ${cfg.k}\\theta = 180^\\circ$` },
        { code: "1A", pts: 1, zh: `(a) 外角 $${cfg.ext}^\\circ$`, en: `(a) Exterior angle $${cfg.ext}^\\circ$` },
        { code: "1A", pts: 1, zh: `(b) $n = ${cfg.n}$`, en: `(b) $n = ${cfg.n}$` },
        { code: "1M", pts: 1, zh: `(c) 對角線公式 $\\frac{n(n-3)}{2}$`, en: `(c) Diagonal formula $\\frac{n(n-3)}{2}$` },
        { code: "1A", pts: 1, zh: `(c) 正確答案 $${diag}$`, en: `(c) Correct answer $${diag}$` }
      ]
    };
  }

  function genPlaneGeoV2(rng, qnum) {
    // Parallel segment DE // BC inside triangle ABC -> similar triangles + area ratio (classic 2020/2021 DSE!)
    const p = rng.pick([2, 3]), q = rng.pick([3, 4, 5].filter((x) => gcd(p, x) === 1));
    const tot = p + q;
    const k = rng.pick([2, 3]);
    const AD = p * k, DB = q * k, DE = p * rng.pick([3, 4]);
    const BC = (DE / p) * tot;
    const areaADE = p * p * rng.pick([2, 3]);
    const areaABC = (areaADE / (p * p)) * tot * tot;
    const areaTrap = areaABC - areaADE;
    const svg = `<svg viewBox='0 0 260 205' class='q-svg'><polygon points='125,22 40,178 220,178' fill='none' stroke='#1e293b' stroke-width='1.8'/><line x1='89' y1='88' x2='165' y2='88' stroke='#0369a1' stroke-width='1.8'/><text x='125' y='16' text-anchor='middle' font-size='14' font-style='italic' fill='#0f172a'>A</text><text x='28' y='188' font-size='14' font-style='italic' fill='#0f172a'>B</text><text x='226' y='188' font-size='14' font-style='italic' fill='#0f172a'>C</text><text x='72' y='92' font-size='14' font-style='italic' fill='#0369a1'>D</text><text x='172' y='92' font-size='14' font-style='italic' fill='#0369a1'>E</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "plane_geo", marks: 5, status: "generated",
      question_zh: `圖中，$D$ 及 $E$ 分別為 $AB$ 及 $AC$ 上的點，使得 $DE // BC$。已知 $AD = ${AD}\\text{ cm}$、$DB = ${DB}\\text{ cm}$ 及 $DE = ${DE}\\text{ cm}$。\n(a) 求 $BC$ 的長度。\n(b) 若 $\\triangle ADE$ 的面積為 $${areaADE}\\text{ cm}^2$，求梯形 $DBCE$ 的面積。`,
      question_en: `In the figure, $D$ and $E$ lie on $AB$ and $AC$ respectively such that $DE // BC$. Given $AD = ${AD}\\text{ cm}$, $DB = ${DB}\\text{ cm}$ and $DE = ${DE}\\text{ cm}$,\n(a) find $BC$;\n(b) if the area of $\\triangle ADE$ is $${areaADE}\\text{ cm}^2$, find the area of trapezium $DBCE$.`,
      svg,
      solution_zh: `(a) 由於 $DE // BC$，$\\triangle ADE \\sim \\triangle ABC$。\n$$\\dfrac{DE}{BC} = \\dfrac{AD}{AB} \\implies \\dfrac{${DE}}{BC} = \\dfrac{${AD}}{${AD + DB}} \\implies BC = ${BC}\\text{ cm}$$\n(b) $\\dfrac{\\text{面積}(\\triangle ADE)}{\\text{面積}(\\triangle ABC)} = \\left(\\dfrac{${p}}{${tot}}\\right)^2 \\implies \\text{面積}(\\triangle ABC) = ${areaABC}\\text{ cm}^2$。\n梯形 $DBCE$ 的面積 $= ${areaABC} - ${areaADE} = ${areaTrap}\\text{ cm}^2$。`,
      solution_en: `(a) Since $DE // BC$, $\\triangle ADE \\sim \\triangle ABC$, so $\\dfrac{${DE}}{BC} = \\dfrac{${AD}}{${AD + DB}} \\implies BC = ${BC}\\text{ cm}$.\n(b) $\\text{Area}(\\triangle ABC) = ${areaADE}\\left(\\dfrac{${tot}}{${p}}\\right)^2 = ${areaABC}\\text{ cm}^2$, so area of trapezium $DBCE = ${areaABC} - ${areaADE} = ${areaTrap}\\text{ cm}^2$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 運用 $\\triangle ADE \\sim \\triangle ABC$ 列比例式`, en: `(a) Use $\\triangle ADE \\sim \\triangle ABC$` },
        { code: "1A", pts: 1, zh: `(a) $BC = ${BC}\\text{ cm}$`, en: `(a) $BC = ${BC}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 面積比等於邊長比的平方 $\\left(\\frac{${p}}{${tot}}\\right)^2$`, en: `(b) Area ratio equals square of side ratio` },
        { code: "1M", pts: 1, zh: `(b) 計算 $\\triangle ABC$ 面積並減去 $\\triangle ADE$`, en: `(b) Subtract area of $\\triangle ADE$ from $\\triangle ABC$` },
        { code: "1A", pts: 1, zh: `(b) $${areaTrap}\\text{ cm}^2$`, en: `(b) $${areaTrap}\\text{ cm}^2$` }
      ]
    };
  }

  // =========================================================================
  // 15. COORDINATE GEOMETRY & TRANSFORMATION (坐標幾何及變換 — Rectangular ONLY!)
  // =========================================================================
  function genCoordGeoV0(rng, qnum) {
    const px = rng.int(3, 8), py = -rng.int(2, 6), h = rng.int(1, px - 1);
    const Qx = px - h, Qy = py, Rx = -Qy, Ry = Qx;
    const mOQ = fracLatex(Qy, Qx), mOR = fracLatex(Ry, Rx);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "coord_geo", marks: 3, status: "generated",
      question_zh: `點 $P(${px}, ${py})$ 向左平移 $${h}$ 單位至 $Q$，然後 $Q$ 繞原點 $O$ 逆時針方向旋轉 $90^\\circ$ 至 $R$。\n(a) 寫出 $Q$ 及 $R$ 的坐標。\n(b) 證明 $OQ \\perp OR$。`,
      question_en: `Point $P(${px}, ${py})$ is translated leftwards by $${h}$ units to $Q$, then rotated anticlockwise about origin $O$ by $90^\\circ$ to $R$.\n(a) Write down the coordinates of $Q$ and $R$.\n(b) Prove that $OQ \\perp OR$.`,
      svg: "",
      solution_zh: `(a) $Q(${Qx}, ${Qy})$，$R(${Rx}, ${Ry})$。\n(b) $m_{OQ} \\times m_{OR} = (${mOQ})(${mOR}) = -1 \\implies OQ \\perp OR$。`,
      solution_en: `(a) $Q(${Qx}, ${Qy})$, $R(${Rx}, ${Ry})$.\n(b) $m_{OQ} \\times m_{OR} = (${mOQ})(${mOR}) = -1 \\implies OQ \\perp OR$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) $Q(${Qx}, ${Qy})$`, en: `(a) $Q(${Qx}, ${Qy})$` },
        { code: "1A", pts: 1, zh: `(a) $R(${Rx}, ${Ry})$`, en: `(a) $R(${Rx}, ${Ry})$` },
        { code: "1A", pts: 1, zh: `(b) 驗證斜率乘積為 $-1$`, en: `(b) Verify product of slopes $= -1$` }
      ]
    };
  }

  function genCoordGeoV1(rng, qnum) {
    // 2025 Q4 classic style: Rotate 90° CW -> Translate upwards by t -> A, O, C collinear -> find t!
    const ax = rng.pick([2, 4, 6]), ay = -rng.pick([1, 2, 3]);
    // Rotate A(ax, ay) 90° clockwise about O -> B(ay, -ax)
    const bx = ay, by = -ax;
    // Translate B upwards by t -> C(bx, by + t). A, O, C collinear => (by + t)/bx = ay/ax => by + t = ay*bx/ax = ay^2 / ax
    // Make ay^2 divisible by ax! Choose ax = 2, ay = -2/-4; or ax = 4, ay = -2/-4; or ax = 3, ay = -3/-6!
    const pair = rng.pick([[2, -2], [2, -4], [4, -2], [4, -4], [3, -3], [3, -6]]);
    const A_x = pair[0], A_y = pair[1];
    const B_x = A_y, B_y = -A_x;
    const Cy = (A_y * B_x) / A_x; // exact integer!
    const tVal = Cy - B_y;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "coord_geo", marks: 3, status: "generated",
      question_zh: `點 $A$ 的坐標為 $(${A_x}, ${A_y})$。$A$ 繞原點 $O$ 順時針方向旋轉 $90^\\circ$ 至 $B$。\n(a) 寫出 $B$ 的坐標。\n(b) 假定 $B$ 向上平移 $t$ 單位至 $C$。若 $A$、$O$ 與 $C$ 共線，求 $t$。`,
      question_en: `The coordinates of $A$ are $(${A_x}, ${A_y})$. $A$ is rotated clockwise about the origin $O$ through $90^\\circ$ to $B$.\n(a) Write down the coordinates of $B$.\n(b) Suppose $B$ is translated upwards by $t$ units to $C$. If $A$, $O$ and $C$ are collinear, find $t$.`,
      svg: "",
      solution_zh: `(a) $B = (${B_x}, ${B_y})$\n(b) $C = (${B_x}, ${B_y} + t)$。因 $A, O, C$ 共線：\n$$\\dfrac{${B_y} + t}{${B_x}} = \\dfrac{${A_y}}{${A_x}} \\implies ${B_y} + t = ${Cy} \\implies t = ${tVal}$$`,
      solution_en: `(a) $B(${B_x}, ${B_y})$.\n(b) $C(${B_x}, ${B_y} + t)$. Collinearity gives $\\dfrac{${B_y}+t}{${B_x}} = \\dfrac{${A_y}}{${A_x}} \\implies t = ${tVal}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) $B(${B_x}, ${B_y})$`, en: `(a) $B(${B_x}, ${B_y})$` },
        { code: "1M", pts: 1, zh: `(b) 利用共線斜率相等列式`, en: `(b) Equate slopes for collinearity` },
        { code: "1A", pts: 1, zh: `(b) $t = ${tVal}$`, en: `(b) $t = ${tVal}$` }
      ]
    };
  }

  function genCoordGeoV2(rng, qnum) {
    // 2022 Q7 style: Rotate S 90° ACW -> S', reflect T across x-axis -> T', find slope & distance of S'T'!
    const sx = rng.int(3, 8), sy = -rng.int(2, 6);
    const tx = -rng.int(2, 6), ty = -rng.int(2, 6);
    const Spx = -sy, Spy = sx;
    const Tpx = tx, Tpy = -ty;
    const slope = fracLatex(Spy - Tpy, Spx - Tpx);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "coord_geo", marks: 3, status: "generated",
      question_zh: `點 $S(${sx}, ${sy})$ 繞原點 $O$ 逆時針方向旋轉 $90^\\circ$ 至 $S'$。$T'$ 為點 $T(${tx}, ${ty})$ 對 $x$ 軸的反射影像。\n(a) 寫出 $S'$ 及 $T'$ 的坐標。\n(b) 求直線 $S'T'$ 的斜率。`,
      question_en: `Point $S(${sx}, ${sy})$ is rotated anticlockwise about origin $O$ by $90^\\circ$ to $S'$. $T'$ is the reflection image of $T(${tx}, ${ty})$ with respect to the $x$-axis.\n(a) Write down the coordinates of $S'$ and $T'$.\n(b) Find the slope of $S'T'$.`,
      svg: "",
      solution_zh: `(a) $S'(${Spx}, ${Spy})$，$T'(${Tpx}, ${Tpy})$\n(b) 斜率 $= \\dfrac{${Spy} - ${Tpy}}{${Spx} - (${Tpx})} = ${slope}$`,
      solution_en: `(a) $S'(${Spx}, ${Spy})$, $T'(${Tpx}, ${Tpy})$.\n(b) Slope $= \\dfrac{${Spy} - ${Tpy}}{${Spx} - (${Tpx})} = ${slope}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) $S'(${Spx}, ${Spy})$`, en: `(a) $S'(${Spx}, ${Spy})$` },
        { code: "1A", pts: 1, zh: `(a) $T'(${Tpx}, ${Tpy})$`, en: `(a) $T'(${Tpx}, ${Tpy})$` },
        { code: "1A", pts: 1, zh: `(b) 斜率 $${slope}$`, en: `(b) Slope $${slope}$` }
      ]
    };
  }

  // =========================================================================
  // 16. BASIC PROBABILITY (簡易概率) — 3 Variants (all 3 marks)
  // =========================================================================
  function genProbabilityV0(rng, qnum) {
    const r = rng.int(3, 6), b = rng.int(3, 6), N = r + b;
    const same = rng.pick([true, false]);
    const den = N * (N - 1), num = same ? (r * (r - 1) + b * (b - 1)) : (2 * r * b);
    const ans = fracLatex(num, den);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "probability", marks: 3, status: "generated",
      question_zh: `袋內有 $${r}$ 個紅球及 $${b}$ 個藍球。現同時隨機抽出 $2$ 個球，求所抽兩球為${same ? "相同顏色" : "不同顏色"}的概率。`,
      question_en: `A bag has $${r}$ red and $${b}$ blue balls. Two balls are drawn simultaneously at random. Find the probability they are of ${same ? "the same colour" : "different colours"}.`,
      svg: "",
      solution_zh: `所求概率 $= ${same ? `\\dfrac{${r}(${r - 1}) + ${b}(${b - 1})}{${N}(${N - 1})}` : `\\dfrac{2(${r})(${b})}{${N}(${N - 1})}`} = \\dfrac{${num}}{${den}} = ${ans}$`,
      solution_en: `Required probability $= ${same ? `\\dfrac{${r}(${r - 1}) + ${b}(${b - 1})}{${N}(${N - 1})}` : `\\dfrac{2(${r})(${b})}{${N}(${N - 1})}`} = \\dfrac{${num}}{${den}} = ${ans}$`,
      rubric: [
        { code: "1M", pts: 1, zh: `不放回分母 $${N}(${N - 1})$`, en: `Without-replacement denominator` },
        { code: "1M", pts: 1, zh: `列出所有有利情況之和`, en: `Sum all favourable cases` },
        { code: "1A", pts: 1, zh: `最簡分數 $${ans}$`, en: `Simplified fraction $${ans}$` }
      ]
    };
  }

  function genProbabilityV1(rng, qnum) {
    // Two boxes with numbered cards (2015/2018 DSE classic!)
    const startA = rng.int(1, 3), startB = rng.int(2, 5);
    const boxA = [startA, startA + 1, startA + 2, startA + 3];
    const boxB = [startB, startB + 1, startB + 2, startB + 3];
    const thr = startA + startB + 3;
    let fav = 0;
    for (const x of boxA) for (const y of boxB) if (x + y >= thr) fav++;
    const ans = fracLatex(fav, 16);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "probability", marks: 3, status: "generated",
      question_zh: `甲箱有 $4$ 張分別記有數字 $${boxA.join("、")}$ 的卡，乙箱有 $4$ 張分別記有數字 $${boxB.join("、")}$ 的卡。現從兩箱各隨機抽出一張卡，求所抽兩數之和至少為 $${thr}$ 的概率。`,
      question_en: `Box A contains $4$ cards numbered $${boxA.join(", ")}$ and Box B contains $4$ cards numbered $${boxB.join(", ")}$. One card is drawn randomly from each box. Find the probability that the sum of the two numbers is at least $${thr}$.`,
      svg: "",
      solution_zh: `所有可能結果共有 $4 \\times 4 = 16$ 種，其中兩數之和 $\\ge ${thr}$ 的有利結果有 $${fav}$ 種。\n所求概率 $= \\dfrac{${fav}}{16} = ${ans}$。`,
      solution_en: `Total outcomes $= 4 \\times 4 = 16$; favourable outcomes with sum $\\ge ${thr}$ is $${fav}$.\nProbability $= \\dfrac{${fav}}{16} = ${ans}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `正確列出樣本空間總數 $16$`, en: `Total sample space $= 16$` },
        { code: "1M", pts: 1, zh: `正確數出有利組合共 $${fav}$ 個`, en: `Count $${fav}$ favourable pairs` },
        { code: "1A", pts: 1, zh: `最簡分數 $${ans}$`, en: `Simplified fraction $${ans}$` }
      ]
    };
  }

  function genProbabilityV2(rng, qnum) {
    // Forming a 2-digit number from 5 distinct digits without repetition!
    const digits = rng.pick([[1, 2, 3, 4, 5], [2, 3, 4, 5, 6], [1, 3, 4, 6, 8]]);
    const askEven = rng.pick([true, false]);
    let fav = 0;
    for (let i = 0; i < digits.length; i++) {
      for (let j = 0; j < digits.length; j++) {
        if (i === j) continue;
        const val = digits[i] * 10 + digits[j];
        if (askEven ? (val % 2 === 0) : (val > 40)) fav++;
      }
    }
    const ans = fracLatex(fav, 20);
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "probability", marks: 3, status: "generated",
      question_zh: `從 $5$ 張分別記有數字 $${digits.join("、")}$ 的卡中，隨機抽出 $2$ 張排成一個兩位數（數字不可重複）。求所排兩位數${askEven ? "為偶數" : "大於 $40$"}的概率。`,
      question_en: `Two cards are randomly drawn from $5$ cards numbered $${digits.join(", ")}$ without replacement to form a 2-digit number. Find the probability that the 2-digit number is ${askEven ? "even" : "greater than $40$"}.`,
      svg: "",
      solution_zh: `可排成的兩位數共有 $5 \\times 4 = 20$ 個，其中符合條件的有 $${fav}$ 個。\n所求概率 $= \\dfrac{${fav}}{20} = ${ans}$。`,
      solution_en: `Total 2-digit numbers $= 5 \\times 4 = 20$; favourable count $= ${fav}$.\nProbability $= \\dfrac{${fav}}{20} = ${ans}$.`,
      rubric: [
        { code: "1M", pts: 1, zh: `不重複排法總數 $5 \\times 4 = 20$`, en: `Total $= 20$` },
        { code: "1M", pts: 1, zh: `計算有利個數 $${fav}$`, en: `Favourable count $= ${fav}$` },
        { code: "1A", pts: 1, zh: `最簡分數 $${ans}$`, en: `Simplified fraction $${ans}$` }
      ]
    };
  }

  // =========================================================================
  // 17. STATISTICS (統計) — 3 Variants (ALL 5 marks + dynamic SVG!)
  // =========================================================================
  function genStatisticsV0(rng, qnum) {
    const f0 = rng.int(2, 4), f1 = rng.int(3, 6), f2 = rng.int(4, 6), f3 = rng.int(3, 5);
    const f4 = Math.max(1, 20 - (f0 + f1 + f2 + f3));
    const freqs = [f0, f1, f2, f3, f4], totalN = freqs.reduce((a, b) => a + b, 0);
    let sumFx = 0; const exp = [];
    for (let v = 0; v < 5; v++) { sumFx += v * freqs[v]; for (let c = 0; c < freqs[v]; c++) exp.push(v); }
    const meanEx = fracLatex(sumFx, totalN), meanDec = (sumFx / totalN).toFixed(2);
    const mid = Math.floor(totalN / 2);
    const med = totalN % 2 === 1 ? exp[mid] : (exp[mid - 1] + exp[mid]) / 2;
    const mNum = sumFx / totalN;
    const sd3 = Number(Math.sqrt(exp.reduce((s, x) => s + (x - mNum) * (x - mNum), 0) / totalN).toPrecision(3));
    const fav = freqs[3] + freqs[4], pAns = fracLatex(fav, totalN);
    const svg = `<svg viewBox='0 0 440 88' class='q-svg'><rect x='10' y='8' width='420' height='72' fill='#ffffff' stroke='#1e293b' stroke-width='1.5'/><line x1='10' y1='44' x2='430' y2='44' stroke='#1e293b' stroke-width='1.5'/><line x1='180' y1='8' x2='180' y2='80' stroke='#1e293b' stroke-width='1.5'/><line x1='230' y1='8' x2='230' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='280' y1='8' x2='280' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='330' y1='8' x2='330' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='380' y1='8' x2='380' y2='80' stroke='#cbd5e1' stroke-width='1'/><text x='95' y='31' text-anchor='middle' font-size='12' font-weight='700' fill='#0f172a'>數目 / Number</text><text x='95' y='67' text-anchor='middle' font-size='12' font-weight='700' fill='#0f172a'>學生人數 / Students</text><text x='205' y='31' text-anchor='middle' font-size='13'>0</text><text x='255' y='31' text-anchor='middle' font-size='13'>1</text><text x='305' y='31' text-anchor='middle' font-size='13'>2</text><text x='355' y='31' text-anchor='middle' font-size='13'>3</text><text x='405' y='31' text-anchor='middle' font-size='13'>4</text><text x='205' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[0]}</text><text x='255' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[1]}</text><text x='305' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[2]}</text><text x='355' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[3]}</text><text x='405' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[4]}</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "statistics", marks: 5, status: "generated",
      question_zh: `下表顯示某班 $${totalN}$ 名學生閱讀課外書數目的分佈：\n(a) 求平均數、中位數及標準差（準確至三位有效數字）。\n(b) 隨機選一名學生，求其閱讀至少 $3$ 本的概率。`,
      question_en: `The table shows the distribution of leisure books read by $${totalN}$ students:\n(a) Find the mean, median and standard deviation (3 sig. fig.).\n(b) Find the probability that a randomly selected student read at least $3$ books.`,
      svg,
      solution_zh: `(a) 平均數 $= \\dfrac{0(${freqs[0]}) + 1(${freqs[1]}) + 2(${freqs[2]}) + 3(${freqs[3]}) + 4(${freqs[4]})}{${totalN}} = \\dfrac{${sumFx}}{${totalN}} = ${meanEx} \\;(${meanDec})$。\n中位數 $= ${med}$，標準差 $\\approx ${sd3}$。\n(b) 閱讀至少 $3$ 本的學生人數 $= ${freqs[3]} + ${freqs[4]} = ${fav}$，所求概率 $= \\dfrac{${fav}}{${totalN}} = ${pAns}$。`,
      solution_en: `(a) Mean $= \\dfrac{0(${freqs[0]}) + 1(${freqs[1]}) + 2(${freqs[2]}) + 3(${freqs[3]}) + 4(${freqs[4]})}{${totalN}} = ${meanEx} \\;(${meanDec})$, median $= ${med}$, SD $\\approx ${sd3}$.\n(b) Students reading $\\ge 3$ books $= ${freqs[3]} + ${freqs[4]} = ${fav}$, probability $= \\dfrac{${fav}}{${totalN}} = ${pAns}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 平均數 $${meanEx}$`, en: `(a) Mean $${meanEx}$` },
        { code: "1A", pts: 1, zh: `(a) 中位數 $${med}$`, en: `(a) Median $${med}$` },
        { code: "1A", pts: 1, zh: `(a) 標準差 $${sd3}$`, en: `(a) SD $${sd3}$` },
        { code: "1M", pts: 1, zh: `(b) 分子 $${fav}$ 或分母 $${totalN}$`, en: `(b) Numerator $${fav}$ or denom $${totalN}$` },
        { code: "1A", pts: 1, zh: `(b) 最簡概率 $${pAns}$`, en: `(b) Probability $${pAns}$` }
      ]
    };
  }

  function genStatisticsV1(rng, qnum) {
    // Box-and-whisker diagram with unknown a, b + training claim (2012 Q7 classic! SVG box plot!)
    const a = rng.int(10, 14), q1 = a + rng.int(2, 4), med = q1 + rng.int(2, 4), iqr = rng.int(4, 7);
    const b = q1 + iqr, maxV = b + rng.int(3, 6), range = maxV - a;
    const drop = rng.pick([maxV - b + 1, maxV - b - 1]); // strictly below Q3 or above Q3
    const newMax = maxV - drop, agree = newMax < b;
    const svg = `<svg viewBox='0 0 460 110' class='q-svg'><line x1='35' y1='72' x2='395' y2='72' stroke='#334155' stroke-width='1.5'/><line x1='60' y1='42' x2='110' y2='42' stroke='#1e293b' stroke-width='2'/><line x1='60' y1='32' x2='60' y2='52' stroke='#1e293b' stroke-width='2'/><rect x='110' y='24' width='140' height='36' fill='#e0f2fe' stroke='#1e293b' stroke-width='2'/><line x1='165' y1='24' x2='165' y2='60' stroke='#0369a1' stroke-width='2.2'/><line x1='250' y1='42' x2='355' y2='42' stroke='#1e293b' stroke-width='2'/><line x1='355' y1='32' x2='355' y2='52' stroke='#1e293b' stroke-width='2'/><text x='60' y='92' text-anchor='middle' font-size='14' font-style='italic' fill='#0f172a'>a</text><text x='110' y='92' text-anchor='middle' font-size='13' fill='#0f172a'>${q1}</text><text x='165' y='92' text-anchor='middle' font-size='13' fill='#0f172a'>${med}</text><text x='250' y='92' text-anchor='middle' font-size='14' font-style='italic' fill='#0f172a'>b</text><text x='355' y='92' text-anchor='middle' font-size='13' fill='#0f172a'>${maxV}</text><text x='404' y='76' font-size='12' fill='#334155'>(s)</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "statistics", marks: 5, status: "generated",
      question_zh: `上面的框線圖顯示一群運動員完成某賽跑所需時間的分佈。已知分佈域及四分位數間距分別為 $${range}\\text{ s}$ 及 $${iqr}\\text{ s}$。\n(a) 求 $a$ 及 $b$。\n(b) 經過訓練後，最長所需時間較訓練前少 $${drop}\\text{ s}$。教練宣稱訓練後至少 $25\\%$ 的運動員時間有改善。你是否同意？試解釋你的答案。`,
      question_en: `The box-and-whisker diagram shows the distribution of times taken by a group of athletes. The range and inter-quartile range are $${range}\\text{ s}$ and $${iqr}\\text{ s}$ respectively.\n(a) Find $a$ and $b$.\n(b) After training, the longest time taken is $${drop}\\text{ s}$ less than before. The coach claims at least $25\\%$ of athletes improved. Do you agree? Explain.`,
      svg,
      solution_zh: `(a) $a = ${maxV} - ${range} = ${a}$；$b = ${q1} + ${iqr} = ${b}$。\n(b) 訓練後最長時間 $= ${maxV} - ${drop} = ${newMax}\\text{ s}$，${agree ? `少於訓練前上四分位數 $${b}\\text{ s}$，即原本佔至少 $25\\%$ 的運動員均有所改善，因此同意該宣稱。` : `仍不小於訓練前上四分位數 $${b}\\text{ s}$，無法保證至少 $25\\%$ 有改善，因此不同意該宣稱。`}`,
      solution_en: `(a) $a = ${maxV} - ${range} = ${a}$, $b = ${q1} + ${iqr} = ${b}$.\n(b) New longest time $= ${maxV} - ${drop} = ${newMax}\\text{ s}$, which is ${agree ? `$< Q_3 \\;(${b}\\text{ s})$, so at least $25\\%$ improved; I agree.` : `$\\ge Q_3 \\;(${b}\\text{ s})$, so it cannot guarantee at least $25\\%$ improved; I disagree.`}`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 運用分佈域與四分位數間距定義`, en: `(a) Use range & IQR definitions` },
        { code: "1A", pts: 1, zh: `(a) $a = ${a}$`, en: `(a) $a = ${a}$` },
        { code: "1A", pts: 1, zh: `(a) $b = ${b}$`, en: `(a) $b = ${b}$` },
        { code: "1M", pts: 1, zh: `(b) 計算新最長時間 $${newMax}\\text{ s}$ 並與 $Q_3 = ${b}\\text{ s}$ 比較`, en: `(b) Compare new max $${newMax}\\text{ s}$ with $Q_3 = ${b}\\text{ s}$` },
        { code: "1A", pts: 1, zh: `(b) 正確結論（${agree ? "同意" : "不同意"}）並顯示理由`, en: `(b) Correct conclusion (${agree ? "agree" : "disagree"}) with reason` }
      ]
    };
  }

  function genStatisticsV2(rng, qnum) {
    // Stem-and-leaf diagram (2023 Q9 classic! 16 values -> exact median, IQR, mode & probability!)
    const s1 = [1, 2, 4, 6, 8];
    const s2 = [0, 2, 3, 5, 5, 7, 9];
    const s3 = [1, 3, 4, 8];
    const shift = rng.pick([0, 10, 20]);
    const st1 = 1 + shift / 10, st2 = 2 + shift / 10, st3 = 3 + shift / 10;
    const arr = s1.map((x) => st1 * 10 + x).concat(s2.map((x) => st2 * 10 + x), s3.map((x) => st3 * 10 + x));
    // 16 values: Q1 = avg(arr[3], arr[4]), Med = avg(arr[7], arr[8]), Q3 = avg(arr[11], arr[12])
    const q1 = (arr[3] + arr[4]) / 2;
    const med = (arr[7] + arr[8]) / 2;
    const q3 = (arr[11] + arr[12]) / 2;
    const iqr = q3 - q1;
    const thr = st3 * 10;
    const fav = arr.filter((v) => v >= thr).length;
    const prob = fracLatex(fav, 16);
    const svg = `<svg viewBox='0 0 360 120' class='q-svg'><text x='78' y='24' text-anchor='end' font-size='12' font-weight='700' fill='#0f172a'>幹(十位) Stem</text><text x='100' y='24' font-size='12' font-weight='700' fill='#0f172a'>葉(個位) Leaf</text><line x1='20' y1='32' x2='340' y2='32' stroke='#1e293b' stroke-width='1.5'/><line x1='88' y1='10' x2='88' y2='110' stroke='#1e293b' stroke-width='1.5'/><text x='74' y='54' text-anchor='end' font-size='14' font-weight='700' fill='#0369a1'>${st1}</text><text x='104' y='54' font-size='14' letter-spacing='6' fill='#0f172a'>${s1.join(" ")}</text><text x='74' y='78' text-anchor='end' font-size='14' font-weight='700' fill='#0369a1'>${st2}</text><text x='104' y='78' font-size='14' letter-spacing='6' fill='#0f172a'>${s2.join(" ")}</text><text x='74' y='102' text-anchor='end' font-size='14' font-weight='700' fill='#0369a1'>${st3}</text><text x='104' y='102' font-size='14' letter-spacing='6' fill='#0f172a'>${s3.join(" ")}</text></svg>`;
    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "statistics", marks: 5, status: "generated",
      question_zh: `上面的幹葉圖顯示 $16$ 名學生的測驗得分分佈：\n(a) 求該分佈的中位數、下四分位數及四分位數間距。\n(b) 若從該 $16$ 名學生中隨機選出一名，求其得分不少於 $${thr}$ 分的概率。`,
      question_en: `The stem-and-leaf diagram shows the test scores of $16$ students:\n(a) Find the median, lower quartile and inter-quartile range.\n(b) If one student is randomly selected, find the probability that their score is at least $${thr}$.`,
      svg,
      solution_zh: `(a) 中位數 $= \\dfrac{${arr[7]} + ${arr[8]}}{2} = ${med}$\n下四分位數 $Q_1 = \\dfrac{${arr[3]} + ${arr[4]}}{2} = ${q1}$，上四分位數 $Q_3 = \\dfrac{${arr[11]} + ${arr[12]}}{2} = ${q3}$\n四分位數間距 $= ${q3} - ${q1} = ${iqr}$\n(b) 得分 $\\ge ${thr}$ 有 $${fav}$ 人，概率 $= \\dfrac{${fav}}{16} = ${prob}$。`,
      solution_en: `(a) Median $= \\dfrac{${arr[7]} + ${arr[8]}}{2} = ${med}$, $Q_1 = \\dfrac{${arr[3]} + ${arr[4]}}{2} = ${q1}$, $Q_3 = \\dfrac{${arr[11]} + ${arr[12]}}{2} = ${q3}$, IQR $= ${q3} - ${q1} = ${iqr}$.\n(b) Scores $\\ge ${thr}$: $${fav}$ students, so probability $= \\dfrac{${fav}}{16} = ${prob}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 中位數 $${med}$`, en: `(a) Median $${med}$` },
        { code: "1A", pts: 1, zh: `(a) 下四分位數 $${q1}$`, en: `(a) Lower quartile $${q1}$` },
        { code: "1A", pts: 1, zh: `(a) 四分位數間距 $${iqr}$`, en: `(a) IQR $${iqr}$` },
        { code: "1M", pts: 1, zh: `(b) 正確點算不少於 $${thr}$ 分人數為 $${fav}$`, en: `(b) Count $${fav}$ scores $\\ge ${thr}$` },
        { code: "1A", pts: 1, zh: `(b) 最簡分數 $${prob}$`, en: `(b) Probability $${prob}$` }
      ]
    };
  }

  // =========================================================================
  // REGISTRY: 17 TOPICS × 3 DISTINCT VARIANTS = 51 TEMPLATES
  // =========================================================================
  const TOPIC_VARIANTS = {
    indices: [genIndicesV0, genIndicesV1, genIndicesV2],
    subject: [genSubjectV0, genSubjectV1, genSubjectV2],
    factorization: [genFactorizationV0, genFactorizationV1, genFactorizationV2],
    alg_frac: [genAlgFracV0, genAlgFracV1, genAlgFracV2],
    inequality: [genInequalityV0, genInequalityV1, genInequalityV2],
    simultaneous: [genSimultaneousV0, genSimultaneousV1, genSimultaneousV2],
    quadratic: [genQuadraticV0, genQuadraticV1, genQuadraticV2],
    percentages: [genPercentagesV0, genPercentagesV1, genPercentagesV2],
    approx: [genApproxV0, genApproxV1, genApproxV2],
    polynomials: [genPolynomialsV0, genPolynomialsV1, genPolynomialsV2],
    rates: [genRatesV0, genRatesV1, genRatesV2],
    variations: [genVariationsV0, genVariationsV1, genVariationsV2],
    mensuration: [genMensurationV0, genMensurationV1, genMensurationV2],
    plane_geo: [genPlaneGeoV0, genPlaneGeoV1, genPlaneGeoV2],
    coord_geo: [genCoordGeoV0, genCoordGeoV1, genCoordGeoV2],
    probability: [genProbabilityV0, genProbabilityV1, genProbabilityV2],
    statistics: [genStatisticsV0, genStatisticsV1, genStatisticsV2]
  };

  function generateTopicDrillPaper(paperCode, topicId, count) {
    const code = (paperCode || randomPaperCode()).toUpperCase().trim();
    const tid = TOPIC_VARIANTS[topicId] ? topicId : "indices";
    const n = Math.max(1, Math.min(10, parseInt(count, 10) || 5));
    const variants = TOPIC_VARIANTS[tid];
    const rng = createRng(`${code}::TOPIC::${tid}::${n}`);
    // Shuffled round-robin ensures diverse question types — never clusters the same template!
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
      q.id = `TOPIC-Q${i}`;
      q.qnum = i;
      questions.push(q);
    }
    return {
      code,
      mode: "topic",
      topicId: tid,
      count: n,
      totalMarks: questions.reduce((s, q) => s + q.marks, 0),
      questions
    };
  }

  // Full 9-question 35-mark Complete Section A(1) Paper (now drawing from all diverse variants!)
  function generateAlgorithmicPaper(paperCode) {
    const code = (paperCode || randomPaperCode()).toUpperCase().trim();
    const rng = createRng(code);
    const pickV = (tid) => rng.pick(TOPIC_VARIANTS[tid]);
    const q2Fn = rng.next() < 0.65 ? pickV("subject") : pickV("alg_frac"); // 3m
    const q5Fn = rng.pick([pickV("simultaneous"), pickV("rates"), pickV("quadratic")]); // all 4m
    const q7Fn = rng.pick([pickV("coord_geo"), pickV("probability"), genApproxV0, genApproxV1]); // all 3m
    const q8Fn = rng.pick([pickV("plane_geo"), pickV("mensuration")]); // all 5m
    const q9Fn = pickV("statistics"); // all 5m
    const questions = [
      pickV("indices")(rng, 1),       // 3
      q2Fn(rng, 2),                   // 3
      pickV("factorization")(rng, 3), // 4
      pickV("inequality")(rng, 4),    // 4
      q5Fn(rng, 5),                   // 4
      pickV("percentages")(rng, 6),   // 4
      q7Fn(rng, 7),                   // 3
      q8Fn(rng, 8),                   // 5
      q9Fn(rng, 9)                    // 5
    ];
    // Total = 3 + 3 + 4 + 4 + 4 + 4 + 3 + 5 + 5 = 35 marks ALWAYS!
    return {
      code,
      mode: "algo",
      totalMarks: questions.reduce((s, q) => s + q.marks, 0),
      questions
    };
  }

  function isExcludedOutOfSyllabus(q) {
    if (!q) return true;
    if (q.outOfSyllabus) return true;
    const txt = (q.question_zh || "") + " " + (q.question_en || "");
    return /極坐標|polar coordinate/i.test(txt);
  }

  function generatePastPaperMix(paperCode, allOfficialQuestions) {
    const code = (paperCode || randomPaperCode()).toUpperCase().trim();
    const rng = createRng(code + "::PAST");
    const pool = (allOfficialQuestions || []).filter((q) => q.status !== "pending" && !isExcludedOutOfSyllabus(q));
    if (pool.length < 9) return generateAlgorithmicPaper(code);

    const blueprints = [
      [
        { topics: ["indices"], marks: 3 },
        { topics: ["subject", "alg_frac"], marks: 3 },
        { topics: ["factorization"], marks: 4 },
        { topics: ["inequality"], marks: 4 },
        { topics: ["simultaneous", "rates"], marks: 4 },
        { topics: ["percentages"], marks: 4 },
        { topics: ["approx", "coord_geo", "probability", "alg_frac", "subject"], marks: 3 },
        { topics: ["plane_geo", "mensuration", "variations"], marks: 5 },
        { topics: ["statistics", "plane_geo", "coord_geo"], marks: 5 }
      ],
      [
        { topics: ["indices"], marks: 3 },
        { topics: ["subject"], marks: 3 },
        { topics: ["factorization"], marks: 3 },
        { topics: ["inequality"], marks: 4 },
        { topics: ["simultaneous", "percentages"], marks: 4 },
        { topics: ["percentages", "rates", "simultaneous"], marks: 4 },
        { topics: ["coord_geo", "plane_geo", "statistics"], marks: 4 },
        { topics: ["plane_geo", "mensuration", "polynomials", "variations"], marks: 5 },
        { topics: ["statistics", "approx", "quadratic"], marks: 5 }
      ]
    ];

    for (let attempt = 0; attempt < 25; attempt++) {
      const bp = rng.pick(blueprints);
      const usedIds = new Set();
      const usedTopics = new Set();
      const picked = [];
      let ok = true;
      for (let i = 0; i < bp.length; i++) {
        const slot = bp[i];
        let candidates = pool.filter(
          (q) => q.marks === slot.marks && slot.topics.includes(q.topicId) && !usedIds.has(q.id) && !usedTopics.has(q.topicId)
        );
        if (!candidates.length) candidates = pool.filter((q) => q.marks === slot.marks && !usedIds.has(q.id) && !usedTopics.has(q.topicId));
        if (!candidates.length) candidates = pool.filter((q) => q.marks === slot.marks && !usedIds.has(q.id));
        if (!candidates.length) { ok = false; break; }
        const chosen = rng.pick(candidates);
        usedIds.add(chosen.id);
        usedTopics.add(chosen.topicId);
        picked.push({ ...chosen, origId: chosen.id, origYear: chosen.year, origQnum: chosen.qnum, id: `MIX-Q${i + 1}`, qnum: i + 1 });
      }
      if (ok && picked.reduce((s, q) => s + q.marks, 0) === 35) {
        return { code, mode: "past", totalMarks: 35, questions: picked };
      }
    }
    return generateAlgorithmicPaper(code);
  }

  window.YCKMC_RandomPaper = {
    randomPaperCode,
    generateAlgorithmicPaper,
    generatePastPaperMix,
    generateTopicDrillPaper,
    supportedTopics: Object.keys(TOPIC_VARIANTS),
    variantCounts: Object.fromEntries(Object.entries(TOPIC_VARIANTS).map(([k, v]) => [k, v.length]))
  };
})();
