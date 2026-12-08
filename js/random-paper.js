/**
 * YCKMC HKDSE Paper 1 Section A(1) Random Paper Generator
 * Generates complete 9-question, 35-mark DSE Section A(1) papers in TWO modes:
 *   1) "algo" — Algorithmic fresh-parameter generator (infinite bilingual questions + SVG + exact 1M/1A rubrics)
 *   2) "past" — Balanced 35-mark mix drawn from decrypted 2012-2025 official past papers
 * Supports deterministic Paper Codes (e.g. YCK-48291) so teachers & students get the exact same paper!
 */
(function () {
  // Deterministic PRNG (Mulberry32) seeded from Paper Code string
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

  function randomPaperCode() {
    const n = Math.floor(10000 + Math.random() * 90000);
    return "YCK-" + n;
  }

  // =========================================================================
  // ALGORITHMIC QUESTION GENERATORS (verified exact math + bilingual + SVG)
  // =========================================================================

  // 1. Laws of Indices (3 marks)
  function genIndices(rng, qnum) {
    const vars = rng.pick([["m", "n"], ["x", "y"], ["a", "b"], ["p", "q"]]);
    const [u, v] = vars;
    const p = rng.int(2, 4);        // outer power
    const a = rng.int(2, 5);        // u^a inside
    const b = -rng.int(2, 4);       // v^b inside (negative)
    const c = rng.int(3, 6);        // u^c in denom (make a*p - c > 0 or < 0)
    const d = -rng.int(1, 4);       // v^d in denom (make b*p - d negative so v moves to denom)
    const uExp = a * p - c;         // positive (since min a*p=4, wait enforce uExp > 0 and vExp < 0)
    const finalU = Math.max(2, a * p - c);
    const actualC = a * p - finalU; // guaranteed >= 1? Let's ensure actualC >= 2
    const safeA = rng.int(3, 5);
    const safeP = rng.int(2, 3);
    const safeC = rng.int(2, safeA * safeP - 2);
    const expU = safeA * safeP - safeC; // >= 2 (positive -> numerator)
    const safeB = -rng.int(2, 4);
    const safeD = rng.int(2, 5);        // positive in denom -> total v power = safeB*safeP - safeD < 0 -> denom
    const expVPos = Math.abs(safeB * safeP) + safeD;

    const expr = `\\dfrac{(${u}^{${safeA}} ${v}^{${safeB}})^{${safeP}}}{${u}^{${safeC}} ${v}^{${safeD}}}`;
    const ans = `\\dfrac{${u}^{${expU}}}{${v}^{${expVPos}}}`;

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "indices", marks: 3, status: "generated",
      question_zh: `化簡 $${expr}$，並以正指數表示答案。`,
      question_en: `Simplify $${expr}$ and express your answer with positive indices.`,
      svg: "",
      solution_zh: `$$\\begin{aligned}${expr} &= \\dfrac{${u}^{${safeA * safeP}} ${v}^{${safeB * safeP}}}{${u}^{${safeC}} ${v}^{${safeD}}} \\\\ &= \\dfrac{${u}^{${safeA * safeP} - ${safeC}}}{${v}^{${safeD} + ${Math.abs(safeB * safeP)}}} \\\\ &= ${ans}\\end{aligned}$$`,
      solution_en: `$$\\begin{aligned}${expr} &= \\dfrac{${u}^{${safeA * safeP}} ${v}^{${safeB * safeP}}}{${u}^{${safeC}} ${v}^{${safeD}}} \\\\ &= \\dfrac{${u}^{${safeA * safeP} - ${safeC}}}{${v}^{${safeD} + ${Math.abs(safeB * safeP)}}} \\\\ &= ${ans}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `正確運用 $(ab)^k = a^k b^k$ 及 $(a^r)^s = a^{rs}$ 得分子 $${u}^{${safeA * safeP}} ${v}^{${safeB * safeP}}$`, en: `Apply $(ab)^k = a^k b^k$ and $(a^r)^s = a^{rs}$ to get $${u}^{${safeA * safeP}} ${v}^{${safeB * safeP}}$` },
        { code: "1M", pts: 1, zh: `正確運用同底相除 $\\frac{a^r}{a^s} = a^{r-s}$ 或負指數定律 $a^{-k} = \\frac{1}{a^k}$`, en: `Apply quotient law $\\frac{a^r}{a^s} = a^{r-s}$ or negative index law $a^{-k} = \\frac{1}{a^k}$` },
        { code: "1A", pts: 1, zh: `正確答案（以正指數表示）：$${ans}$`, en: `Correct answer with positive indices: $${ans}$` }
      ]
    };
  }

  // 2. Change of Subject (3 marks)
  function genSubject(rng, qnum) {
    const [subj, other] = rng.pick([["a", "b"], ["x", "y"], ["p", "q"], ["h", "k"]]);
    const k = rng.int(2, 5);
    const m = rng.int(2, 6);
    let c = rng.int(2, 5);
    if (c === m) c = m + 1;
    const d = rng.int(1, 6);
    // Formula: (k*subj + m*other) / c = other - d  OR  (k*subj - d) / (subj + other) = c (avoid zero denom)
    const variant = rng.int(0, 1);
    if (variant === 0) {
      // (k*subj + m*other) / c = subj + d  -> k*subj + m*other = c*subj + c*d -> (k - c)*subj = c*d - m*other
      const A = rng.int(2, 5);
      const B = rng.int(2, 6);
      const C = rng.int(A + 1, A + 4); // so C - A > 0
      const D = rng.int(1, 5);
      const diff = C - A;
      const formula = `\\dfrac{${A}${subj} + ${B}${other}}{${C}} = ${subj} - ${D}`;
      const numStr = `${B}${other} + ${C * D}`;
      const ans = diff === 1 ? `${subj} = ${numStr}` : `${subj} = \\dfrac{${numStr}}{${diff}}`;
      return {
        id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "subject", marks: 3, status: "generated",
        question_zh: `令 $${subj}$ 成為公式 $${formula}$ 的主項。`,
        question_en: `Make $${subj}$ the subject of the formula $${formula}$.`,
        svg: "",
        solution_zh: `$$\\begin{aligned}${formula} \\\\ ${A}${subj} + ${B}${other} &= ${C}(${subj} - ${D}) \\\\ ${A}${subj} + ${B}${other} &= ${C}${subj} - ${C * D} \\\\ ${B}${other} + ${C * D} &= ${diff === 1 ? "" : diff}${subj} \\\\ ${ans}\\end{aligned}$$`,
        solution_en: `$$\\begin{aligned}${formula} \\\\ ${A}${subj} + ${B}${other} &= ${C}(${subj} - ${D}) \\\\ ${A}${subj} + ${B}${other} &= ${C}${subj} - ${C * D} \\\\ ${B}${other} + ${C * D} &= ${diff === 1 ? "" : diff}${subj} \\\\ ${ans}\\end{aligned}$$`,
        rubric: [
          { code: "1M", pts: 1, zh: `去分母並展開：$${A}${subj} + ${B}${other} = ${C}${subj} - ${C * D}$`, en: `Clear fraction & expand: $${A}${subj} + ${B}${other} = ${C}${subj} - ${C * D}$` },
          { code: "1M", pts: 1, zh: `將含有 $${subj}$ 的項移至等號同一邊`, en: `Group all terms containing $${subj}$ on one side` },
          { code: "1A", pts: 1, zh: `正確主項答案 $${ans}$（或等價形式）`, en: `Correct subject $${ans}$ (or equivalent)` }
        ]
      };
    } else {
      // A(subj + B*other) = C*subj + D*other, C > A
      const A = rng.int(2, 4);
      const B = rng.int(2, 5);
      const C = rng.int(A + 2, A + 5);
      const D = rng.int(1, 5);
      const diff = C - A;
      const rhsOther = A * B - D; // > 0 since A*B >= 4, ensure > 0
      const safeD = Math.min(D, A * B - 1);
      const coeffOther = A * B - safeD;
      const formula = `${A}(${subj} + ${B}${other}) = ${C}${subj} + ${safeD === 1 ? "" : safeD}${other}`;
      const ans = `${subj} = ${fracLatex(coeffOther, diff)}${other}`;
      return {
        id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "subject", marks: 3, status: "generated",
        question_zh: `令 $${subj}$ 成為公式 $${formula}$ 的主項。`,
        question_en: `Make $${subj}$ the subject of the formula $${formula}$.`,
        svg: "",
        solution_zh: `$$\\begin{aligned}${formula} \\\\ ${A}${subj} + ${A * B}${other} &= ${C}${subj} + ${safeD === 1 ? "" : safeD}${other} \\\\ ${coeffOther}${other} &= ${diff}${subj} \\\\ ${ans}\\end{aligned}$$`,
        solution_en: `$$\\begin{aligned}${formula} \\\\ ${A}${subj} + ${A * B}${other} &= ${C}${subj} + ${safeD === 1 ? "" : safeD}${other} \\\\ ${coeffOther}${other} &= ${diff}${subj} \\\\ ${ans}\\end{aligned}$$`,
        rubric: [
          { code: "1M", pts: 1, zh: `正確展開括號得 $${A}${subj} + ${A * B}${other} = ${C}${subj} + ${safeD === 1 ? "" : safeD}${other}$`, en: `Expand bracket: $${A}${subj} + ${A * B}${other} = ${C}${subj} + ${safeD === 1 ? "" : safeD}${other}$` },
          { code: "1M", pts: 1, zh: `將 $${subj}$ 項移至同一邊得 $${diff}${subj} = ${coeffOther}${other}$`, en: `Collect $${subj}$ terms on one side: $${diff}${subj} = ${coeffOther}${other}$` },
          { code: "1A", pts: 1, zh: `正確答案 $${ans}$`, en: `Correct answer $${ans}$` }
        ]
      };
    }
  }

  // 3. Algebraic Fractions (3 marks)
  function genAlgFrac(rng, qnum) {
    const v = rng.pick(["x", "k", "m"]);
    const a = rng.int(2, 5);
    const b = rng.int(1, 4);
    const p = rng.int(1, 3);
    let q = rng.int(2, 6);
    const r = rng.int(1, 3);
    let s = rng.int(2, 6);
    // Avoid proportional denominators (p*v + q) vs (r*v - s) -> opposite signs guarantee non-proportional!
    // Expression: a/(p*v + q) - b/(r*v - s)
    const numV = a * r - b * p;
    const numC = -a * s - b * q;
    const pStr = p === 1 ? "" : String(p);
    const rStr = r === 1 ? "" : String(r);
    const expr = `\\dfrac{${a}}{${pStr}${v} + ${q}} - \\dfrac{${b}}{${rStr}${v} - ${s}}`;
    const numExpr = (numV === 0 ? `${numC}` : `${signedTerm(numV, v, true)}${signedTerm(numC, "", false)}`).trim();
    const ans = `\\dfrac{${numExpr}}{(${pStr}${v} + ${q})(${rStr}${v} - ${s})}`;

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "alg_frac", marks: 3, status: "generated",
      question_zh: `化簡 $${expr}$。`,
      question_en: `Simplify $${expr}$.`,
      svg: "",
      solution_zh: `$$\\begin{aligned}${expr} &= \\dfrac{${a}(${rStr}${v} - ${s}) - ${b}(${pStr}${v} + ${q})}{(${pStr}${v} + ${q})(${rStr}${v} - ${s})} \\\\ &= \\dfrac{${a * r}${v} - ${a * s} - ${b * p}${v} - ${b * q}}{(${pStr}${v} + ${q})(${rStr}${v} - ${s})} \\\\ &= ${ans}\\end{aligned}$$`,
      solution_en: `$$\\begin{aligned}${expr} &= \\dfrac{${a}(${rStr}${v} - ${s}) - ${b}(${pStr}${v} + ${q})}{(${pStr}${v} + ${q})(${rStr}${v} - ${s})} \\\\ &= \\dfrac{${a * r}${v} - ${a * s} - ${b * p}${v} - ${b * q}}{(${pStr}${v} + ${q})(${rStr}${v} - ${s})} \\\\ &= ${ans}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `正確通分（公分母 $(${pStr}${v}+${q})(${rStr}${v}-${s})$）`, en: `Correct common denominator $(${pStr}${v}+${q})(${rStr}${v}-${s})$` },
        { code: "1M", pts: 1, zh: `正確展開分子並處理負號`, en: `Expand numerator correctly including minus sign` },
        { code: "1A", pts: 1, zh: `正確化簡答案 $${ans}$`, en: `Correct simplified answer $${ans}$` }
      ]
    };
  }

  // 4. Factorization (4 marks)
  function genFactorization(rng, qnum) {
    // Part (a): (ax + by)(cx - dy) or perfect square (ax - by)^2; Part (b): part(a) + k(ax - by) or diff of squares!
    // Guaranteed clean 4-mark HKDSE pattern:
    // (a) p*x^2 + (p*r - q)*x*y - q*r*y^2 = (p*x - q*y)(x + r*y)  [choose p=2..4, q=1..5 (gcd(p,q)=1), r=2..5]
    // (b) part(a) - k*p*x + k*q*y = (p*x - q*y)(x + r*y - k)
    const p = rng.pick([2, 3, 4]);
    const qChoices = [1, 2, 3, 5].filter((x) => gcd(p, x) === 1);
    const q = rng.pick(qChoices);
    const r = rng.int(2, 5);
    const k = rng.int(3, 8);
    const mid = p * r - q; // guaranteed > 0 since p>=2, r>=2 -> p*r >= 4, wait if p=2,r=2,q=5 -> -1 ok!
    const last = -q * r;
    const partA = `${p}x^2 ${signedTerm(mid, "xy", false)} ${signedTerm(last, "y^2", false)}`;
    const extraX = -k * p;
    const extraY = k * q;
    const partB = `${partA} ${signedTerm(extraX, "x", false)} ${signedTerm(extraY, "y", false)}`;
    const f1 = `${p}x - ${q === 1 ? "" : q}y`;
    const f2 = `x + ${r}y`;
    const ansA = `(${f1})(${f2})`;
    const ansB = `(${f1})(${f2} - ${k})`;

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "factorization", marks: 4, status: "generated",
      question_zh: `因式分解\n(a) $${partA}$，\n(b) $${partB}$。`,
      question_en: `Factorize\n(a) $${partA}$,\n(b) $${partB}$.`,
      svg: "",
      solution_zh: `(a) $${partA} = ${ansA}$\n\n(b) $$\\begin{aligned}${partB} &= ${ansA} - ${k}(${f1}) \\\\ &= ${ansB}\\end{aligned}$$`,
      solution_en: `(a) $${partA} = ${ansA}$\n\n(b) $$\\begin{aligned}${partB} &= ${ansA} - ${k}(${f1}) \\\\ &= ${ansB}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 正確運用十字相乘法分解二次式`, en: `(a) Correct cross-method factorization` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${ansA}$`, en: `(a) Correct answer $${ansA}$` },
        { code: "1M", pts: 1, zh: `(b) 承接利用 (a) 的結果並抽出公因式 $(${f1})$`, en: `(b) Reuse result of (a) and factor out $(${f1})$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${ansB}$`, en: `(b) Correct answer $${ansB}$` }
      ]
    };
  }

  // 5. Compound Inequality (4 marks)
  function genInequality(rng, qnum) {
    // Construct (A*x + B)/D > C*(x - E)  and  F*x - G <= 0  (or "or" variant!)
    // Ensure clean solution:
    // First ineq: (p*x + b)/d <= q*x + e  -> pick target bound x > L (non-integer or clean fraction)
    // Let's make an "and" compound inequality:
    // Ineq 1: (a*x + b)/d > c*(x - 1)  where c*d > a  => (c*d - a)*x < b + c*d
    const d = rng.pick([2, 3, 4, 5]);
    const c = rng.int(2, 3);
    const a = rng.int(1, c * d - 2);
    const coeff1 = c * d - a; // >= 2
    const targetMaxInt = rng.int(4, 8);
    // Want (b + c*d) / coeff1 to lie in (targetMaxInt, targetMaxInt + 1) -> non-integer!
    const rem = rng.int(1, coeff1 - 1);
    const rhsNum = targetMaxInt * coeff1 + rem;
    const b = rhsNum - c * d;
    const bound1Frac = fracLatex(rhsNum, coeff1);
    const bound1Dec = (rhsNum / coeff1).toFixed(2);

    // Ineq 2: k*x + m >= 0  -> x >= L2 where L2 is negative or 1..2 so positive integers are clean
    const k = rng.int(2, 5);
    const L2 = rng.pick([-2, -1, 0, 1, 2]);
    const m = -k * L2;
    const ineq1 = `\\dfrac{${a === 1 ? "" : a}x ${signedTerm(b, "", false)}}{${d}} > ${c}(x - 1)`;
    const ineq2 = `${k}x ${signedTerm(m, "", false)} \\ge 0`;

    // Positive integers satisfying L2 <= x < rhsNum/coeff1
    const startPos = Math.max(1, L2);
    const posInts = [];
    for (let z = startPos; z <= targetMaxInt; z++) posInts.push(z);
    const countPos = posInts.length;

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "inequality", marks: 4, status: "generated",
      question_zh: `(a) 求同時滿足 $${ineq1}$ 及 $${ineq2}$ 的 $x$ 值的範圍。\n(b) 有多少個正整數同時滿足 (a) 的不等式？`,
      question_en: `(a) Find the range of values of $x$ which satisfy both $${ineq1}$ and $${ineq2}$.\n(b) How many positive integers satisfy both inequalities in (a)?`,
      svg: "",
      solution_zh: `(a) 解第一條不等式：\n$$\\begin{aligned}${ineq1} \\\\ ${a === 1 ? "" : a}x ${signedTerm(b, "", false)} &> ${c * d}x - ${c * d} \\\\ ${coeff1}x &< ${rhsNum} \\\\ x &< ${bound1Frac} \\;(\\approx ${bound1Dec})\\end{aligned}$$\n解第二條不等式：$${ineq2} \\implies x \\ge ${L2}$。\n因此，所求 $x$ 值的範圍為 $${L2} \\le x < ${bound1Frac}$。\n\n(b) 滿足條件的正整數為 $${posInts.join(", ")}$，共有 $${countPos}$ 個。`,
      solution_en: `(a) Solving the first inequality:\n$$\\begin{aligned}${ineq1} \\\\ ${a === 1 ? "" : a}x ${signedTerm(b, "", false)} &> ${c * d}x - ${c * d} \\\\ ${coeff1}x &< ${rhsNum} \\\\ x &< ${bound1Frac} \\;(\\approx ${bound1Dec})\\end{aligned}$$\nSolving the second inequality: $${ineq2} \\implies x \\ge ${L2}$.\nThus, the required range is $${L2} \\le x < ${bound1Frac}$.\n\n(b) The positive integers are $${posInts.join(", ")}$, so there are $${countPos}$ positive integers.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 正確解出第一條不等式 $x < ${bound1Frac}$`, en: `(a) Correctly solve 1st inequality $x < ${bound1Frac}$` },
        { code: "1A", pts: 1, zh: `(a) 正確解出第二條不等式 $x \\ge ${L2}$`, en: `(a) Correctly solve 2nd inequality $x \\ge ${L2}$` },
        { code: "1M", pts: 1, zh: `(a) 正確取交集合併為 $${L2} \\le x < ${bound1Frac}$`, en: `(a) Correctly take intersection $${L2} \\le x < ${bound1Frac}$` },
        { code: "1A", pts: 1, zh: `(b) 正確正整數個數：$${countPos}$`, en: `(b) Correct number of positive integers: $${countPos}$` }
      ]
    };
  }

  // 6. Simultaneous Equations (4 marks)
  function genSimultaneous(rng, qnum) {
    const scenarios = [
      { itemA_zh: "原子筆", itemB_zh: "螢光筆", itemA_en: "ballpoint pens", itemB_en: "highlighters", uA_zh: "支", uB_zh: "支" },
      { itemA_zh: "成人門票", itemB_zh: "小童門票", itemA_en: "adult tickets", itemB_en: "child tickets", uA_zh: "張", uB_zh: "張" },
      { itemA_zh: "蘋果", itemB_zh: "橙", itemA_en: "apples", itemB_en: "oranges", uA_zh: "個", uB_zh: "個" }
    ];
    const sc = rng.pick(scenarios);
    const x = rng.int(12, 32); // qty A
    const diff = rng.int(4, 14);
    const y = x + diff;        // qty B (more than A by diff)
    const pA = rng.int(8, 18);
    const pB = rng.int(5, pA - 2);
    const totalCost = pA * x + pB * y;
    const totalQty = x + y;

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "simultaneous", marks: 4, status: "generated",
      question_zh: `某商店售賣${sc.itemA_zh}及${sc.itemB_zh}，每${sc.uA_zh}${sc.itemA_zh}及每${sc.uB_zh}${sc.itemB_zh}的售價分別為 $\\$${pA}$ 及 $\\$${pB}$。已知該商店共售出 $${totalQty}$ ${sc.uA_zh}${sc.itemA_zh}和${sc.itemB_zh}，總收入為 $\\$${totalCost}$。求售出${sc.itemA_zh}的數目。`,
      question_en: `A shop sells ${sc.itemA_en} and ${sc.itemB_en} at $\\$${pA}$ and $\\$${pB}$ each respectively. It is given that a total of $${totalQty}$ ${sc.itemA_en} and ${sc.itemB_en} are sold for a total revenue of $\\$${totalCost}$. Find the number of ${sc.itemA_en} sold.`,
      svg: "",
      solution_zh: `設 $x$ 及 $y$ 分別為售出${sc.itemA_zh}及${sc.itemB_zh}的數目。\n$$\\begin{cases} x + y = ${totalQty} \\quad \\cdots (1) \\\\ ${pA}x + ${pB}y = ${totalCost} \\quad \\cdots (2) \\end{cases}$$\n由 $(1)$ 得 $y = ${totalQty} - x$，代入 $(2)$：\n$$\\begin{aligned}${pA}x + ${pB}(${totalQty} - x) &= ${totalCost} \\\\ ${pA - pB}x &= ${totalCost - pB * totalQty} \\\\ x &= ${x}\\end{aligned}$$\n因此，售出${sc.itemA_zh}的數目為 $${x}$。`,
      solution_en: `Let $x$ and $y$ be the numbers of ${sc.itemA_en} and ${sc.itemB_en} sold respectively.\n$$\\begin{cases} x + y = ${totalQty} \\quad \\cdots (1) \\\\ ${pA}x + ${pB}y = ${totalCost} \\quad \\cdots (2) \\end{cases}$$\nFrom $(1)$, $y = ${totalQty} - x$. Substituting into $(2)$:\n$$\\begin{aligned}${pA}x + ${pB}(${totalQty} - x) &= ${totalCost} \\\\ ${pA - pB}x &= ${totalCost - pB * totalQty} \\\\ x &= ${x}\\end{aligned}$$\nThus, the number of ${sc.itemA_en} sold is $${x}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `正確列出第一條方程 $x + y = ${totalQty}$（未定義變數可扣 $pp\\text{-}1$）`, en: `Formulate 1st equation $x + y = ${totalQty}$ ($pp\\text{-}1$ if undefined)` },
        { code: "1A", pts: 1, zh: `正確列出第二條方程 $${pA}x + ${pB}y = ${totalCost}$`, en: `Formulate 2nd equation $${pA}x + ${pB}y = ${totalCost}$` },
        { code: "1M", pts: 1, zh: `正確運用代入法或消元法解聯立方程`, en: `Correctly solve via substitution or elimination` },
        { code: "1A", pts: 1, zh: `正確答案 $${x}$`, en: `Correct answer $${x}$` }
      ]
    };
  }

  // 7. Percentages (4 marks)
  function genPercentages(rng, qnum) {
    const items = [
      { zh: "計算機", en: "calculator" },
      { zh: "背囊", en: "backpack" },
      { zh: "運動鞋", en: "pair of sports shoes" },
      { zh: "手錶", en: "watch" }
    ];
    const item = rng.pick(items);
    const cost = rng.pick([160, 200, 240, 250, 300, 320, 400, 500]);
    const markupPct = rng.pick([40, 50, 60, 75, 80]);
    const mp = Math.round(cost * (1 + markupPct / 100));
    const discPct = rng.pick([15, 20, 25, 30, 35]);
    const sp = Math.round(mp * (1 - discPct / 100));
    const profit = sp - cost;
    const profitPct = Math.round((profit / cost) * 1000) / 10;
    const isProfit = profit > 0;
    const threshold = rng.pick([5, 10, 15, 20]);
    const claimAgree = profitPct > threshold;

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "percentages", marks: 4, status: "generated",
      question_zh: `一件${item.zh}的成本為 $\\$${cost}$。現把該${item.zh}按高於成本 $${markupPct}\\%$ 標價，然後以 $${discPct}\\%$ 折扣售出。\n(a) 求該${item.zh}的售價。\n(b) 店主宣稱售出該${item.zh}的盈利百分率大於 $${threshold}\\%$。你是否同意？試解釋你的答案。`,
      question_en: `The cost of a ${item.en} is $\\$${cost}$. The ${item.en} is marked at $${markupPct}\\%$ above its cost and then sold at a discount of $${discPct}\\%$.\n(a) Find the selling price of the ${item.en}.\n(b) The shopkeeper claims that the percentage profit of selling the ${item.en} is greater than $${threshold}\\%$. Do you agree? Explain your answer.`,
      svg: "",
      solution_zh: `(a) 標價 $= ${cost}(1 + ${markupPct}\\%) = \\$${mp}$\n售價 $= ${mp}(1 - ${discPct}\\%) = \\$${sp}$\n\n(b) 盈利百分率\n$$= \\dfrac{${sp} - ${cost}}{${cost}} \\times 100\\% = ${profitPct}\\%$$\n由於 $${profitPct}\\% ${claimAgree ? ">" : "\\le"} ${threshold}\\%$，因此，${claimAgree ? "同意" : "不同意"}該宣稱。`,
      solution_en: `(a) Marked price $= ${cost}(1 + ${markupPct}\\%) = \\$${mp}$\nSelling price $= ${mp}(1 - ${discPct}\\%) = \\$${sp}$\n\n(b) Percentage profit\n$$= \\dfrac{${sp} - ${cost}}{${cost}} \\times 100\\% = ${profitPct}\\%$$\nSince $${profitPct}\\% ${claimAgree ? ">" : "\\le"} ${threshold}\\%$, I ${claimAgree ? "agree" : "disagree"} with the claim.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 正確計算標價與折扣列式 $${cost}(1 + ${markupPct}\\%)(1 - ${discPct}\\%)$`, en: `(a) Correct expression $${cost}(1 + ${markupPct}\\%)(1 - ${discPct}\\%)$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $\\$${sp}$（漏單位可扣 $u\\text{-}1$）`, en: `(a) Correct answer $\\$${sp}$ ($u\\text{-}1$ if unit omitted)` },
        { code: "1M", pts: 1, zh: `(b) 計算盈利百分率 $\\dfrac{${sp} - ${cost}}{${cost}} \\times 100\\% = ${profitPct}\\%$`, en: `(b) Compute percentage profit $\\dfrac{${sp} - ${cost}}{${cost}} \\times 100\\% = ${profitPct}\\%$` },
        { code: "1A", pts: 1, zh: `(b) 正確結論：${claimAgree ? "同意" : "不同意"}該宣稱（必須顯示比較理由）`, en: `(b) Correct conclusion: ${claimAgree ? "agree" : "disagree"} with valid reason` }
      ]
    };
  }

  // 8. Coordinate Geometry & Transformation (3 marks — Rectangular Coordinates ONLY; Polar Coordinates removed from DSE syllabus)
  function genCoordGeo(rng, qnum) {
    // Point P(x0, y0) rotated 90° anticlockwise about O -> Q(-y0, x0); R = P translated horizontally/vertically
    // Then check if PQ is perpendicular to OQ or find slope/distance cleanly!
    const x0 = rng.int(2, 6);
    const y0 = rng.int(1, 5);
    const rot = rng.pick([90, 270]); // 90° ACW -> (-y0, x0), 270° ACW (90° CW) -> (y0, -x0)
    const qx = rot === 90 ? -y0 : y0;
    const qy = rot === 90 ? x0 : -x0;
    const shift = rng.int(2, 5);
    const rx = qx;
    const ry = qy + shift; // wait: let's ask for slope of PQ and check if OP ⊥ OQ!
    // Even cleaner HKDSE style: P(x0, y0) is rotated 90° ACW/CW about O to Q, and reflected across x-axis to R!
    // (a) Write down coordinates of Q and R. (2A)
    // (b) Find slope of QR / Prove OP ⊥ OQ. Let's ask: Are P, Q, R collinear? Or is PQ ⊥ PR?
    // Let's make a crisp 3-mark question:
    // P(x0, -y0) -> translated left by h to Q, rotated 90° anticlockwise about O to R -> prove OQ ⊥ OR!
    const px = rng.int(3, 8);
    const py = -rng.int(2, 6);
    const h = rng.int(1, px - 1);
    const Qx = px - h; // > 0
    const Qy = py;     // < 0
    const Rx = -Qy;    // > 0
    const Ry = Qx;     // > 0
    const mOQ = fracLatex(Qy, Qx);
    const mOR = fracLatex(Ry, Rx);

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "coord_geo", marks: 3, status: "generated",
      question_zh: `點 $P(${px}, ${py})$ 向左平移 $${h}$ 單位至點 $Q$。然後點 $Q$ 繞原點 $O$ 逆時針方向旋轉 $90^\\circ$ 至點 $R$。\n(a) 寫出 $Q$ 及 $R$ 的坐標。\n(b) 證明 $OQ$ 垂直於 $OR$。`,
      question_en: `The point $P(${px}, ${py})$ is translated leftwards by $${h}$ units to the point $Q$. Then $Q$ is rotated anticlockwise about the origin $O$ through $90^\\circ$ to the point $R$.\n(a) Write down the coordinates of $Q$ and $R$.\n(b) Prove that $OQ$ is perpendicular to $OR$.`,
      svg: "",
      solution_zh: `(a) $Q = (${px} - ${h}, ${py}) = (${Qx}, ${Qy})$\n$R = (${Rx}, ${Ry})$\n\n(b) $OQ$ 的斜率 $= \\dfrac{${Qy} - 0}{${Qx} - 0} = ${mOQ}$\n$OR$ 的斜率 $= \\dfrac{${Ry} - 0}{${Rx} - 0} = ${mOR}$\n由於 $\\left(${mOQ}\\right)\\left(${mOR}\\right) = -1$，因此 $OQ \\perp OR$。`,
      solution_en: `(a) $Q = (${px} - ${h}, ${py}) = (${Qx}, ${Qy})$\n$R = (${Rx}, ${Ry})$\n\n(b) Slope of $OQ = \\dfrac{${Qy} - 0}{${Qx} - 0} = ${mOQ}$\nSlope of $OR = \\dfrac{${Ry} - 0}{${Rx} - 0} = ${mOR}$\nSince $\\left(${mOQ}\\right)\\left(${mOR}\\right) = -1$, we have $OQ \\perp OR$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 正確得出 $Q(${Qx}, ${Qy})$`, en: `(a) Correct coordinates $Q(${Qx}, ${Qy})$` },
        { code: "1A", pts: 1, zh: `(a) 正確得出 $R(${Rx}, ${Ry})$`, en: `(a) Correct coordinates $R(${Rx}, ${Ry})$` },
        { code: "1A", pts: 1, zh: `(b) 計算兩直線斜率並驗證乘積為 $-1$（必須顯示步驟）`, en: `(b) Compute both slopes and show product $= -1$ (with steps)` }
      ]
    };
  }

  // 9. Plane Geometry (5 marks, with dynamic SVG!)
  function genPlaneGeo(rng, qnum) {
    // Intersecting chords in a circle with Pythagorean triple (3k,4k,5k) or (5k,12k,13k) or (8k,15k,17k)
    const triple = rng.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
    const scale = rng.pick([1, 2]);
    const AE = triple[0] * scale;
    const BE = triple[1] * scale;
    const AB = triple[2] * scale;
    const ratio = rng.pick([2, 3]);
    // Make DE = AE * ratio (Wait: similar triangles AED ~ BEC => AE/BE = DE/CE => let CE = BE * m / n)
    // Choose m so DE and CE are clean integers: AE/BE = DE/CE => pick factor f: DE = AE * f? No, AE/BE = DE/CE => DE = k2*AE? Wait: if AED ~ BEC, AE/BE = DE/CE => AE*CE = BE*DE!
    // Check: if DE = factor * BE and CE = factor * AE? No, AE/BE = DE/CE -> DE/AE = CE/BE = r! Let's check:
    // AE = 6, BE = 8, DE = 15, CE = 20 -> AE/BE = 6/8 = 3/4, DE/CE = 15/20 = 3/4!
    // So set DE = triple[0] * scale2, CE = triple[1] * scale2 (with scale2 != scale)!
    const scale2 = scale === 1 ? rng.pick([2, 3]) : rng.pick([3, 4]);
    const DE = triple[0] * scale2;
    const CE = triple[1] * scale2;
    const isPerp = rng.pick([true, true, false]);
    const givenAB = isPerp ? AB : AB + 1;
    const sumSq = AE * AE + BE * BE;
    const abSq = givenAB * givenAB;

    const svg = `<svg viewBox='0 0 260 220' class='q-svg'><circle cx='130' cy='110' r='82' fill='none' stroke='#1e293b' stroke-width='1.8'/><polygon points='62,64 114,30 211,118 92,183' fill='none' stroke='#1e293b' stroke-width='1.6'/><line x1='62' y1='64' x2='211' y2='118' stroke='#0369a1' stroke-width='1.6'/><line x1='114' y1='30' x2='92' y2='183' stroke='#0369a1' stroke-width='1.6'/><text x='48' y='66' font-size='14' font-style='italic' fill='#0f172a'>A</text><text x='114' y='22' font-size='14' font-style='italic' fill='#0f172a'>B</text><text x='218' y='124' font-size='14' font-style='italic' fill='#0f172a'>C</text><text x='80' y='198' font-size='14' font-style='italic' fill='#0f172a'>D</text><text x='114' y='98' font-size='14' font-style='italic' fill='#0369a1'>E</text></svg>`;

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "plane_geo", marks: 5, status: "generated",
      question_zh: `圖中，$AB$、$BC$、$CD$ 及 $AD$ 均為圓的弦。$AC$ 與 $BD$ 相交於 $E$。已知 $BE = ${BE}\\text{ cm}$、$CE = ${CE}\\text{ cm}$ 及 $DE = ${DE}\\text{ cm}$。\n(a) 寫出圖中的一對相似三角形，並求 $AE$。\n(b) 假定 $AB = ${givenAB}\\text{ cm}$。$AC$ 與 $BD$ 是否互相垂直？試解釋你的答案。`,
      question_en: `In the figure, $AB$, $BC$, $CD$ and $AD$ are chords of the circle. $AC$ and $BD$ intersect at $E$. It is given that $BE = ${BE}\\text{ cm}$, $CE = ${CE}\\text{ cm}$ and $DE = ${DE}\\text{ cm}$.\n(a) Write down a pair of similar triangles in the figure. Also find $AE$.\n(b) Suppose that $AB = ${givenAB}\\text{ cm}$. Are $AC$ and $BD$ perpendicular to each other? Explain your answer.`,
      svg,
      solution_zh: `(a) $\\triangle AED \\sim \\triangle BEC$（或 $\\triangle AEB \\sim \\triangle DEC$）\n$$\\dfrac{AE}{BE} = \\dfrac{DE}{CE} \\implies \\dfrac{AE}{${BE}} = \\dfrac{${DE}}{${CE}} \\implies AE = ${AE}\\text{ cm}$$\n\n(b) $$AE^2 + BE^2 = ${AE}^2 + ${BE}^2 = ${sumSq}$$\n$$AB^2 = ${givenAB}^2 = ${abSq}$$\n由於 $AE^2 + BE^2 ${isPerp ? "=" : "\\neq"} AB^2$，${isPerp ? "由畢氏定理的逆定理，$\\angle AEB = 90^\\circ$，" : ""}因此 $AC$ 與 $BD$ ${isPerp ? "互相垂直" : "並不互相垂直"}。`,
      solution_en: `(a) $\\triangle AED \\sim \\triangle BEC$ (or $\\triangle AEB \\sim \\triangle DEC$)\n$$\\dfrac{AE}{BE} = \\dfrac{DE}{CE} \\implies \\dfrac{AE}{${BE}} = \\dfrac{${DE}}{${CE}} \\implies AE = ${AE}\\text{ cm}$$\n\n(b) $$AE^2 + BE^2 = ${AE}^2 + ${BE}^2 = ${sumSq}$$\n$$AB^2 = ${givenAB}^2 = ${abSq}$$\nSince $AE^2 + BE^2 ${isPerp ? "=" : "\\neq"} AB^2$, $AC$ and $BD$ are ${isPerp ? "perpendicular" : "not perpendicular"} to each other.`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 正確寫出相似三角形 $\\triangle AED \\sim \\triangle BEC$（或 $\\triangle AEB \\sim \\triangle DEC$）`, en: `(a) Correctly state $\\triangle AED \\sim \\triangle BEC$ (or $\\triangle AEB \\sim \\triangle DEC$)` },
        { code: "1M", pts: 1, zh: `(a) 正確列出對應邊比例式 $\\dfrac{AE}{${BE}} = \\dfrac{${DE}}{${CE}}$`, en: `(a) Correct ratio of corresponding sides $\\dfrac{AE}{${BE}} = \\dfrac{${DE}}{${CE}}$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $AE = ${AE}\\text{ cm}$（漏單位扣 $u\\text{-}1$）`, en: `(a) Correct answer $AE = ${AE}\\text{ cm}$ ($u\\text{-}1$ if unit omitted)` },
        { code: "1M", pts: 1, zh: `(b) 計算並比較 $AE^2 + BE^2 = ${sumSq}$ 與 $AB^2 = ${abSq}$`, en: `(b) Compute and compare $AE^2 + BE^2 = ${sumSq}$ and $AB^2 = ${abSq}$` },
        { code: "1A", pts: 1, zh: `(b) 正確結論：$AC$ 與 $BD$ ${isPerp ? "互相垂直" : "不互相垂直"}（必須顯示理由）`, en: `(b) Correct conclusion: ${isPerp ? "perpendicular" : "not perpendicular"} (with reason)` }
      ]
    };
  }

  // 10. Statistics + Basic Probability (5 marks, with dynamic SVG frequency table!)
  function genStatistics(rng, qnum) {
    // Frequency table for values 0, 1, 2, 3, 4 with frequencies f0..f4 summing to clean total N = 20 or 25 or 40
    const N = 20;
    const f0 = rng.int(2, 4);
    const f1 = rng.int(3, 6);
    const f2 = rng.int(4, 6);
    const f3 = rng.int(3, 5);
    const f4 = N - (f0 + f1 + f2 + f3);
    // Ensure f4 >= 1
    const freqs = [f0, f1, f2, f3, f4 < 1 ? 1 : f4];
    const totalN = freqs.reduce((a, b) => a + b, 0);

    // Exact Mean
    let sumFx = 0;
    const expanded = [];
    for (let v = 0; v < freqs.length; v++) {
      sumFx += v * freqs[v];
      for (let c = 0; c < freqs[v]; c++) expanded.push(v);
    }
    const meanExact = fracLatex(sumFx, totalN);
    const meanDec = (sumFx / totalN).toFixed(2);
    // Exact Median
    const midIdx = Math.floor(totalN / 2);
    const median = totalN % 2 === 1 ? expanded[midIdx] : (expanded[midIdx - 1] + expanded[midIdx]) / 2;
    // Standard deviation (population)
    const meanNum = sumFx / totalN;
    const variance = expanded.reduce((s, x) => s + (x - meanNum) * (x - meanNum), 0) / totalN;
    const sd3sf = Number(Math.sqrt(variance).toPrecision(3));
    // Probability: randomly select 1 student -> P(value >= 3)
    const fav = freqs[3] + freqs[4];
    const probAns = fracLatex(fav, totalN);

    const svg = `<svg viewBox='0 0 440 88' class='q-svg'><rect x='10' y='8' width='420' height='72' fill='#ffffff' stroke='#1e293b' stroke-width='1.5'/><line x1='10' y1='44' x2='430' y2='44' stroke='#1e293b' stroke-width='1.5'/><line x1='180' y1='8' x2='180' y2='80' stroke='#1e293b' stroke-width='1.5'/><line x1='230' y1='8' x2='230' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='280' y1='8' x2='280' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='330' y1='8' x2='330' y2='80' stroke='#cbd5e1' stroke-width='1'/><line x1='380' y1='8' x2='380' y2='80' stroke='#cbd5e1' stroke-width='1'/><text x='95' y='31' text-anchor='middle' font-size='12' font-weight='700' fill='#0f172a'>數目 / Number</text><text x='95' y='67' text-anchor='middle' font-size='12' font-weight='700' fill='#0f172a'>學生人數 / Students</text><text x='205' y='31' text-anchor='middle' font-size='13' fill='#0f172a'>0</text><text x='255' y='31' text-anchor='middle' font-size='13' fill='#0f172a'>1</text><text x='305' y='31' text-anchor='middle' font-size='13' fill='#0f172a'>2</text><text x='355' y='31' text-anchor='middle' font-size='13' fill='#0f172a'>3</text><text x='405' y='31' text-anchor='middle' font-size='13' fill='#0f172a'>4</text><text x='205' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[0]}</text><text x='255' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[1]}</text><text x='305' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[2]}</text><text x='355' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[3]}</text><text x='405' y='67' text-anchor='middle' font-size='13' font-weight='700' fill='#0369a1'>${freqs[4]}</text></svg>`;

    return {
      id: `RND-Q${qnum}`, year: "模擬", qnum, topicId: "statistics",
      subTopics: [{ topicId: "statistics", marks: 3 }, { topicId: "probability", marks: 2 }],
      marks: 5, status: "generated",
      question_zh: `下表顯示某班 $${totalN}$ 名學生在剛過去的週末閱讀課外書數目的分佈：\n(a) 求該分佈的平均數、中位數及標準差（準確至三位有效數字）。\n(b) 若從該班隨機選出一名學生，求該名學生閱讀至少 $3$ 本課外書的概率。`,
      question_en: `The table below shows the distribution of the numbers of leisure books read by $${totalN}$ students of a class last weekend:\n(a) Find the mean, the median and the standard deviation (correct to 3 significant figures) of the distribution.\n(b) If a student is randomly selected from the class, find the probability that the selected student read at least $3$ leisure books.`,
      svg,
      solution_zh: `(a) 平均數 $= \\dfrac{0(${freqs[0]}) + 1(${freqs[1]}) + 2(${freqs[2]}) + 3(${freqs[3]}) + 4(${freqs[4]})}{${totalN}} = ${meanExact} \\;(= ${meanDec})$\n中位數 $= ${median}$\n標準差 $\\approx ${sd3sf}$\n\n(b) 所求概率 $= \\dfrac{${freqs[3]} + ${freqs[4]}}{${totalN}} = ${probAns}$`,
      solution_en: `(a) Mean $= \\dfrac{0(${freqs[0]}) + 1(${freqs[1]}) + 2(${freqs[2]}) + 3(${freqs[3]}) + 4(${freqs[4]})}{${totalN}} = ${meanExact} \\;(= ${meanDec})$\nMedian $= ${median}$\nStandard deviation $\\approx ${sd3sf}$\n\n(b) Required probability $= \\dfrac{${freqs[3]} + ${freqs[4]}}{${totalN}} = ${probAns}$`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) 正確平均數 $${meanExact}$（或 $${meanDec}$）`, en: `(a) Correct mean $${meanExact}$ (or $${meanDec}$)` },
        { code: "1A", pts: 1, zh: `(a) 正確中位數 $${median}$`, en: `(a) Correct median $${median}$` },
        { code: "1A", pts: 1, zh: `(a) 正確標準差 $${sd3sf}$（準確至三位有效數字）`, en: `(a) Correct standard deviation $${sd3sf}$ (3 sig. fig.)` },
        { code: "1M", pts: 1, zh: `(b) 列出分子 ${freqs[3]}+${freqs[4]} 或分母 ${totalN}`, en: `(b) Numerator ${freqs[3]}+${freqs[4]} or denominator ${totalN}` },
        { code: "1A", pts: 1, zh: `(b) 正確最簡分數概率 $${probAns}$`, en: `(b) Correct simplified probability $${probAns}$` }
      ]
    };
  }

  // =========================================================================
  // MAIN PAPER BUILDERS (EXACTLY 35 MARKS)
  // =========================================================================

  function generateAlgorithmicPaper(paperCode) {
    const code = (paperCode || randomPaperCode()).toUpperCase().trim();
    const rng = createRng(code);
    // Choose either standard 2026-style [3,3,4,4,4,4,3,5,5]=35 OR alg-frac variant [3,3,4,4,4,4,3,5,5]=35
    const q2Gen = rng.next() < 0.65 ? genSubject : genAlgFrac;
    const questions = [
      genIndices(rng, 1),       // 3
      q2Gen(rng, 2),            // 3
      genFactorization(rng, 3), // 4
      genInequality(rng, 4),    // 4
      genSimultaneous(rng, 5),  // 4
      genPercentages(rng, 6),   // 4
      genCoordGeo(rng, 7),      // 3
      genPlaneGeo(rng, 8),      // 5
      genStatistics(rng, 9)     // 5
    ];
    // Total = 3 + 3 + 4 + 4 + 4 + 4 + 3 + 5 + 5 = 35 marks!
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

    // Classic HKDSE Section A(1) 35-mark slot blueprint:
    // Slot groups matching real DSE paper difficulty progression (total = 35 marks)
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
        if (!candidates.length) {
          candidates = pool.filter((q) => q.marks === slot.marks && !usedIds.has(q.id) && !usedTopics.has(q.topicId));
        }
        if (!candidates.length) {
          candidates = pool.filter((q) => q.marks === slot.marks && !usedIds.has(q.id));
        }
        if (!candidates.length) { ok = false; break; }
        const chosen = rng.pick(candidates);
        usedIds.add(chosen.id);
        usedTopics.add(chosen.topicId);
        picked.push({
          ...chosen,
          origId: chosen.id,
          origYear: chosen.year,
          origQnum: chosen.qnum,
          id: `MIX-Q${i + 1}`,
          qnum: i + 1
        });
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
    generatePastPaperMix
  };
})();
