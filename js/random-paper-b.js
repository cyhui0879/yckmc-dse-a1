/**
 * YCKMC HKDSE Paper 1 Section B Focused Random Paper & Topic Drill Generator
 * Strictly focused on the 3 high-yield target pillars:
 *   1. Probability & Combinatorics (排列與組合 / 概率) — 4 Templates
 *   2. 2D Application of Trigonometry (ONLY Sine Formula & Cosine Formula, 2D SVG) — 4 Templates
 *   3. Geometric Relationship Descriptions ONLY — 5 Official HKDSE Forms:
 *      - Perpendicular Bisector (2023 Q10a, 2024 Q17ai, 2025 Q13a)
 *      - Parallel Line (2012 Q14ai, 2020 Q14bi)
 *      - Angle Bisector (2019 Q17bi)
 *      - Collinear Points on Circle — Nearest / Farthest (2013 Q14bii1, 2017 Q13ci)
 *      - Perpendicular Segments — Greatest Area of Triangle GHP (2022 Q12bi)
 * - Complete Focused Set: 6 questions (Q15–Q20, 19 marks) covering all 3 pillars (2 of each) with Paper Code sync.
 * - Past-Paper Probability Mix: 5 official 2012–2025 Section B probability questions.
 * - Specific Topic Drill: all 3 pillars with round-robin diversity (1 / 3 / 5 / 8 questions).
 */
(function () {
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || "YCKB-10001").toUpperCase().trim();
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
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    while (b) { const t = a % b; a = b; b = t; }
    return a || 1;
  }

  function fracLatex(num, den) {
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den);
    num = Math.round(num / g);
    den = Math.round(den / g);
    if (den === 1) return String(num);
    return (num < 0 ? "-" : "") + `\\dfrac{${Math.abs(num)}}{${den}}`;
  }

  function nCr(n, r) {
    if (r < 0 || r > n) return 0;
    if (r === 0 || r === n) return 1;
    r = Math.min(r, n - r);
    let num = 1, den = 1;
    for (let i = 1; i <= r; i++) {
      num *= (n - r + i);
      den *= i;
    }
    return Math.round(num / den);
  }

  function factorial(n) {
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function nPr(n, r) {
    if (r < 0 || r > n) return 0;
    let res = 1;
    for (let i = 0; i < r; i++) res *= (n - i);
    return res;
  }

  function deg2rad(d) { return (d * Math.PI) / 180; }
  function rad2deg(r) { return (r * 180) / Math.PI; }

  function fmtSig3(val) {
    if (!isFinite(val)) return "0";
    const s = Number(val.toPrecision(3));
    // Ensure 3 sig figs display cleanly (e.g., 12.0 or 45.3)
    const abs = Math.abs(val);
    if (abs >= 100) return String(Math.round(val));
    if (abs >= 10) return val.toFixed(1);
    return val.toFixed(2);
  }

  function fmtDec(val, d = 4) {
    return Number(val).toFixed(d);
  }

  function randomPaperCode() {
    return "SECB-" + Math.floor(10000 + Math.random() * 90000);
  }

  // Fit 2D points into an SVG viewBox with comfortable padding
  function fitPointsToSvg(pts, W = 380, H = 220, pad = 38) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(([x, y]) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });
    const dx = Math.max(1e-6, maxX - minX);
    const dy = Math.max(1e-6, maxY - minY);
    const scale = Math.min((W - 2 * pad) / dx, (H - 2 * pad) / dy);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    return pts.map(([x, y]) => [
      Math.round((W / 2 + (x - cx) * scale) * 10) / 10,
      Math.round((H / 2 - (y - cy) * scale) * 10) / 10 // flip math y-up to SVG y-down
    ]);
  }

  function labelOffset(p, centroid, dist = 16) {
    const vx = p[0] - centroid[0];
    const vy = p[1] - centroid[1];
    const len = Math.hypot(vx, vy) || 1;
    return [
      Math.round((p[0] + (vx / len) * dist) * 10) / 10,
      Math.round((p[1] + (vy / len) * dist) * 10) / 10
    ];
  }

  function midLabelOffset(p1, p2, centroid, dist = 14) {
    const mx = (p1[0] + p2[0]) / 2;
    const my = (p1[1] + p2[1]) / 2;
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    // Normal vector pointing away from centroid
    let nx = -dy, ny = dx;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len; ny /= len;
    if ((mx - centroid[0]) * nx + (my - centroid[1]) * ny < 0) {
      nx = -nx; ny = -ny;
    }
    return [
      Math.round((mx + nx * dist) * 10) / 10,
      Math.round((my + ny * dist) * 10) / 10
    ];
  }

  function svgAngleArc(vertex, p1, p2, r = 22) {
    const a1 = Math.atan2(p1[1] - vertex[1], p1[0] - vertex[0]);
    const a2 = Math.atan2(p2[1] - vertex[1], p2[0] - vertex[0]);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += 2 * Math.PI;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    const sweep = diff >= 0 ? 1 : 0;
    const x1 = (vertex[0] + r * Math.cos(a1)).toFixed(1);
    const y1 = (vertex[1] + r * Math.sin(a1)).toFixed(1);
    const x2 = (vertex[0] + r * Math.cos(a2)).toFixed(1);
    const y2 = (vertex[1] + r * Math.sin(a2)).toFixed(1);
    const midA = a1 + diff / 2;
    const tx = (vertex[0] + (r + 14) * Math.cos(midA)).toFixed(1);
    const ty = (vertex[1] + (r + 14) * Math.sin(midA) + 4).toFixed(1);
    return {
      path: `<path d='M ${x1} ${y1} A ${r} ${r} 0 0 ${sweep} ${x2} ${y2}' fill='none' stroke='#0369a1' stroke-width='1.5'/>`,
      tx, ty
    };
  }

  // =========================================================================
  // PILLAR 1: PROBABILITY & COMBINATORICS (排列與組合 / 概率) — 4 Variants
  // =========================================================================

  function genProbV0(rng, qnum) {
    // Classic committee / cups selection using C_r^n + complement (4 marks)
    const contexts = [
      { zhGroup: "班會委員會", enGroup: "committee", zhA: "名男生", enA: "boys", zhB: "名女生", enB: "girls", zhItem: "名學生", enItem: "students", zhUnit: "名", enSingleA: "boy", enSingleB: "girl" },
      { zhGroup: "箱子", enGroup: "box", zhA: "隻紅杯", enA: "red cups", zhB: "隻白杯", enB: "white cups", zhItem: "隻杯", enItem: "cups", zhUnit: "隻", enSingleA: "red cup", enSingleB: "white cup" },
      { zhGroup: "袋子", enGroup: "bag", zhA: "個藍球", enA: "blue balls", zhB: "個黃球", enB: "yellow balls", zhItem: "個球", enItem: "balls", zhUnit: "個", enSingleA: "blue ball", enSingleB: "yellow ball" }
    ];
    const ctx = rng.pick(contexts);
    const nA = rng.int(6, 11);
    const nB = rng.int(4, 8);
    const tot = nA + nB;
    const k = rng.pick([4, 5]);
    const r = rng.int(2, k - 1); // exact number of A in part (a)
    const totalWays = nCr(tot, k);
    const waysA = nCr(nA, r) * nCr(nB, k - r);
    const probA = fracLatex(waysA, totalWays);
    // Part (b): at least 2 of B (complement: 0 of B or 1 of B)
    const ways0B = nCr(nA, k);
    const ways1B = nCr(nA, k - 1) * nCr(nB, 1);
    const waysAtLeast2B = totalWays - ways0B - ways1B;
    const probB = fracLatex(waysAtLeast2B, totalWays);

    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_prob_comb", marks: 4, status: "generated",
      question_zh: `某${ctx.zhGroup}內有 $${nA}$ ${ctx.zhA}及 $${nB}$ ${ctx.zhB}。現從該${ctx.zhGroup}中隨機選出 $${k}$ ${ctx.zhItem}。\n(a) 求選出恰好 $${r}$ ${ctx.zhA}的概率。（2 分）\n(b) 求選出至少 $2$ ${ctx.zhB}的概率。（2 分）`,
      question_en: `There are $${nA}$ ${ctx.enA} and $${nB}$ ${ctx.enB} in a ${ctx.enGroup}. If $${k}$ ${ctx.enItem} are randomly selected from the ${ctx.enGroup}, find the probability that\n(a) exactly $${r}$ ${ctx.enA} are selected; (2 marks)\n(b) at least $2$ ${ctx.enB} are selected. (2 marks)`,
      svg: "",
      solution_zh: `(a) 總選法數為 $C_{${k}}^{${tot}} = ${totalWays}$。\n選出恰好 $${r}$ ${ctx.zhA}及 $${k - r}$ ${ctx.zhB}的概率為：\n$$\\dfrac{C_{${r}}^{${nA}} \\times C_{${k - r}}^{${nB}}}{C_{${k}}^{${tot}}} = \\dfrac{${nCr(nA, r)} \\times ${nCr(nB, k - r)}}{${totalWays}} = ${probA}$$\n\n(b) 利用互補事件（減去選出 $0$ ${ctx.zhUnit}或 $1$ ${ctx.zhUnit}的情況）：\n$$\\begin{aligned}\\text{所求概率} &= 1 - \\dfrac{C_{${k}}^{${nA}} + C_{${k - 1}}^{${nA}} \\times C_{1}^{${nB}}}{C_{${k}}^{${tot}}} \\\\ &= 1 - \\dfrac{${ways0B} + ${ways1B}}{${totalWays}} = \\dfrac{${waysAtLeast2B}}{${totalWays}} = ${probB}\\end{aligned}$$`,
      solution_en: `(a) Total ways $= C_{${k}}^{${tot}} = ${totalWays}$.\nRequired probability:\n$$\\dfrac{C_{${r}}^{${nA}} \\times C_{${k - r}}^{${nB}}}{C_{${k}}^{${tot}}} = \\dfrac{${nCr(nA, r)} \\times ${nCr(nB, k - r)}}{${totalWays}} = ${probA}$$\n\n(b) Using complementary events (subtracting $0$ or $1$ ${ctx.enSingleB}):\n$$\\begin{aligned}\\text{Required probability} &= 1 - \\dfrac{C_{${k}}^{${nA}} + C_{${k - 1}}^{${nA}} \\times C_{1}^{${nB}}}{C_{${k}}^{${tot}}} \\\\ &= 1 - \\dfrac{${ways0B} + ${ways1B}}{${totalWays}} = \\dfrac{${waysAtLeast2B}}{${totalWays}} = ${probB}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 正確列式 $\\dfrac{C_{${r}}^{${nA}} \\cdot C_{${k - r}}^{${nB}}}{C_{${k}}^{${tot}}}$`, en: `(a) Correct expression $\\dfrac{C_{${r}}^{${nA}} \\cdot C_{${k - r}}^{${nB}}}{C_{${k}}^{${tot}}}$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${probA}$`, en: `(a) Correct answer $${probA}$` },
        { code: "1M", pts: 1, zh: `(b) 運用互補事件 $1 - P(0) - P(1)$ 或正面分類相加`, en: `(b) Use complement $1 - P(0) - P(1)$ or sum valid cases` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${probB}$`, en: `(b) Correct answer $${probB}$` }
      ]
    };
  }

  function genProbV1(rng, qnum) {
    // Queue permutations: bundling (together) & gap method (no two adjacent) (4 marks)
    const pairs = [
      { zhA: "名老師", enA: "teachers", zhB: "名學生", enB: "students" },
      { zhA: "名女生", enA: "girls", zhB: "名男生", enB: "boys" },
      { zhA: "名家長", enA: "parents", zhB: "名兒童", enB: "children" }
    ];
    const p = rng.pick(pairs);
    const nA = rng.int(5, 7);
    const nB = rng.int(3, 4); // guaranteed nB <= nA + 1
    const tot = nA + nB;
    // (a) all nB stand together: (nA + 1)! * nB! / tot!
    // Simplify directly: (nA+1)! / tot! = 1 / P(tot, nB - 1), so prob = nB! / P(tot, nB - 1)
    const numTog = factorial(nB);
    const denTog = nPr(tot, nB - 1);
    const probTog = fracLatex(numTog, denTog);

    // (b) no two of nB are adjacent: nA! * P(nA + 1, nB) / tot! = P(nA + 1, nB) / P(tot, nB)
    const numGap = nPr(nA + 1, nB);
    const denGap = nPr(tot, nB);
    const probGap = fracLatex(numGap, denGap);

    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_prob_comb", marks: 4, status: "generated",
      question_zh: `$${nA}$ ${p.zhA}及 $${nB}$ ${p.zhB}隨機排成一列拍照。\n(a) 求所有 $${nB}$ ${p.zhB}排在一起（相鄰）的概率。（2 分）\n(b) 求沒有兩${p.zhB}排在一起（全不相鄰）的概率。（2 分）`,
      question_en: `$${nA}$ ${p.enA} and $${nB}$ ${p.enB} randomly line up in a row for a photo.\n(a) Find the probability that all $${nB}$ ${p.enB} stand next to each other. (2 marks)\n(b) Find the probability that no two ${p.enB} stand next to each other. (2 marks)`,
      svg: "",
      solution_zh: `(a) 運用捆綁法，把 $${nB}$ ${p.zhB}視為一整體，連同 $${nA}$ ${p.zhA}共有 $(${nA}+1)! = ${nA + 1}!$ 種排列，組內排列有 $${nB}!$ 種：\n$$\\text{所求概率} = \\dfrac{${nA + 1}! \\times ${nB}!}{${tot}!} = \\dfrac{${numTog}}{${denTog}} = ${probTog}$$\n\n(b) 運用插空法，先排列 $${nA}$ ${p.zhA}（$${nA}!$ 種），產生 $${nA + 1}$ 個空位再插入 $${nB}$ ${p.zhB}（$P_{${nB}}^{${nA + 1}}$ 種）：\n$$\\text{所求概率} = \\dfrac{${nA}! \\times P_{${nB}}^{${nA + 1}}}{${tot}!} = \\dfrac{${numGap}}{${denGap}} = ${probGap}$$`,
      solution_en: `(a) By bundling the $${nB}$ ${p.enB} as one unit together with the $${nA}$ ${p.enA}:\n$$\\text{Required probability} = \\dfrac{${nA + 1}! \\times ${nB}!}{${tot}!} = \\dfrac{${numTog}}{${denTog}} = ${probTog}$$\n\n(b) By gap insertion, arrange the $${nA}$ ${p.enA} first ($${nA}!$ ways) to form $${nA + 1}$ gaps, then place the $${nB}$ ${p.enB} ($P_{${nB}}^{${nA + 1}}$ ways):\n$$\\text{Required probability} = \\dfrac{${nA}! \\times P_{${nB}}^{${nA + 1}}}{${tot}!} = \\dfrac{${numGap}}{${denGap}} = ${probGap}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 運用捆綁法列式 $\\dfrac{${nA + 1}! \\times ${nB}!}{${tot}!}$`, en: `(a) Bundling method $\\dfrac{${nA + 1}! \\times ${nB}!}{${tot}!}$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${probTog}$`, en: `(a) Correct answer $${probTog}$` },
        { code: "1M", pts: 1, zh: `(b) 運用插空法列式 $\\dfrac{${nA}! \\times P_{${nB}}^{${nA + 1}}}{${tot}!}$`, en: `(b) Gap method $\\dfrac{${nA}! \\times P_{${nB}}^{${nA + 1}}}{${tot}!}$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${probGap}$`, en: `(b) Correct answer $${probGap}$` }
      ]
    };
  }

  function genProbV2(rng, qnum) {
    // 3-colour drawing: all same colour vs at least 2 different colours / exactly 2 same (4 marks, like 2020 Q15 / 2025 Q15)
    const c1 = rng.int(4, 7);
    const c2 = rng.int(4, 6);
    const c3 = rng.int(3, 5);
    const tot = c1 + c2 + c3;
    const k = 3;
    const totalWays = nCr(tot, k);
    const waysAllDiff = c1 * c2 * c3;
    const probDiff = fracLatex(waysAllDiff, totalWays);
    const waysSame = nCr(c1, k) + nCr(c2, k) + nCr(c3, k);
    const waysExact2Same = totalWays - waysSame - waysAllDiff;
    const probExact2 = fracLatex(waysExact2Same, totalWays);

    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_prob_comb", marks: 4, status: "generated",
      question_zh: `某盒內有 $${c1}$ 隻白碟、$${c2}$ 隻紅碟及 $${c3}$ 隻藍碟。現從該盒中隨機同時抽出 $3$ 隻碟。\n(a) 求抽出的 $3$ 隻碟顏色全部不相同的概率。（2 分）\n(b) 求抽出的 $3$ 隻碟中恰好有 $2$ 隻顏色相同的概率。（2 分）`,
      question_en: `A box contains $${c1}$ white plates, $${c2}$ red plates, and $${c3}$ blue plates. If $3$ plates are randomly drawn from the box at the same time, find the probability that\n(a) the $3$ plates drawn are of $3$ different colours; (2 marks)\n(b) exactly $2$ of the $3$ plates drawn are of the same colour. (2 marks)`,
      svg: "",
      solution_zh: `(a) 總抽法數為 $C_{3}^{${tot}} = ${totalWays}$。\n三隻碟顏色全不相同（白、紅、藍各一隻）的概率為：\n$$\\dfrac{C_{1}^{${c1}} \\times C_{1}^{${c2}} \\times C_{1}^{${c3}}}{C_{3}^{${tot}}} = \\dfrac{${waysAllDiff}}{${totalWays}} = ${probDiff}$$\n\n(b) 三隻碟顏色完全相同的組合數為 $C_{3}^{${c1}} + C_{3}^{${c2}} + C_{3}^{${c3}} = ${nCr(c1, 3)} + ${nCr(c2, 3)} + ${nCr(c3, 3)} = ${waysSame}$。\n由互補法則，恰好有 $2$ 隻顏色相同的概率為：\n$$\\begin{aligned}&= 1 - \\dfrac{${waysAllDiff}}{${totalWays}} - \\dfrac{${waysSame}}{${totalWays}} \\\\ &= \\dfrac{${waysExact2Same}}{${totalWays}} = ${probExact2}\\end{aligned}$$`,
      solution_en: `(a) Total ways $= C_{3}^{${tot}} = ${totalWays}$.\nProbability of $3$ different colours:\n$$\\dfrac{C_{1}^{${c1}} \\times C_{1}^{${c2}} \\times C_{1}^{${c3}}}{C_{3}^{${tot}}} = \\dfrac{${waysAllDiff}}{${totalWays}} = ${probDiff}$$\n\n(b) Number of ways for all $3$ plates to be the same colour $= C_{3}^{${c1}} + C_{3}^{${c2}} + C_{3}^{${c3}} = ${waysSame}$.\nBy complement, probability that exactly $2$ plates have the same colour:\n$$1 - \\dfrac{${waysAllDiff}}{${totalWays}} - \\dfrac{${waysSame}}{${totalWays}} = \\dfrac{${waysExact2Same}}{${totalWays}} = ${probExact2}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 正確列式 $\\dfrac{C_{1}^{${c1}} \\cdot C_{1}^{${c2}} \\cdot C_{1}^{${c3}}}{C_{3}^{${tot}}}$`, en: `(a) Correct expression $\\dfrac{C_{1}^{${c1}} \\cdot C_{1}^{${c2}} \\cdot C_{1}^{${c3}}}{C_{3}^{${tot}}}$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${probDiff}$`, en: `(a) Correct answer $${probDiff}$` },
        { code: "1M", pts: 1, zh: `(b) 運用互補法則減去「全同色」及「全異色」（或直接分類相加）`, en: `(b) Subtract all-same and all-different cases (or direct sum)` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${probExact2}$`, en: `(b) Correct answer $${probExact2}$` }
      ]
    };
  }

  function genProbV3(rng, qnum) {
    // Distinct departments / pairs selection (4 marks, like 2012 Q16)
    const d = rng.int(6, 9); // d departments, 2 reps each -> 2d total
    const k = rng.pick([3, 4]);
    const tot = 2 * d;
    const totalWays = nCr(tot, k);
    const waysAllDiff = nCr(d, k) * Math.pow(2, k);
    const probA = fracLatex(waysAllDiff, totalWays);
    const waysAtMost = totalWays - waysAllDiff;
    const probB = fracLatex(waysAtMost, totalWays);

    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_prob_comb", marks: 4, status: "generated",
      question_zh: `某公司有 $${d}$ 個部門，每個部門各派出 $2$ 名代表組成一個共有 $${tot}$ 名成員的工作小組。現從該工作小組中隨機選出 $${k}$ 名成員。\n(a) 求選出的 $${k}$ 名成員均來自不同部門的概率。（2 分）\n(b) 求選出的 $${k}$ 名成員至多來自 $${k - 1}$ 個不同部門的概率。（2 分）`,
      question_en: `A company has $${d}$ departments, and each department nominates $2$ representatives to form a committee of $${tot}$ members. If $${k}$ members are randomly selected from the committee, find the probability that\n(a) the $${k}$ selected members come from $${k}$ different departments; (2 marks)\n(b) the $${k}$ selected members come from at most $${k - 1}$ different departments. (2 marks)`,
      svg: "",
      solution_zh: `(a) 先從 $${d}$ 個部門選取 $${k}$ 個部門（$C_{${k}}^{${d}}$ 種），每個被選部門再各選 $1$ 人（$2^{${k}}$ 種）：\n$$\\text{所求概率} = \\dfrac{C_{${k}}^{${d}} \\times 2^{${k}}}{C_{${k}}^{${tot}}} = \\dfrac{${waysAllDiff}}{${totalWays}} = ${probA}$$\n\n(b) 「至多來自 $${k - 1}$ 個不同部門」即為 (a) 的互補事件：\n$$\\text{所求概率} = 1 - ${probA} = ${probB}$$`,
      solution_en: `(a) Choose $${k}$ departments out of $${d}$ ($C_{${k}}^{${d}}$ ways), then choose $1$ of the $2$ reps from each ($2^{${k}}$ ways):\n$$\\text{Required probability} = \\dfrac{C_{${k}}^{${d}} \\times 2^{${k}}}{C_{${k}}^{${tot}}} = \\dfrac{${waysAllDiff}}{${totalWays}} = ${probA}$$\n\n(b) "At most $${k - 1}$ different departments" is the complement of (a):\n$$\\text{Required probability} = 1 - ${probA} = ${probB}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 正確列式 $\\dfrac{C_{${k}}^{${d}} \\times 2^{${k}}}{C_{${k}}^{${tot}}}$`, en: `(a) Correct expression $\\dfrac{C_{${k}}^{${d}} \\times 2^{${k}}}{C_{${k}}^{${tot}}}$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${probA}$`, en: `(a) Correct answer $${probA}$` },
        { code: "1M", pts: 1, zh: `(b) 運用互補法則 $1 - \\text{(a)}$`, en: `(b) Use complement $1 - \\text{(a)}$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${probB}$`, en: `(b) Correct answer $${probB}$` }
      ]
    };
  }

  // =========================================================================
  // PILLAR 2: 2D APPLICATION OF TRIGONOMETRY (ONLY Sine & Cosine Formulae)
  // =========================================================================

  function genTrig2DV0(rng, qnum) {
    // 2D Triangle SAS -> (a) Cosine Formula for 3rd side AC -> (b) Sine Formula for acute angle BAC (4 marks)
    const ab = rng.int(14, 24);
    const bc = rng.int(9, ab - 3); // strictly bc < ab -> angle BAC is GUARANTEED acute (unambiguous for Sine Formula!)
    const angB = rng.pick([52, 58, 64, 68, 74, 82, 96, 108, 115]);
    const bRad = deg2rad(angB);
    const ac = Math.sqrt(ab * ab + bc * bc - 2 * ab * bc * Math.cos(bRad));
    const sinA = (bc * Math.sin(bRad)) / ac;
    const angA = rad2deg(Math.asin(Math.min(1, sinA))); // strictly < 90 because bc < ab

    // Build real 2D coordinates: B at (0,0), A at (ab, 0), C at (bc*cos(B), bc*sin(B))
    const rawPts = [[ab, 0], [0, 0], [bc * Math.cos(bRad), bc * Math.sin(bRad)]];
    const [pA, pB, pC] = fitPointsToSvg(rawPts, 360, 210, 42);
    const cent = [(pA[0] + pB[0] + pC[0]) / 3, (pA[1] + pB[1] + pC[1]) / 3];
    const lA = labelOffset(pA, cent, 16), lB = labelOffset(pB, cent, 16), lC = labelOffset(pC, cent, 16);
    const mAB = midLabelOffset(pA, pB, cent, 16);
    const mBC = midLabelOffset(pB, pC, cent, 18);
    const arcB = svgAngleArc(pB, pA, pC, 24);

    const svg = `<svg viewBox='0 0 360 210' class='q-svg'>` +
      `<polygon points='${pA[0]},${pA[1]} ${pB[0]},${pB[1]} ${pC[0]},${pC[1]}' fill='#f8fafc' stroke='#0f172a' stroke-width='2'/>` +
      arcB.path +
      `<text x='${arcB.tx}' y='${arcB.ty}' text-anchor='middle' font-size='12' font-weight='600' fill='#0369a1'>${angB}°</text>` +
      `<text x='${lA[0]}' y='${lA[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>A</text>` +
      `<text x='${lB[0]}' y='${lB[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>B</text>` +
      `<text x='${lC[0]}' y='${lC[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>C</text>` +
      `<text x='${mAB[0]}' y='${mAB[1] + 4}' text-anchor='middle' font-size='12.5' fill='#1e293b'>${ab} cm</text>` +
      `<text x='${mBC[0]}' y='${mBC[1] + 4}' text-anchor='middle' font-size='12.5' fill='#1e293b'>${bc} cm</text>` +
      `</svg>`;

    const ac3 = fmtSig3(ac);
    const angA3 = fmtSig3(angA);
    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_trig_app", marks: 4, status: "generated",
      question_zh: `圖中顯示平面三角形 $ABC$，其中 $AB = ${ab}\\text{ cm}$、$BC = ${bc}\\text{ cm}$ 及 $\\angle ABC = ${angB}^\\circ$。\n(a) 求 $AC$ 的長度。（2 分）\n(b) 求 $\\angle BAC$。（2 分）\n（答案須準確至三位有效數字。）`,
      question_en: `The figure shows a planar triangle $ABC$, where $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$, and $\\angle ABC = ${angB}^\\circ$.\n(a) Find the length of $AC$. (2 marks)\n(b) Find $\\angle BAC$. (2 marks)\n(Give your answers correct to 3 significant figures.)`,
      svg,
      solution_zh: `(a) 在 $\\triangle ABC$ 中，由餘弦公式：\n$$\\begin{aligned}AC^2 &= AB^2 + BC^2 - 2(AB)(BC)\\cos\\angle ABC \\\\ &= ${ab}^2 + ${bc}^2 - 2(${ab})(${bc})\\cos ${angB}^\\circ \\\\ AC &\\approx ${fmtDec(ac, 4)} \\approx ${ac3}\\text{ cm}\\end{aligned}$$\n\n(b) 由正弦公式（因 $BC < AB$，$\\angle BAC$ 必為銳角）：\n$$\\begin{aligned}\\dfrac{\\sin\\angle BAC}{${bc}} &= \\dfrac{\\sin ${angB}^\\circ}{${fmtDec(ac, 4)}} \\\\ \\sin\\angle BAC &\\approx ${fmtDec(sinA, 4)} \\\\ \\angle BAC &\\approx ${angA3}^\\circ\\end{aligned}$$`,
      solution_en: `(a) In $\\triangle ABC$, by the Cosine Formula:\n$$\\begin{aligned}AC^2 &= ${ab}^2 + ${bc}^2 - 2(${ab})(${bc})\\cos ${angB}^\\circ \\\\ AC &\\approx ${fmtDec(ac, 4)} \\approx ${ac3}\\text{ cm}\\end{aligned}$$\n\n(b) By the Sine Formula (since $BC < AB$, $\\angle BAC$ is acute):\n$$\\begin{aligned}\\dfrac{\\sin\\angle BAC}{${bc}} &= \\dfrac{\\sin ${angB}^\\circ}{${fmtDec(ac, 4)}} \\\\ \\angle BAC &\\approx ${angA3}^\\circ\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 正確運用餘弦公式 $AC^2 = ${ab}^2 + ${bc}^2 - 2(${ab})(${bc})\\cos ${angB}^\\circ$`, en: `(a) Apply Cosine Formula $AC^2 = ${ab}^2 + ${bc}^2 - 2(${ab})(${bc})\\cos ${angB}^\\circ$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${ac3}\\text{ cm}$`, en: `(a) Correct answer $${ac3}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 正確運用正弦公式 $\\dfrac{\\sin\\angle BAC}{${bc}} = \\dfrac{\\sin ${angB}^\\circ}{AC}$`, en: `(b) Apply Sine Formula $\\dfrac{\\sin\\angle BAC}{${bc}} = \\dfrac{\\sin ${angB}^\\circ}{AC}$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${angA3}^\\circ$`, en: `(b) Correct answer $${angA3}^\\circ$` }
      ]
    };
  }

  function genTrig2DV1(rng, qnum) {
    // 2D Convex Quadrilateral ABCD split by diagonal BD:
    // (a) Sine Formula in triangle ABD to find BD (2m)
    // (b) Cosine Formula in triangle BCD (given BC, CD) to find angle BCD (3m) -> 5 marks!
    const ab = rng.int(12, 20);
    const angA = rng.pick([62, 68, 74, 80, 86]);
    const angADB = rng.pick([38, 42, 46, 50, 54]);
    const angABD = 180 - angA - angADB;
    const bd = (ab * Math.sin(deg2rad(angA))) / Math.sin(deg2rad(angADB));
    // Construct valid triangle BCD on the opposite side of BD with clean integer sides bc, cd
    const bc = Math.max(8, Math.round(bd * rng.pick([0.75, 0.85, 0.95])));
    const cd = Math.max(8, Math.round(bd * rng.pick([0.70, 0.80, 0.90])));
    // Triangle inequality guaranteed since bc + cd >= 1.45*bd > bd and |bc - cd| <= 0.25*bd < bd
    const cosC = (bc * bc + cd * cd - bd * bd) / (2 * bc * cd);
    const angC = rad2deg(Math.acos(Math.max(-1, Math.min(1, cosC))));
    const cosCBD = (bd * bd + bc * bc - cd * cd) / (2 * bd * bc);
    const angCBD = Math.acos(Math.max(-1, Math.min(1, cosCBD)));

    // Coordinates: B at (0,0), D at (bd, 0), A above BD, C below BD
    const rABD = deg2rad(angABD);
    const rawA = [ab * Math.cos(rABD), ab * Math.sin(rABD)];
    const rawB = [0, 0];
    const rawD = [bd, 0];
    const rawC = [bc * Math.cos(-angCBD), bc * Math.sin(-angCBD)];
    const [pA, pB, pC, pD] = fitPointsToSvg([rawA, rawB, rawC, rawD], 380, 230, 40);
    const cent = [(pA[0] + pB[0] + pC[0] + pD[0]) / 4, (pA[1] + pB[1] + pC[1] + pD[1]) / 4];
    const lA = labelOffset(pA, cent, 15), lB = labelOffset(pB, cent, 15), lC = labelOffset(pC, cent, 15), lD = labelOffset(pD, cent, 15);
    const mAB = midLabelOffset(pA, pB, cent, 18);
    const mBC = midLabelOffset(pB, pC, cent, 18);
    const mCD = midLabelOffset(pC, pD, cent, 18);
    const arcA = svgAngleArc(pA, pB, pD, 22);
    const arcD = svgAngleArc(pD, pA, pB, 24);

    const svg = `<svg viewBox='0 0 380 230' class='q-svg'>` +
      `<polygon points='${pA[0]},${pA[1]} ${pB[0]},${pB[1]} ${pC[0]},${pC[1]} ${pD[0]},${pD[1]}' fill='#f8fafc' stroke='#0f172a' stroke-width='2'/>` +
      `<line x1='${pB[0]}' y1='${pB[1]}' x2='${pD[0]}' y2='${pD[1]}' stroke='#475569' stroke-width='1.5' stroke-dasharray='5,4'/>` +
      arcA.path + arcD.path +
      `<text x='${arcA.tx}' y='${arcA.ty}' text-anchor='middle' font-size='11.5' font-weight='600' fill='#0369a1'>${angA}°</text>` +
      `<text x='${arcD.tx}' y='${arcD.ty}' text-anchor='middle' font-size='11.5' font-weight='600' fill='#0369a1'>${angADB}°</text>` +
      `<text x='${lA[0]}' y='${lA[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>A</text>` +
      `<text x='${lB[0]}' y='${lB[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>B</text>` +
      `<text x='${lC[0]}' y='${lC[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>C</text>` +
      `<text x='${lD[0]}' y='${lD[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>D</text>` +
      `<text x='${mAB[0]}' y='${mAB[1] + 4}' text-anchor='middle' font-size='12' fill='#1e293b'>${ab} cm</text>` +
      `<text x='${mBC[0]}' y='${mBC[1] + 4}' text-anchor='middle' font-size='12' fill='#1e293b'>${bc} cm</text>` +
      `<text x='${mCD[0]}' y='${mCD[1] + 4}' text-anchor='middle' font-size='12' fill='#1e293b'>${cd} cm</text>` +
      `</svg>`;

    const bd3 = fmtSig3(bd);
    const angC3 = fmtSig3(angC);
    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_trig_app", marks: 5, status: "generated",
      question_zh: `圖中顯示一平面四邊形 $ABCD$，其中 $AB = ${ab}\\text{ cm}$、$BC = ${bc}\\text{ cm}$、$CD = ${cd}\\text{ cm}$、$\\angle BAD = ${angA}^\\circ$ 及 $\\angle ADB = ${angADB}^\\circ$。\n(a) 求 $BD$ 的長度。（2 分）\n(b) 求 $\\angle BCD$。（3 分）\n（答案須準確至三位有效數字。）`,
      question_en: `The figure shows a planar quadrilateral $ABCD$, where $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$, $CD = ${cd}\\text{ cm}$, $\\angle BAD = ${angA}^\\circ$, and $\\angle ADB = ${angADB}^\\circ$.\n(a) Find the length of $BD$. (2 marks)\n(b) Find $\\angle BCD$. (3 marks)\n(Give your answers correct to 3 significant figures.)`,
      svg,
      solution_zh: `(a) 在 $\\triangle ABD$ 中，由正弦公式：\n$$\\begin{aligned}\\dfrac{BD}{\\sin ${angA}^\\circ} &= \\dfrac{${ab}}{\\sin ${angADB}^\\circ} \\\\ BD &= \\dfrac{${ab}\\sin ${angA}^\\circ}{\\sin ${angADB}^\\circ} \\approx ${fmtDec(bd, 4)} \\approx ${bd3}\\text{ cm}\\end{aligned}$$\n\n(b) 在 $\\triangle BCD$ 中，由餘弦公式：\n$$\\begin{aligned}\\cos\\angle BCD &= \\dfrac{BC^2 + CD^2 - BD^2}{2(BC)(CD)} \\\\ &= \\dfrac{${bc}^2 + ${cd}^2 - (${fmtDec(bd, 4)})^2}{2(${bc})(${cd})} \\\\ &\\approx ${fmtDec(cosC, 4)} \\\\ \\angle BCD &\\approx ${angC3}^\\circ\\end{aligned}$$`,
      solution_en: `(a) In $\\triangle ABD$, by the Sine Formula:\n$$\\begin{aligned}\\dfrac{BD}{\\sin ${angA}^\\circ} &= \\dfrac{${ab}}{\\sin ${angADB}^\\circ} \\\\ BD &\\approx ${fmtDec(bd, 4)} \\approx ${bd3}\\text{ cm}\\end{aligned}$$\n\n(b) In $\\triangle BCD$, by the Cosine Formula:\n$$\\begin{aligned}\\cos\\angle BCD &= \\dfrac{${bc}^2 + ${cd}^2 - (${fmtDec(bd, 4)})^2}{2(${bc})(${cd})} \\approx ${fmtDec(cosC, 4)} \\\\ \\angle BCD &\\approx ${angC3}^\\circ\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 在 $\\triangle ABD$ 運用正弦公式 $\\dfrac{BD}{\\sin ${angA}^\\circ} = \\dfrac{${ab}}{\\sin ${angADB}^\\circ}$`, en: `(a) Sine Formula in $\\triangle ABD$: $\\dfrac{BD}{\\sin ${angA}^\\circ} = \\dfrac{${ab}}{\\sin ${angADB}^\\circ}$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${bd3}\\text{ cm}$`, en: `(a) Correct answer $${bd3}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 在 $\\triangle BCD$ 運用餘弦公式 $\\cos\\angle BCD = \\dfrac{${bc}^2 + ${cd}^2 - BD^2}{2(${bc})(${cd})}$`, en: `(b) Cosine Formula in $\\triangle BCD$` },
        { code: "1M", pts: 1, zh: `(b) 正確代入 (a) 的未捨入值 $BD \\approx ${fmtDec(bd, 3)}$ 求得 $\\cos\\angle BCD$`, en: `(b) Substitute accurate $BD$ to evaluate $\\cos\\angle BCD$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${angC3}^\\circ$`, en: `(b) Correct answer $${angC3}^\\circ$` }
      ]
    };
  }

  function genTrig2DV2(rng, qnum) {
    // 2D Triangle SSS with point D on BC:
    // (a) Cosine Formula in triangle ABC to find angle ABC (2m)
    // (b) Cosine Formula in triangle ABD to find AD (3m) -> 5 marks!
    const triples = [
      [13, 20, 15], [14, 21, 17], [15, 22, 18], [16, 24, 19],
      [12, 18, 14], [17, 25, 20], [11, 19, 15], [14, 23, 18]
    ];
    const [ab, bc, ac] = rng.pick(triples);
    const bd = rng.int(Math.floor(bc * 0.35), Math.floor(bc * 0.6));
    const cosB = (ab * ab + bc * bc - ac * ac) / (2 * ab * bc);
    const angB = rad2deg(Math.acos(cosB));
    const ad = Math.sqrt(ab * ab + bd * bd - 2 * ab * bd * cosB);

    const bRad = Math.acos(cosB);
    const rawB = [0, 0], rawC = [bc, 0], rawD = [bd, 0], rawA = [ab * Math.cos(bRad), ab * Math.sin(bRad)];
    const [pA, pB, pC, pD] = fitPointsToSvg([rawA, rawB, rawC, rawD], 380, 215, 40);
    const cent = [(pA[0] + pB[0] + pC[0]) / 3, (pA[1] + pB[1] + pC[1]) / 3];
    const lA = labelOffset(pA, cent, 15), lB = labelOffset(pB, cent, 15), lC = labelOffset(pC, cent, 15);
    const mAB = midLabelOffset(pA, pB, cent, 18);
    const mAC = midLabelOffset(pA, pC, cent, 18);

    const svg = `<svg viewBox='0 0 380 215' class='q-svg'>` +
      `<polygon points='${pA[0]},${pA[1]} ${pB[0]},${pB[1]} ${pC[0]},${pC[1]}' fill='#f8fafc' stroke='#0f172a' stroke-width='2'/>` +
      `<line x1='${pA[0]}' y1='${pA[1]}' x2='${pD[0]}' y2='${pD[1]}' stroke='#0369a1' stroke-width='1.7' stroke-dasharray='5,3'/>` +
      `<circle cx='${pD[0]}' cy='${pD[1]}' r='3' fill='#0369a1'/>` +
      `<text x='${lA[0]}' y='${lA[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>A</text>` +
      `<text x='${lB[0]}' y='${lB[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>B</text>` +
      `<text x='${lC[0]}' y='${lC[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>C</text>` +
      `<text x='${pD[0]}' y='${pD[1] + 18}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0369a1'>D</text>` +
      `<text x='${mAB[0]}' y='${mAB[1] + 4}' text-anchor='middle' font-size='12' fill='#1e293b'>${ab} cm</text>` +
      `<text x='${mAC[0]}' y='${mAC[1] + 4}' text-anchor='middle' font-size='12' fill='#1e293b'>${ac} cm</text>` +
      `<text x='${((pB[0] + pD[0]) / 2).toFixed(1)}' y='${pB[1] + 17}' text-anchor='middle' font-size='11.5' fill='#0369a1'>${bd} cm</text>` +
      `<text x='${((pD[0] + pC[0]) / 2).toFixed(1)}' y='${pB[1] + 17}' text-anchor='middle' font-size='11.5' fill='#475569'>${bc - bd} cm</text>` +
      `</svg>`;

    const angB3 = fmtSig3(angB);
    const ad3 = fmtSig3(ad);
    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_trig_app", marks: 5, status: "generated",
      question_zh: `圖中顯示平面三角形 $ABC$，其中 $AB = ${ab}\\text{ cm}$、$BC = ${bc}\\text{ cm}$ 及 $AC = ${ac}\\text{ cm}$。設 $D$ 為 $BC$ 上的一點使得 $BD = ${bd}\\text{ cm}$。\n(a) 求 $\\angle ABC$。（2 分）\n(b) 求 $AD$ 的長度。（3 分）\n（答案須準確至三位有效數字。）`,
      question_en: `The figure shows a planar triangle $ABC$, where $AB = ${ab}\\text{ cm}$, $BC = ${bc}\\text{ cm}$, and $AC = ${ac}\\text{ cm}$. Let $D$ be a point on $BC$ such that $BD = ${bd}\\text{ cm}$.\n(a) Find $\\angle ABC$. (2 marks)\n(b) Find the length of $AD$. (3 marks)\n(Give your answers correct to 3 significant figures.)`,
      svg,
      solution_zh: `(a) 在 $\\triangle ABC$ 中，由餘弦公式：\n$$\\begin{aligned}\\cos\\angle ABC &= \\dfrac{AB^2 + BC^2 - AC^2}{2(AB)(BC)} \\\\ &= \\dfrac{${ab}^2 + ${bc}^2 - ${ac}^2}{2(${ab})(${bc})} = ${fracLatex(ab * ab + bc * bc - ac * ac, 2 * ab * bc)} \\approx ${fmtDec(cosB, 4)} \\\\ \\angle ABC &\\approx ${angB3}^\\circ\\end{aligned}$$\n\n(b) 在 $\\triangle ABD$ 中，由餘弦公式：\n$$\\begin{aligned}AD^2 &= AB^2 + BD^2 - 2(AB)(BD)\\cos\\angle ABC \\\\ &= ${ab}^2 + ${bd}^2 - 2(${ab})(${bd})\\left(${fracLatex(ab * ab + bc * bc - ac * ac, 2 * ab * bc)}\\right) \\\\ AD &\\approx ${fmtDec(ad, 4)} \\approx ${ad3}\\text{ cm}\\end{aligned}$$`,
      solution_en: `(a) In $\\triangle ABC$, by the Cosine Formula:\n$$\\begin{aligned}\\cos\\angle ABC &= \\dfrac{${ab}^2 + ${bc}^2 - ${ac}^2}{2(${ab})(${bc})} = ${fracLatex(ab * ab + bc * bc - ac * ac, 2 * ab * bc)} \\\\ \\angle ABC &\\approx ${angB3}^\\circ\\end{aligned}$$\n\n(b) In $\\triangle ABD$, by the Cosine Formula:\n$$\\begin{aligned}AD^2 &= ${ab}^2 + ${bd}^2 - 2(${ab})(${bd})\\cos\\angle ABC \\\\ AD &\\approx ${fmtDec(ad, 4)} \\approx ${ad3}\\text{ cm}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 在 $\\triangle ABC$ 運用餘弦公式求 $\\cos\\angle ABC$`, en: `(a) Apply Cosine Formula in $\\triangle ABC$ for $\\cos\\angle ABC$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${angB3}^\\circ$`, en: `(a) Correct answer $${angB3}^\\circ$` },
        { code: "1M", pts: 1, zh: `(b) 在 $\\triangle ABD$ 運用餘弦公式 $AD^2 = ${ab}^2 + ${bd}^2 - 2(${ab})(${bd})\\cos\\angle ABC$`, en: `(b) Apply Cosine Formula in $\\triangle ABD$` },
        { code: "1M", pts: 1, zh: `(b) 正確代入準確 $\\cos\\angle ABC$ 計算 $AD^2$`, en: `(b) Substitute accurate $\\cos\\angle ABC$ to compute $AD^2$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${ad3}\\text{ cm}$`, en: `(b) Correct answer $${ad3}\\text{ cm}$` }
      ]
    };
  }

  function genTrig2DV3(rng, qnum) {
    // 2D Adjacent Triangles with collinear base BCD:
    // Given AB, angle ABD, angle ADB in triangle ABD, and CD on BD:
    // (a) Sine Formula in triangle ABD to find AD (2m)
    // (b) Cosine Formula in triangle ACD to find AC (2m) -> 4 marks!
    const ab = rng.int(12, 20);
    const angB = rng.pick([54, 60, 66, 72]);
    const angD = rng.pick([36, 40, 44, 48]);
    const angBAD = 180 - angB - angD;
    const ad = (ab * Math.sin(deg2rad(angB))) / Math.sin(deg2rad(angD));
    const bd = (ab * Math.sin(deg2rad(angBAD))) / Math.sin(deg2rad(angD));
    const cd = rng.int(Math.max(5, Math.floor(bd * 0.35)), Math.max(6, Math.floor(bd * 0.6)));
    const ac = Math.sqrt(ad * ad + cd * cd - 2 * ad * cd * Math.cos(deg2rad(angD)));

    const rawB = [0, 0], rawD = [bd, 0], rawC = [bd - cd, 0];
    const rawA = [ab * Math.cos(deg2rad(angB)), ab * Math.sin(deg2rad(angB))];
    const [pA, pB, pC, pD] = fitPointsToSvg([rawA, rawB, rawC, rawD], 380, 215, 40);
    const cent = [(pA[0] + pB[0] + pD[0]) / 3, (pA[1] + pB[1] + pD[1]) / 3];
    const lA = labelOffset(pA, cent, 15), lB = labelOffset(pB, cent, 15), lD = labelOffset(pD, cent, 15);
    const mAB = midLabelOffset(pA, pB, cent, 18);
    const arcB = svgAngleArc(pB, pD, pA, 22);
    const arcD = svgAngleArc(pD, pA, pB, 25);

    const svg = `<svg viewBox='0 0 380 215' class='q-svg'>` +
      `<polygon points='${pA[0]},${pA[1]} ${pB[0]},${pB[1]} ${pD[0]},${pD[1]}' fill='#f8fafc' stroke='#0f172a' stroke-width='2'/>` +
      `<line x1='${pA[0]}' y1='${pA[1]}' x2='${pC[0]}' y2='${pC[1]}' stroke='#0369a1' stroke-width='1.7' stroke-dasharray='5,3'/>` +
      `<circle cx='${pC[0]}' cy='${pC[1]}' r='3' fill='#0369a1'/>` +
      arcB.path + arcD.path +
      `<text x='${arcB.tx}' y='${arcB.ty}' text-anchor='middle' font-size='11.5' font-weight='600' fill='#0369a1'>${angB}°</text>` +
      `<text x='${arcD.tx}' y='${arcD.ty}' text-anchor='middle' font-size='11.5' font-weight='600' fill='#0369a1'>${angD}°</text>` +
      `<text x='${lA[0]}' y='${lA[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>A</text>` +
      `<text x='${lB[0]}' y='${lB[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>B</text>` +
      `<text x='${lD[0]}' y='${lD[1] + 4}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0f172a'>D</text>` +
      `<text x='${pC[0]}' y='${pC[1] + 18}' text-anchor='middle' font-size='14' font-style='italic' font-weight='700' fill='#0369a1'>C</text>` +
      `<text x='${mAB[0]}' y='${mAB[1] + 4}' text-anchor='middle' font-size='12' fill='#1e293b'>${ab} cm</text>` +
      `<text x='${((pC[0] + pD[0]) / 2).toFixed(1)}' y='${pD[1] + 17}' text-anchor='middle' font-size='11.5' fill='#0369a1'>${cd} cm</text>` +
      `</svg>`;

    const ad3 = fmtSig3(ad), ac3 = fmtSig3(ac);
    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_trig_app", marks: 4, status: "generated",
      question_zh: `圖中顯示平面三角形 $ABD$，其中 $AB = ${ab}\\text{ cm}$、$\\angle ABD = ${angB}^\\circ$ 及 $\\angle ADB = ${angD}^\\circ$。$C$ 為 $BD$ 上的一點使得 $CD = ${cd}\\text{ cm}$。\n(a) 求 $AD$ 的長度。（2 分）\n(b) 求 $AC$ 的長度。（2 分）\n（答案須準確至三位有效數字。）`,
      question_en: `The figure shows a planar triangle $ABD$, where $AB = ${ab}\\text{ cm}$, $\\angle ABD = ${angB}^\\circ$, and $\\angle ADB = ${angD}^\\circ$. $C$ is a point on $BD$ such that $CD = ${cd}\\text{ cm}$.\n(a) Find the length of $AD$. (2 marks)\n(b) Find the length of $AC$. (2 marks)\n(Give your answers correct to 3 significant figures.)`,
      svg,
      solution_zh: `(a) 在 $\\triangle ABD$ 中，由正弦公式：\n$$\\begin{aligned}\\dfrac{AD}{\\sin ${angB}^\\circ} &= \\dfrac{${ab}}{\\sin ${angD}^\\circ} \\\\ AD &= \\dfrac{${ab}\\sin ${angB}^\\circ}{\\sin ${angD}^\\circ} \\approx ${fmtDec(ad, 4)} \\approx ${ad3}\\text{ cm}\\end{aligned}$$\n\n(b) 在 $\\triangle ACD$ 中，由餘弦公式：\n$$\\begin{aligned}AC^2 &= AD^2 + CD^2 - 2(AD)(CD)\\cos ${angD}^\\circ \\\\ &= (${fmtDec(ad, 4)})^2 + ${cd}^2 - 2(${fmtDec(ad, 4)})(${cd})\\cos ${angD}^\\circ \\\\ AC &\\approx ${fmtDec(ac, 4)} \\approx ${ac3}\\text{ cm}\\end{aligned}$$`,
      solution_en: `(a) In $\\triangle ABD$, by the Sine Formula:\n$$\\begin{aligned}\\dfrac{AD}{\\sin ${angB}^\\circ} &= \\dfrac{${ab}}{\\sin ${angD}^\\circ} \\\\ AD &\\approx ${fmtDec(ad, 4)} \\approx ${ad3}\\text{ cm}\\end{aligned}$$\n\n(b) In $\\triangle ACD$, by the Cosine Formula:\n$$\\begin{aligned}AC^2 &= (${fmtDec(ad, 4)})^2 + ${cd}^2 - 2(${fmtDec(ad, 4)})(${cd})\\cos ${angD}^\\circ \\\\ AC &\\approx ${fmtDec(ac, 4)} \\approx ${ac3}\\text{ cm}\\end{aligned}$$`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 在 $\\triangle ABD$ 運用正弦公式 $\\dfrac{AD}{\\sin ${angB}^\\circ} = \\dfrac{${ab}}{\\sin ${angD}^\\circ}$`, en: `(a) Sine Formula in $\\triangle ABD$` },
        { code: "1A", pts: 1, zh: `(a) 正確答案 $${ad3}\\text{ cm}$`, en: `(a) Correct answer $${ad3}\\text{ cm}$` },
        { code: "1M", pts: 1, zh: `(b) 在 $\\triangle ACD$ 運用餘弦公式 $AC^2 = AD^2 + ${cd}^2 - 2(AD)(${cd})\\cos ${angD}^\\circ$`, en: `(b) Cosine Formula in $\\triangle ACD$` },
        { code: "1A", pts: 1, zh: `(b) 正確答案 $${ac3}\\text{ cm}$`, en: `(b) Correct answer $${ac3}\\text{ cm}$` }
      ]
    };
  }

  function fmtSignedTerm(coeff, varStr) {
    if (coeff === 0) return "";
    const abs = Math.abs(coeff);
    const sign = coeff < 0 ? " - " : " + ";
    if (!varStr) return sign + abs;
    return sign + (abs === 1 ? "" : abs) + varStr;
  }

  function circleGeneralLatex(h, k, r) {
    const D = -2 * h;
    const E = -2 * k;
    const F = h * h + k * k - r * r;
    return `x^2 + y^2${fmtSignedTerm(D, "x")}${fmtSignedTerm(E, "y")}${fmtSignedTerm(F, "")} = 0`;
  }

  // =========================================================================
  // PILLAR 3: GEOMETRIC RELATIONSHIP DESCRIPTIONS ONLY (只寫出幾何關係)
  // Strictly matches the 9 official HKDSE reference questions (5 exact forms, 1 mark each):
  //   V0: Perpendicular Bisector  (2023 Q10a, 2024 Q17ai, 2025 Q13a)
  //   V1: Parallel Line           (2012 Q14ai, 2020 Q14bi)
  //   V2: Angle Bisector          (2019 Q17bi)
  //   V3: Collinear Points        (2013 Q14bii1, 2017 Q13ci)
  //   V4: Perpendicular Segments  (2022 Q12bi)
  // =========================================================================

  function genGeoRelV0(rng, qnum) {
    // Form 1: Perpendicular Bisector — refs: 2024 Q17(a)(i), 2023 Q10(a), 2025 Q13(a) (1 mark)
    const style = rng.pick(["2024", "2023", "2025"]);
    if (style === "2024") {
      const pair = rng.pick([["Q", "R"], ["A", "B"], ["E", "F"]]);
      const x1 = rng.int(4, 12), y1 = rng.int(-6, 6);
      const x2 = rng.int(-8, 2), y2 = y1 + rng.pick([-8, -6, 6, 8]);
      const seg = pair[0] + pair[1];
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
        question_zh: `點 $${pair[0]}$ 及點 $${pair[1]}$ 的坐標分別為 $(${x1}, ${y1})$ 及 $(${x2}, ${y2})$。設 $P$ 為直角坐標平面上的一動點使得 $P${pair[0]} = P${pair[1]}$。將 $P$ 的軌跡記為 $\\Gamma$。\n描述 $\\Gamma$ 與 $${seg}$ 之間的幾何關係。（1 分）`,
        question_en: `The coordinates of the points $${pair[0]}$ and $${pair[1]}$ are $(${x1}, ${y1})$ and $(${x2}, ${y2})$ respectively. Let $P$ be a moving point in the rectangular coordinate plane such that $P${pair[0]} = P${pair[1]}$. Denote the locus of $P$ by $\\Gamma$.\nDescribe the geometric relationship between $\\Gamma$ and $${seg}$. (1 mark)`,
        svg: "",
        solution_zh: `由於 $P$ 與定點 $${pair[0]}$ 及 $${pair[1]}$ 保持等距（$P${pair[0]} = P${pair[1]}$），因此 $\\Gamma$ 為線段 $${seg}$ 的**垂直平分線**。`,
        solution_en: `Since $P$ is equidistant from the fixed points $${pair[0]}$ and $${pair[1]}$ ($P${pair[0]} = P${pair[1]}$), $\\Gamma$ is the **perpendicular bisector** of $${seg}$.`,
        rubric: [
          { code: "1A", pts: 1, zh: `正確描述：$\\Gamma$ 為 $${seg}$ 的垂直平分線`, en: `Correct description: $\\Gamma$ is the perpendicular bisector of $${seg}$` }
        ]
      };
    } else if (style === "2023") {
      const pair = rng.pick([["A", "B"], ["H", "K"], ["U", "V"]]);
      const seg = pair[0] + pair[1];
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
        question_zh: `已知 $${pair[0]}$ 及 $${pair[1]}$ 為直角坐標平面上的兩相異點。設 $P$ 為該直角坐標平面上的一動點使得 $P$ 與 $${pair[0]}$ 及 $${pair[1]}$ 等距。將 $P$ 的軌跡記為 $\\Gamma$。\n描述 $\\Gamma$ 與 $${seg}$ 之間的幾何關係。（1 分）`,
        question_en: `It is given that $${pair[0]}$ and $${pair[1]}$ are two distinct points in a rectangular coordinate plane. Let $P$ be a moving point in the rectangular coordinate plane such that $P$ is equidistant from $${pair[0]}$ and $${pair[1]}$. Denote the locus of $P$ by $\\Gamma$.\nDescribe the geometric relationship between $\\Gamma$ and $${seg}$. (1 mark)`,
        svg: "",
        solution_zh: `$\\Gamma$ 為 $${seg}$ 的**垂直平分線**。`,
        solution_en: `$\\Gamma$ is the **perpendicular bisector** of $${seg}$.`,
        rubric: [
          { code: "1A", pts: 1, zh: `正確描述：$\\Gamma$ 為 $${seg}$ 的垂直平分線`, en: `Correct description: $\\Gamma$ is the perpendicular bisector of $${seg}$` }
        ]
      };
    } else {
      const a = rng.pick([2, 3, 4, 5]), b = rng.pick([2, 3, 5]);
      const aUse = a === b ? a + 1 : a;
      const c = rng.int(12, 36);
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
        question_zh: `直線 $L$ 分別與正 $x$ 軸及正 $y$ 軸相交於點 $M$ 及點 $N$。設 $P$ 為直角坐標平面上的一動點使得 $MP = NP$。將 $P$ 的軌跡記為 $\\Gamma$。已知 $\\Gamma$ 的方程為 $${aUse}x - ${b}y - ${c} = 0$。\n描述 $\\Gamma$ 與 $MN$ 之間的幾何關係。（1 分）`,
        question_en: `The straight line $L$ intersects the positive $x$-axis and the positive $y$-axis at the points $M$ and $N$ respectively. Let $P$ be a moving point in the rectangular coordinate plane such that $MP = NP$. Denote the locus of $P$ by $\\Gamma$. It is given that the equation of $\\Gamma$ is $${aUse}x - ${b}y - ${c} = 0$.\nDescribe the geometric relationship between $\\Gamma$ and $MN$. (1 mark)`,
        svg: "",
        solution_zh: `$\\Gamma$ 為線段 $MN$ 的**垂直平分線**。`,
        solution_en: `$\\Gamma$ is the **perpendicular bisector** of $MN$.`,
        rubric: [
          { code: "1A", pts: 1, zh: `正確描述：$\\Gamma$ 為 $MN$ 的垂直平分線`, en: `Correct description: $\\Gamma$ is the perpendicular bisector of $MN$` }
        ]
      };
    }
  }

  function genGeoRelV1(rng, qnum) {
    // Form 2: Parallel Line — refs: 2012 Q14(a)(i), 2020 Q14(b)(i) (1 mark)
    const style = rng.pick(["2012", "2020"]);
    if (style === "2012") {
      const y1 = rng.pick([-5, -3, -1, 2, 4]);
      const y2 = y1 - rng.pick([2, 4, 6]);
      const xInt = rng.pick([-6, -4, -2, 3, 5, 6]);
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
        question_zh: `兩平行線 $L$ 及 $\\ell$ 的 $y$ 截距分別為 $${y1}$ 及 $${y2}$，且 $L$ 的 $x$ 截距為 $${xInt}$。$P$ 為直角坐標平面上的一動點使得由 $P$ 至 $L$ 的垂直距離等於由 $P$ 至 $\\ell$ 的垂直距離。將 $P$ 的軌跡記為 $\\Gamma$。\n描述 $\\Gamma$ 與 $L$ 之間的幾何關係。（1 分）`,
        question_en: `The $y$-intercepts of two parallel lines $L$ and $\\ell$ are $${y1}$ and $${y2}$ respectively and the $x$-intercept of $L$ is $${xInt}$. $P$ is a moving point in the rectangular coordinate plane such that the perpendicular distance from $P$ to $L$ is equal to the perpendicular distance from $P$ to $\\ell$. Denote the locus of $P$ by $\\Gamma$.\nDescribe the geometric relationship between $\\Gamma$ and $L$. (1 mark)`,
        svg: "",
        solution_zh: `由於 $L$ 及 $\\ell$ 互相平行，與兩平行線保持相等垂直距離的軌跡 $\\Gamma$ 必**平行於 $L$**（$\\Gamma \\parallel L$）。`,
        solution_en: `Since $L$ and $\\ell$ are parallel, the locus $\\Gamma$ equidistant from $L$ and $\\ell$ is **parallel to $L$** ($\\Gamma \\parallel L$).`,
        rubric: [
          { code: "1A", pts: 1, zh: `正確描述：$\\Gamma$ 平行於 $L$`, en: `Correct description: $\\Gamma$ is parallel to $L$` }
        ]
      };
    } else {
      const bx = rng.int(12, 30);
      const gx = rng.int(4, 10), gy = rng.pick([-15, -12, -9, 9, 12]);
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
        question_zh: `直線 $L$ 通過點 $B(${bx}, 0)$ 及點 $G(${gx}, ${gy})$。另一直線 $\\ell$ 平行於 $L$。設 $P$ 為直角坐標平面上的一動點使得由 $P$ 至 $L$ 的垂直距離等於由 $P$ 至 $\\ell$ 的垂直距離。將 $P$ 的軌跡記為 $\\Gamma$。\n描述 $\\Gamma$ 與 $L$ 之間的幾何關係。（1 分）`,
        question_en: `The straight line $L$ passes through the points $B(${bx}, 0)$ and $G(${gx}, ${gy})$. Another straight line $\\ell$ is parallel to $L$. Let $P$ be a moving point in the rectangular coordinate plane such that the perpendicular distance from $P$ to $L$ is equal to the perpendicular distance from $P$ to $\\ell$. Denote the locus of $P$ by $\\Gamma$.\nDescribe the geometric relationship between $\\Gamma$ and $L$. (1 mark)`,
        svg: "",
        solution_zh: `$\\Gamma$ **平行於 $L$**（$\\Gamma \\parallel L$）。`,
        solution_en: `$\\Gamma$ is **parallel to $L$** ($\\Gamma \\parallel L$).`,
        rubric: [
          { code: "1A", pts: 1, zh: `正確描述：$\\Gamma$ 平行於 $L$`, en: `Correct description: $\\Gamma$ is parallel to $L$` }
        ]
      };
    }
  }

  function genGeoRelV2(rng, qnum) {
    // Form 3: Angle Bisector — ref: 2019 Q17(b)(i) (1 mark)
    const pairs = [["H", "K"], ["A", "B"], ["D", "E"]];
    const [p1, p2] = rng.pick(pairs);
    const coords = [
      [9, 12, 14], [6, 8, 12], [8, 15, 17], [5, 12, 14], [12, 9, 20], [10, 24, 26]
    ];
    const [hx, hy, kx] = rng.pick(coords);
    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
      question_zh: `點 $${p1}$ 及點 $${p2}$ 的坐標分別為 $(${hx}, ${hy})$ 及 $(${kx}, 0)$。設 $P$ 為直角坐標平面上的一動點使得由 $P$ 至 $O${p1}$ 的垂直距離等於由 $P$ 至 $${p1}${p2}$ 的垂直距離，其中 $O$ 為原點。將 $P$ 的軌跡記為 $\\Gamma$。\n描述 $\\Gamma$ 與 $\\angle O${p1}${p2}$ 之間的幾何關係。（1 分）`,
      question_en: `The coordinates of the points $${p1}$ and $${p2}$ are $(${hx}, ${hy})$ and $(${kx}, 0)$ respectively. Let $P$ be a moving point in the rectangular coordinate plane such that the perpendicular distance from $P$ to $O${p1}$ is equal to the perpendicular distance from $P$ to $${p1}${p2}$, where $O$ is the origin. Denote the locus of $P$ by $\\Gamma$.\nDescribe the geometric relationship between $\\Gamma$ and $\\angle O${p1}${p2}$. (1 mark)`,
      svg: "",
      solution_zh: `由於動點 $P$ 至角兩邊 $O${p1}$ 及 $${p1}${p2}$ 的垂直距離相等，因此 $\\Gamma$ 為 $\\angle O${p1}${p2}$ 的**角平分線**。`,
      solution_en: `Since $P$ maintains equal perpendicular distances from the two arms $O${p1}$ and $${p1}${p2}$, $\\Gamma$ is the **angle bisector** of $\\angle O${p1}${p2}$.`,
      rubric: [
        { code: "1A", pts: 1, zh: `正確描述：$\\Gamma$ 為 $\\angle O${p1}${p2}$ 的角平分線`, en: `Correct description: $\\Gamma$ is the angle bisector of $\\angle O${p1}${p2}$` }
      ]
    };
  }

  function genGeoRelV3(rng, qnum) {
    // Form 4: Collinear Points on Circle — refs: 2013 Q14(b)(ii)(1) (nearest) & 2017 Q13(c)(i) (farthest) (1 mark)
    const style = rng.pick(["2017_farthest", "2013_nearest"]);
    if (style === "2017_farthest") {
      // Circle C with centre G(h,k) passing through E, external point F (strictly FG > r)
      const h = rng.int(-4, 6), k = rng.int(-4, 6);
      const scale = rng.pick([1, 2]);
      const r = 5 * scale;
      // E on circle at distance 5*scale
      const ex = h - 4 * scale, ey = k + 3 * scale;
      // F outside circle at distance 13*scale or (5*scale + 3) -> use (-5, 12) scaled by scale so FG = 13*scale > 5*scale
      const fx = h - 5 * scale, fy = k + 12 * scale;
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
        question_zh: `點 $E$、點 $F$ 及點 $G$ 的坐標分別為 $(${ex}, ${ey})$、$(${fx}, ${fy})$ 及 $(${h}, ${k})$。圓 $C$ 通過 $E$ 且 $C$ 的圓心為 $G$。現知 $F$ 在 $C$ 以外。設 $H$ 為 $C$ 上的一動點。\n當 $H$ 最遠離 $F$ 時，描述 $F$、$G$ 與 $H$ 之間的幾何關係。（1 分）`,
        question_en: `The coordinates of the points $E$, $F$ and $G$ are $(${ex}, ${ey})$, $(${fx}, ${fy})$ and $(${h}, ${k})$ respectively. The circle $C$ passes through $E$ and the centre of $C$ is $G$. It is found that $F$ lies outside $C$. Let $H$ be a moving point on $C$.\nWhen $H$ is farthest from $F$, describe the geometric relationship between $F$, $G$ and $H$. (1 mark)`,
        svg: "",
        solution_zh: `當圓 $C$ 上的動點 $H$ 最遠離圓外一點 $F$ 時，線段 $FH$ 必通過圓心 $G$，因此 **$F$、$G$ 與 $H$ 共線**（或 $G$ 位於線段 $FH$ 上）。`,
        solution_en: `When $H$ on circle $C$ is farthest from the external point $F$, the segment $FH$ passes through the centre $G$; hence **$F$, $G$ and $H$ are collinear**.`,
        rubric: [
          { code: "1A", pts: 1, zh: `正確描述：$F$、$G$ 與 $H$ 共線（或 $G$ 位於線段 $FH$ 上）`, en: `Correct description: $F$, $G$ and $H$ are collinear` }
        ]
      };
    } else {
      // 2013 Q14(b)(ii)(1): Circle C with centre R, non-intersecting line L, P on L nearest to R, Q on C nearest to P
      const h = rng.int(3, 9), k = rng.int(8, 16);
      const r = rng.pick([6, 8, 10]);
      const dist = r + rng.pick([5, 10, 15]); // strictly > r so L and C never intersect
      // Line 4x + 3y + c = 0 with |4h + 3k + c|/5 = dist -> choose c = 5*dist - (4h + 3k)
      const cLine = 5 * dist - (4 * h + 3 * k);
      const cEq = circleGeneralLatex(h, k, r);
      const lEq = `4x + 3y${fmtSignedTerm(cLine, "")} = 0`;
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
        question_zh: `圓 $C$ 的方程為 $${cEq}$。將 $C$ 的圓心記為 $R$。直線 $L$ 的方程為 $${lEq}$。現知 $C$ 與 $L$ 沒有相交。設 $P$ 為 $L$ 上的一點使得 $P$ 最接近 $R$，並設 $Q$ 為 $C$ 上的一動點。\n當 $Q$ 最接近 $P$ 時，描述 $P$、$Q$ 與 $R$ 之間的幾何關係。（1 分）`,
        question_en: `The equation of the circle $C$ is $${cEq}$. Denote the centre of $C$ by $R$. The equation of the straight line $L$ is $${lEq}$. It is found that $C$ and $L$ do not intersect. Let $P$ be a point lying on $L$ such that $P$ is nearest to $R$, and let $Q$ be a moving point on $C$.\nWhen $Q$ is nearest to $P$, describe the geometric relationship between $P$, $Q$ and $R$. (1 mark)`,
        svg: "",
        solution_zh: `當圓 $C$ 上的動點 $Q$ 最接近圓外一點 $P$ 時，$Q$ 必位於線段 $PR$ 上，因此 **$P$、$Q$ 與 $R$ 共線**。`,
        solution_en: `When $Q$ on circle $C$ is nearest to the external point $P$, $Q$ lies on the line segment $PR$; hence **$P$, $Q$ and $R$ are collinear**.`,
        rubric: [
          { code: "1A", pts: 1, zh: `正確描述：$P$、$Q$ 與 $R$ 共線（或 $Q$ 位於線段 $PR$ 上）`, en: `Correct description: $P$, $Q$ and $R$ are collinear` }
        ]
      };
    }
  }

  function genGeoRelV4(rng, qnum) {
    // Form 5: Perpendicular Segments — ref: 2022 Q12(b)(i) (greatest area of triangle GHP) (1 mark)
    const h = rng.int(12, 40), k = rng.int(10, 35);
    const r = rng.pick([15, 20, 25, 30]);
    const dx = rng.pick([-12, -8, -6, 6, 8, 12]);
    const dy = rng.pick([-9, -6, 6, 9]);
    const hx = h + dx, hy = k + dy;
    const cEq = circleGeneralLatex(h, k, r);
    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 1, status: "generated",
      question_zh: `圓 $C$ 的方程為 $${cEq}$。將 $C$ 的圓心記為 $G$。點 $H$ 的坐標為 $(${hx}, ${hy})$。設 $P$ 為 $C$ 上的一動點。\n當 $\\triangle GHP$ 的面積最大時，描述 $GH$ 與 $GP$ 之間的幾何關係。（1 分）`,
      question_en: `The equation of the circle $C$ is $${cEq}$. Denote the centre of $C$ by $G$. The coordinates of the point $H$ are $(${hx}, ${hy})$. Let $P$ be a moving point on $C$.\nWhen the area of $\\triangle GHP$ is the greatest, describe the geometric relationship between $GH$ and $GP$. (1 mark)`,
      svg: "",
      solution_zh: `由於 $\\triangle GHP$ 的面積 $= \\dfrac{1}{2}(GH)(GP)\\sin\\angle HGP$，其中 $GH$ 及圓半徑 $GP$ 均為常數，故當 $\\angle HGP = 90^\\circ$ 時面積最大。\n因此，**$GH$ 垂直於 $GP$**（$GH \\perp GP$）。`,
      solution_en: `Since the area of $\\triangle GHP$ is $\\dfrac{1}{2}(GH)(GP)\\sin\\angle HGP$, where both $GH$ and radius $GP$ are constants, the area is greatest when $\\angle HGP = 90^\\circ$.\nTherefore, **$GH$ is perpendicular to $GP$** ($GH \\perp GP$).`,
      rubric: [
        { code: "1A", pts: 1, zh: `正確描述：$GH$ 垂直於 $GP$（$GH \\perp GP$）`, en: `Correct description: $GH$ is perpendicular to $GP$` }
      ]
    };
  }

  // =========================================================================
  // REGISTRY & PAPER GENERATORS
  // =========================================================================
  const TOPIC_VARIANTS_B = {
    b_prob_comb: [genProbV0, genProbV1, genProbV2, genProbV3],
    b_trig_app: [genTrig2DV0, genTrig2DV1, genTrig2DV2, genTrig2DV3],
    b_geo_relation: [genGeoRelV0, genGeoRelV1, genGeoRelV2, genGeoRelV3, genGeoRelV4]
  };

  const TOPIC_META_B = [
    {
      id: "b_prob_comb",
      zh: "排列與組合 / 概率",
      en: "Permutations & Combinations / Probability"
    },
    {
      id: "b_trig_app",
      zh: "三角學 2D 應用（只用正弦／餘弦公式）",
      en: "2D Trigonometry (Sine & Cosine Formulae Only)"
    },
    {
      id: "b_geo_relation",
      zh: "只寫出幾何關係（垂直平分線 / 平行 / 角平分線 / 共線 / 垂直）",
      en: "Geometric Relationships Only (Perp. Bisector / Parallel / Angle Bisector / Collinear / Perp.)"
    }
  ];

  // Focused Section B Paper: 6 questions (Q15–Q20, 19 marks) — 2 Prob (4+4) + 2 GeoRel (1+1) + 2 2D Trig (4+5)
  function generateAlgorithmicPaperB(paperCode) {
    const code = (paperCode && paperCode.trim()) ? paperCode.trim().toUpperCase() : randomPaperCode();
    const rng = createRng(code);
    const probFns = rng.shuffle(TOPIC_VARIANTS_B.b_prob_comb);
    const trig4Fns = rng.shuffle([genTrig2DV0, genTrig2DV3]); // 4-mark 2D trig
    const trig5Fns = rng.shuffle([genTrig2DV1, genTrig2DV2]); // 5-mark 2D trig
    const geoFns = rng.shuffle(TOPIC_VARIANTS_B.b_geo_relation);

    const qs = [
      probFns[0](rng, 15),   // 4 marks
      probFns[1](rng, 16),   // 4 marks
      geoFns[0](rng, 17),    // 1 mark (distinct DSE geometric relationship form #1)
      geoFns[1](rng, 18),    // 1 mark (distinct DSE geometric relationship form #2)
      trig4Fns[0](rng, 19),  // 4 marks (2D Sine/Cosine)
      trig5Fns[0](rng, 20)   // 5 marks (2D Sine/Cosine)
    ];
    const totalMarks = qs.reduce((s, q) => s + q.marks, 0); // 4+4+1+1+4+5 = 19 marks
    return { code, section: "B", mode: "algo", totalMarks, questions: qs };
  }

  function generateTopicDrillPaperB(paperCode, topicId, count = 3) {
    const code = (paperCode && paperCode.trim()) ? paperCode.trim().toUpperCase() : randomPaperCode();
    const tid = TOPIC_VARIANTS_B[topicId] ? topicId : "b_prob_comb";
    const n = Math.max(1, Math.min(8, parseInt(count, 10) || 3));
    const rng = createRng(`${code}::BTOPIC::${tid}::${n}`);
    const variants = TOPIC_VARIANTS_B[tid];
    let order = [];
    while (order.length < n) order = order.concat(rng.shuffle(variants));
    const questions = [];
    for (let i = 0; i < n; i++) {
      const q = order[i](rng, i + 1);
      q.id = `BTOPIC-${tid}-Q${i + 1}`;
      q.qnum = i + 1;
      questions.push(q);
    }
    const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
    return { code, section: "B", mode: "topic", topicId: tid, totalMarks, questions };
  }

  // Past-Paper Mix for Section B: strictly filters ONLY 2012–2025 official pure probability questions
  // (excludes 3D trig, sequences, algebra, logs, LP, etc. to respect the focused scope!)
  function generatePastPaperMixB(paperCode, allOfficialB) {
    const code = (paperCode && paperCode.trim()) ? paperCode.trim().toUpperCase() : randomPaperCode();
    const rng = createRng(code + "::BPAST");
    const pool = (allOfficialB || []).filter((q) =>
      q.status !== "pending" &&
      q.topicId === "b_prob_comb" &&
      (!Array.isArray(q.subTopics) || q.subTopics.length === 0) &&
      q.marks <= 6
    );
    if (pool.length < 4) return generateAlgorithmicPaperB(code);
    const picked = rng.shuffle(pool).slice(0, 5).map((q, idx) => ({
      ...q,
      origId: q.id,
      origYear: q.year,
      origQnum: q.qnum,
      id: `BMIX-Q${15 + idx}`,
      qnum: 15 + idx
    }));
    const totalMarks = picked.reduce((s, q) => s + q.marks, 0);
    return { code, section: "B", mode: "past", totalMarks, questions: picked };
  }

  window.YCKMC_RandomPaperB = {
    randomPaperCode,
    generateAlgorithmicPaperB,
    generatePastPaperMixB,
    generateTopicDrillPaperB,
    topicMeta: TOPIC_META_B,
    supportedTopics: Object.keys(TOPIC_VARIANTS_B),
    variantCounts: Object.fromEntries(Object.entries(TOPIC_VARIANTS_B).map(([k, v]) => [k, v.length]))
  };
})();
