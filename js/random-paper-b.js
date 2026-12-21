/**
 * YCKMC HKDSE Paper 1 Section B Focused Random Paper & Topic Drill Generator
 * Strictly focused on the 3 high-yield target pillars:
 *   1. Probability & Combinatorics (排列與組合 / 概率) — 4 Templates
 *   2. 2D Application of Trigonometry (ONLY Sine Formula & Cosine Formula, 2D SVG) — 4 Templates
 *   3. Geometric Relationship Descriptions ONLY (軌跡 / 圖像變換 / 圓與四心幾何關係) — 4 Templates
 * - Complete Focused Set: 5 questions (Q15–Q19, 20 marks) covering all 3 pillars with Paper Code sync.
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

  // =========================================================================
  // PILLAR 3: GEOMETRIC RELATIONSHIP DESCRIPTIONS ONLY (只寫出幾何關係)
  // =========================================================================

  function genGeoRelV0(rng, qnum) {
    // Locus geometric relationship descriptions ONLY (2 paired sub-questions, 3 marks total)
    const r = rng.int(4, 12);
    const d = rng.int(3, 9);
    const h = rng.int(-6, 8), k = rng.int(-5, 9);
    const scenarios = [
      {
        q_zh: `點 $A$ 及點 $B$ 為直角坐標平面上的兩定點。動點 $P$ 移動時與 $A$ 及 $B$ 保持相等距離（即 $PA = PB$）。將 $P$ 的軌跡記為 $\\Gamma_1$。寫出 $\\Gamma_1$ 與線段 $AB$ 之間的幾何關係。`,
        q_en: `$A$ and $B$ are two fixed points in the rectangular coordinate plane. A moving point $P$ maintains an equal distance from $A$ and $B$ ($PA = PB$). Denote the locus of $P$ by $\\Gamma_1$. Describe the geometric relationship between $\\Gamma_1$ and line segment $AB$.`,
        ans_zh: `$\\Gamma_1$ 是線段 $AB$ 的**垂直平分線**（即垂直於 $AB$ 且通過 $AB$ 的中點）。`,
        ans_en: `$\\Gamma_1$ is the **perpendicular bisector** of line segment $AB$.`,
        r_zh: `正確寫出 $\\Gamma_1$ 為線段 $AB$ 的垂直平分線`,
        r_en: `State that $\\Gamma_1$ is the perpendicular bisector of $AB$`
      },
      {
        q_zh: `動點 $P$ 移動時與定點 $G(${h}, ${k})$ 保持固定距離 $${r}$。將 $P$ 的軌跡記為 $\\Gamma_1$。描述 $\\Gamma_1$ 的幾何形狀及特徵。`,
        q_en: `A moving point $P$ maintains a fixed distance of $${r}$ from the fixed point $G(${h}, ${k})$. Denote the locus of $P$ by $\\Gamma_1$. Describe the geometric figure $\\Gamma_1$.`,
        ans_zh: `$\\Gamma_1$ 是以 $G(${h}, ${k})$ 為**圓心**、半徑為 $${r}$ 的**圓**。`,
        ans_en: `$\\Gamma_1$ is a **circle** with centre $G(${h}, ${k})$ and radius $${r}$.`,
        r_zh: `正確寫出以 $G(${h}, ${k})$ 為圓心、半徑為 $${r}$ 的圓`,
        r_en: `State circle with centre $G(${h}, ${k})$ and radius $${r}$`
      },
      {
        q_zh: `兩直線 $L_1$ 及 $L_2$ 互相平行。動點 $P$ 移動時與 $L_1$ 及 $L_2$ 保持相等的垂直距離。將 $P$ 的軌跡記為 $\\Gamma_1$。描述 $\\Gamma_1$ 與 $L_1$ 及 $L_2$ 之間的幾何關係。`,
        q_en: `Two straight lines $L_1$ and $L_2$ are parallel. A moving point $P$ maintains an equal perpendicular distance from $L_1$ and $L_2$. Denote the locus of $P$ by $\\Gamma_1$. Describe the geometric relationship between $\\Gamma_1$ and $L_1, L_2$.`,
        ans_zh: `$\\Gamma_1$ 是一條**平行於 $L_1$ 及 $L_2$** 且位於 $L_1$ 與 $L_2$ 正中間（與兩線等距）的**直線**。`,
        ans_en: `$\\Gamma_1$ is a **straight line parallel to** $L_1$ and $L_2$ and **equidistant from** (midway between) them.`,
        r_zh: `正確寫出 $\\Gamma_1$ 平行於 $L_1$（及 $L_2$）且位於兩線正中間的直線`,
        r_en: `State straight line parallel to and midway between $L_1$ and $L_2$`
      },
      {
        q_zh: `在 $\\angle AOB$ 內部，動點 $P$ 移動時與線段 $OA$ 及 $OB$ 保持相等的垂直距離。將 $P$ 的軌跡記為 $\\Gamma_2$。寫出 $\\Gamma_2$ 與 $\\angle AOB$ 之間的幾何關係。`,
        q_en: `Inside $\\angle AOB$, a moving point $P$ maintains an equal perpendicular distance from $OA$ and $OB$. Denote the locus of $P$ by $\\Gamma_2$. Describe the geometric relationship between $\\Gamma_2$ and $\\angle AOB$.`,
        ans_zh: `$\\Gamma_2$ 是 $\\angle AOB$ 的**角平分線**（平分 $\\angle AOB$）。`,
        ans_en: `$\\Gamma_2$ is the **angle bisector** of $\\angle AOB$.`,
        r_zh: `正確寫出 $\\Gamma_2$ 為 $\\angle AOB$ 的角平分線`,
        r_en: `State that $\\Gamma_2$ is the angle bisector of $\\angle AOB$`
      },
      {
        q_zh: `動點 $P$（異於 $A$ 及 $B$）移動時使得 $PA \\perp PB$。將 $P$ 的軌跡記為 $\\Gamma_2$。描述 $\\Gamma_2$ 與線段 $AB$ 之間的幾何關係。`,
        q_en: `A moving point $P$ (distinct from $A$ and $B$) moves such that $PA \\perp PB$. Denote the locus of $P$ by $\\Gamma_2$. Describe the geometric relationship between $\\Gamma_2$ and $AB$.`,
        ans_zh: `$\\Gamma_2$ 是以線段 $AB$ 為**直徑的圓**（不包括 $A$ 及 $B$ 兩點）。`,
        ans_en: `$\\Gamma_2$ is the **circle with $AB$ as a diameter** (excluding points $A$ and $B$).`,
        r_zh: `正確寫出以 $AB$ 為直徑的圓（不含 $A, B$ 兩點）`,
        r_en: `State circle with $AB$ as diameter (excluding $A, B$)`
      },
      {
        q_zh: `動點 $P$ 移動時與定直線 $L$ 保持固定的垂直距離 $${d}$。將 $P$ 的軌跡記為 $\\Gamma_2$。描述 $\\Gamma_2$ 與 $L$ 之間的幾何關係。`,
        q_en: `A moving point $P$ maintains a fixed perpendicular distance of $${d}$ from a straight line $L$. Denote the locus of $P$ by $\\Gamma_2$. Describe the geometric relationship between $\\Gamma_2$ and $L$.`,
        ans_zh: `$\\Gamma_2$ 是**一對平行於 $L$ 的直線**，位於 $L$ 的兩側且與 $L$ 的垂直距離均為 $${d}$。`,
        ans_en: `$\\Gamma_2$ is a **pair of straight lines parallel to $L$**, at a perpendicular distance of $${d}$ on either side of $L$.`,
        r_zh: `正確寫出一對平行於 $L$ 且與 $L$ 距離為 $${d}$ 的直線`,
        r_en: `State pair of parallel lines at distance $${d}$ from $L$`
      }
    ];
    const picked = rng.shuffle(scenarios).slice(0, 2);
    const s1 = picked[0], s2 = picked[1];
    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 3, status: "generated",
      question_zh: `（只需寫出幾何關係，無須求方程）\n(a) ${s1.q_zh}（1 分）\n(b) ${s2.q_zh}（2 分）`,
      question_en: `(Describe the geometric relationships only; no equations are required.)\n(a) ${s1.q_en} (1 mark)\n(b) ${s2.q_en} (2 marks)`,
      svg: "",
      solution_zh: `(a) ${s1.ans_zh}\n\n(b) ${s2.ans_zh}`,
      solution_en: `(a) ${s1.ans_en}\n\n(b) ${s2.ans_en}`,
      rubric: [
        { code: "1A", pts: 1, zh: `(a) ${s1.r_zh}`, en: `(a) ${s1.r_en}` },
        { code: "1A", pts: 1, zh: `(b) 寫出正確幾何圖形類別（如直線／圓／角平分線）`, en: `(b) Identify the correct geometric shape/type` },
        { code: "1A", pts: 1, zh: `(b) 完整寫明關鍵幾何關係：${s2.r_zh}`, en: `(b) State complete geometric parameters: ${s2.r_en}` }
      ]
    };
  }

  function genGeoRelV1(rng, qnum) {
    // Function graph transformation geometric description ONLY (3 marks, like 2016 Q18 / 2019 Q19 / 2024 Q19)
    const h = rng.int(2, 9);
    const k = rng.int(2, 12);
    const s = rng.pick([2, 3, 4, 5]);
    const templates = [
      {
        expr: `f(x - ${h}) + ${k}`,
        zh1: `向右平移 $${h}$ 單位`, en1: `translate right by $${h}$ units`,
        zh2: `向上平移 $${k}$ 單位`, en2: `translate upwards by $${k}$ units`
      },
      {
        expr: `f(x + ${h}) - ${k}`,
        zh1: `向左平移 $${h}$ 單位`, en1: `translate left by $${h}$ units`,
        zh2: `向下平移 $${k}$ 單位`, en2: `translate downwards by $${k}$ units`
      },
      {
        expr: `-f(x) + ${k}`,
        zh1: `沿 $x$ 軸反射`, en1: `reflect about the $x$-axis`,
        zh2: `向上平移 $${k}$ 單位`, en2: `translate upwards by $${k}$ units`
      },
      {
        expr: `f(-x) - ${k}`,
        zh1: `沿 $y$ 軸反射`, en1: `reflect about the $y$-axis`,
        zh2: `向下平移 $${k}$ 單位`, en2: `translate downwards by $${k}$ units`
      },
      {
        expr: `${s}f(x) + ${k}`,
        zh1: `沿 $y$ 軸方向放大至原來的 $${s}$ 倍`, en1: `enlarge along the $y$-axis to $${s}$ times the original`,
        zh2: `向上平移 $${k}$ 單位`, en2: `translate upwards by $${k}$ units`
      },
      {
        expr: `f\\!\\left(\\dfrac{x}{${s}}\\right) + ${k}`,
        zh1: `沿 $x$ 軸方向放大至原來的 $${s}$ 倍`, en1: `enlarge along the $x$-axis to $${s}$ times the original`,
        zh2: `向上平移 $${k}$ 單位`, en2: `translate upwards by $${k}$ units`
      }
    ];
    const tp = rng.pick(templates);
    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 3, status: "generated",
      question_zh: `設 $y = f(x)$ 為一函數的圖像。已知透過一連串幾何變換，可把 $y = f(x)$ 的圖像變換為 $y = ${tp.expr}$ 的圖像。\n寫出把 $y = f(x)$ 的圖像變換成 $y = ${tp.expr}$ 的圖像所涉及的幾何變換（須註明變換順序、方向及數值）。（3 分）`,
      question_en: `Let the graph of $y = g(x)$ be obtained from the graph of $y = f(x)$ by a sequence of geometric transformations, where $g(x) = ${tp.expr}$.\nDescribe the geometric transformation(s) from the graph of $y = f(x)$ to the graph of $y = g(x)$ (state the order, direction/axis, and magnitude clearly). (3 marks)`,
      svg: "",
      solution_zh: `把 $y = f(x)$ 的圖像變換為 $y = ${tp.expr}$ 的圖像，可依次進行以下兩項幾何變換：\n1. 先將圖像**${tp.zh1}**；\n2. 然後將所得圖像**${tp.zh2}**。`,
      solution_en: `To obtain the graph of $y = ${tp.expr}$ from the graph of $y = f(x)$:\n1. First **${tp.en1}**;\n2. Then **${tp.en2}**.`,
      rubric: [
        { code: "1A", pts: 1, zh: `正確寫出第一項變換：${tp.zh1}`, en: `Correct first transformation: ${tp.en1}` },
        { code: "1A", pts: 1, zh: `正確寫出第二項變換：${tp.zh2}`, en: `Correct second transformation: ${tp.en2}` },
        { code: "1A", pts: 1, zh: `兩項變換的先後次序完全正確無誤`, en: `Correct order of the two transformations` }
      ]
    };
  }

  function genGeoRelV2(rng, qnum) {
    // Four Centres of a Triangle — pure geometric position & collinearity relationship (3 marks)
    const isRight = rng.pick([true, false]);
    if (isRight) {
      const a = rng.int(3, 8) * 2;
      const b = rng.int(3, 8) * 2;
      const svg = `<svg viewBox='0 0 320 200' class='q-svg'>` +
        `<line x1='30' y1='165' x2='290' y2='165' stroke='#64748b' stroke-width='1.4'/>` +
        `<line x1='55' y1='185' x2='55' y2='20' stroke='#64748b' stroke-width='1.4'/>` +
        `<polygon points='55,165 245,165 55,45' fill='#f0fdf4' stroke='#0f172a' stroke-width='2'/>` +
        `<polyline points='55,151 69,151 69,165' fill='none' stroke='#0f172a' stroke-width='1.4'/>` +
        `<circle cx='150' cy='105' r='3.5' fill='#0369a1'/>` +
        `<text x='42' y='180' font-size='13' font-style='italic' font-weight='700' fill='#0f172a'>O(0,0)</text>` +
        `<text x='248' y='182' text-anchor='middle' font-size='13' font-style='italic' font-weight='700' fill='#0f172a'>A(${a},0)</text>` +
        `<text x='64' y='38' font-size='13' font-style='italic' font-weight='700' fill='#0f172a'>B(0,${b})</text>` +
        `<text x='160' y='98' font-size='12' fill='#0369a1'>M</text>` +
        `</svg>`;
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 3, status: "generated",
        question_zh: `圖中顯示直角坐標平面上的直角三角形 $\\triangle OAB$，其頂點為 $O(0, 0)$、$A(${a}, 0)$ 及 $B(0, ${b})$，其中 $\\angle AOB = 90^\\circ$，而 $M$ 為斜邊 $AB$ 的中點。\n(a) 寫出 $\\triangle OAB$ 的**外心（Circumcentre）**的幾何位置及其坐標。（2 分）\n(b) 寫出 $\\triangle OAB$ 的**垂心（Orthocentre）**的幾何位置。（1 分）`,
        question_en: `The figure shows a right-angled triangle $\\triangle OAB$ with vertices $O(0, 0)$, $A(${a}, 0)$, and $B(0, ${b})$, where $\\angle AOB = 90^\\circ$ and $M$ is the mid-point of hypotenuse $AB$.\n(a) Write down the geometric position and coordinates of the **circumcentre** of $\\triangle OAB$. (2 marks)\n(b) Write down the geometric position of the **orthocentre** of $\\triangle OAB$. (1 mark)`,
        svg,
        solution_zh: `(a) 直角三角形的外心必位於**斜邊 $AB$ 的中點 $M$**，故其坐標為 $\\left(\\dfrac{${a}+0}{2},\\, \\dfrac{0+${b}}{2}\\right) = (${a / 2},\\, ${b / 2})$。\n\n(b) 直角三角形的垂心必位於**直角頂點 $O(0, 0)$**。`,
        solution_en: `(a) The circumcentre of a right-angled triangle is the **mid-point $M$ of its hypotenuse $AB$**, with coordinates $(${a / 2},\\, ${b / 2})$.\n\n(b) The orthocentre of a right-angled triangle is the **right-angle vertex $O(0, 0)$**.`,
        rubric: [
          { code: "1A", pts: 1, zh: `(a) 正確寫出外心位於斜邊 $AB$ 的中點 $M$`, en: `(a) State circumcentre is the mid-point of hypotenuse $AB$` },
          { code: "1A", pts: 1, zh: `(a) 正確坐標 $(${a / 2}, ${b / 2})$`, en: `(a) Correct coordinates $(${a / 2}, ${b / 2})$` },
          { code: "1A", pts: 1, zh: `(b) 正確寫出垂心為直角頂點 $O(0, 0)$`, en: `(b) State orthocentre is the right-angle vertex $O(0, 0)$` }
        ]
      };
    } else {
      const p = rng.int(3, 8);
      const q = rng.int(5, 12);
      const svg = `<svg viewBox='0 0 320 200' class='q-svg'>` +
        `<polygon points='160,30 70,165 250,165' fill='#f0fdf4' stroke='#0f172a' stroke-width='2'/>` +
        `<line x1='160' y1='30' x2='160' y2='165' stroke='#0369a1' stroke-width='1.5' stroke-dasharray='5,4'/>` +
        `<polyline points='160,153 172,153 172,165' fill='none' stroke='#0369a1' stroke-width='1.2'/>` +
        `<text x='160' y='22' text-anchor='middle' font-size='13.5' font-style='italic' font-weight='700' fill='#0f172a'>A(0, ${q})</text>` +
        `<text x='56' y='182' text-anchor='middle' font-size='13.5' font-style='italic' font-weight='700' fill='#0f172a'>B(-${p}, 0)</text>` +
        `<text x='262' y='182' text-anchor='middle' font-size='13.5' font-style='italic' font-weight='700' fill='#0f172a'>C(${p}, 0)</text>` +
        `<text x='160' y='182' text-anchor='middle' font-size='13' font-style='italic' fill='#0369a1'>M(0,0)</text>` +
        `</svg>`;
      return {
        id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 3, status: "generated",
        question_zh: `圖中顯示等腰三角形 $\\triangle ABC$，其頂點為 $A(0, ${q})$、$B(-${p}, 0)$ 及 $C(${p}, 0)$，滿足 $AB = AC$，且 $M(0, 0)$ 為 $BC$ 的中點。\n(a) 寫出線段 $AM$ 與底邊 $BC$ 之間的幾何關係。（1 分）\n(b) 設 $I$、$G$、$O$ 及 $H$ 分別為 $\\triangle ABC$ 的內心、形心、外心及垂心。寫出這四點共同滿足的一項幾何關係，並指出它們位於哪一條直線上。（2 分）`,
        question_en: `The figure shows an isosceles triangle $\\triangle ABC$ with vertices $A(0, ${q})$, $B(-${p}, 0)$, and $C(${p}, 0)$, where $AB = AC$ and $M(0, 0)$ is the mid-point of $BC$.\n(a) Describe the geometric relationship between $AM$ and base $BC$. (1 mark)\n(b) Let $I$, $G$, $O$, and $H$ be the incentre, centroid, circumcentre, and orthocentre of $\\triangle ABC$ respectively. Describe the geometric relationship shared by these four centres and state the line on which they lie. (2 marks)`,
        svg,
        solution_zh: `(a) $AM$ 是 $BC$ 的**垂直平分線**（即 $AM \\perp BC$ 且平分 $BC$，同時亦平分 $\\angle BAC$）。\n\n(b) $I$、$G$、$O$ 及 $H$ 四點**共線**（同在一條直線上），且全部位於等腰三角形的對稱軸——即 **$y$ 軸**（直線 $x = 0$ / 直線 $AM$）上。`,
        solution_en: `(a) $AM$ is the **perpendicular bisector** of $BC$ ($AM \\perp BC$ and bisects $BC$).\n\n(b) The four centres $I$, $G$, $O$, and $H$ are **collinear**, and they all lie on the axis of symmetry of $\\triangle ABC$, i.e. the **$y$-axis** (the line $x = 0$ / line $AM$).`,
        rubric: [
          { code: "1A", pts: 1, zh: `(a) 正確指出 $AM$ 垂直平分 $BC$（或 $AM \\perp BC$）`, en: `(a) State $AM$ is the perpendicular bisector of $BC$` },
          { code: "1A", pts: 1, zh: `(b) 正確寫出四心共線（位於同一條直線上）`, en: `(b) State that the four centres are collinear` },
          { code: "1A", pts: 1, zh: `(b) 正確指出它們均位於 $y$ 軸（$x = 0$ / 對稱軸 $AM$）上`, en: `(b) State they all lie on the $y$-axis ($x = 0$ / line $AM$)` }
        ]
      };
    }
  }

  function genGeoRelV3(rng, qnum) {
    // Circle, Point & Tangent Line Geometric Relationships ONLY (3 marks)
    const h = rng.int(2, 8);
    const k = rng.int(2, 8);
    const r = rng.int(4, 7);
    const caseType = rng.pick(["tangent", "secant", "external"]);
    const dLine = caseType === "tangent" ? r : (caseType === "secant" ? r - 2 : r + 3);
    const lineX = h + dLine;
    const relZh = caseType === "tangent"
      ? `直線 $L$ 與圓 $C$ **相切**（只有 $1$ 個交點），即 $L$ 為圓 $C$ 的**切線**`
      : caseType === "secant"
        ? `直線 $L$ 與圓 $C$ **相交於兩個相異點**`
        : `直線 $L$ 與圓 $C$ **不相交**（沒有交點）`;
    const relEn = caseType === "tangent"
      ? `Line $L$ is **tangent** to circle $C$ (touches $C$ at exactly $1$ point)`
      : caseType === "secant"
        ? `Line $L$ **intersects** circle $C$ at **two distinct points**`
        : `Line $L$ **does not intersect** circle $C$`;

    // Part (b): point P at (h, k + dp)
    const pInside = rng.pick([true, false]);
    const dp = pInside ? r - 1 : r + 2;
    const pRelZh = pInside ? `點 $P$ 位於圓 $C$ **內部**` : `點 $P$ 位於圓 $C$ **外部**`;
    const pRelEn = pInside ? `Point $P$ lies **inside** circle $C$` : `Point $P$ lies **outside** circle $C$`;

    return {
      id: `BRND-Q${qnum}`, section: "B", year: "模擬", qnum, topicId: "b_geo_relation", marks: 3, status: "generated",
      question_zh: `已知圓 $C$ 的方程為 $(x - ${h})^2 + (y - ${k})^2 = ${r * r}$，圓心為 $G$。\n(a) 寫出鉛垂線 $L: x = ${lineX}$ 與圓 $C$ 之間的幾何位置關係，並簡述理由。（2 分）\n(b) 寫出點 $P(${h}, ${k + dp})$ 與圓 $C$ 之間的幾何位置關係。（1 分）`,
      question_en: `The equation of circle $C$ is $(x - ${h})^2 + (y - ${k})^2 = ${r * r}$ with centre $G$.\n(a) Describe the geometric relationship between the vertical line $L: x = ${lineX}$ and circle $C$, giving a brief reason. (2 marks)\n(b) Describe the geometric position of point $P(${h}, ${k + dp})$ relative to circle $C$. (1 mark)`,
      svg: "",
      solution_zh: `由標準式可得圓心 $G = (${h}, ${k})$，半徑 $r = ${r}$。\n\n(a) 圓心 $G(${h}, ${k})$ 至鉛垂線 $x = ${lineX}$ 的垂直距離為 $|${lineX} - ${h}| = ${dLine}$。\n由於該距離${caseType === "tangent" ? "$= r$" : (caseType === "secant" ? "$< r$" : "$> r$")}（$${dLine} ${caseType === "tangent" ? "=" : (caseType === "secant" ? "<" : ">")} ${r}$），故${relZh}。\n\n(b) $GP = |(${k + dp}) - ${k}| = ${dp} ${pInside ? "<" : ">"} ${r} = r$，因此${pRelZh}。`,
      solution_en: `From the standard form, centre $G = (${h}, ${k})$ and radius $r = ${r}$.\n\n(a) The perpendicular distance from $G(${h}, ${k})$ to $L: x = ${lineX}$ is $|${lineX} - ${h}| = ${dLine}$.\nSince $${dLine} ${caseType === "tangent" ? "=" : (caseType === "secant" ? "<" : ">")} ${r} = r$, ${relEn}.\n\n(b) Since $GP = ${dp} ${pInside ? "<" : ">"} ${r} = r$, ${pRelEn}.`,
      rubric: [
        { code: "1M", pts: 1, zh: `(a) 指出圓心 $G(${h}, ${k})$、半徑 $r = ${r}$ 並比較圓心至 $L$ 之距離 $${dLine}$`, en: `(a) Compare distance $${dLine}$ from centre $G(${h},${k})$ with radius $r = ${r}$` },
        { code: "1A", pts: 1, zh: `(a) 正確結論：${relZh}`, en: `(a) Correct relationship: ${relEn}` },
        { code: "1A", pts: 1, zh: `(b) 正確結論：${pRelZh}`, en: `(b) Correct position: ${pRelEn}` }
      ]
    };
  }

  // =========================================================================
  // REGISTRY & PAPER GENERATORS
  // =========================================================================
  const TOPIC_VARIANTS_B = {
    b_prob_comb: [genProbV0, genProbV1, genProbV2, genProbV3],
    b_trig_app: [genTrig2DV0, genTrig2DV1, genTrig2DV2, genTrig2DV3],
    b_geo_relation: [genGeoRelV0, genGeoRelV1, genGeoRelV2, genGeoRelV3]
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
      zh: "只寫出幾何關係（軌跡 / 變換 / 圓與四心）",
      en: "Geometric Relationship Descriptions Only"
    }
  ];

  // Focused Section B Paper: 5 questions (Q15–Q19, 20 marks) strictly covering the 3 requested pillars!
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
      geoFns[0](rng, 17),    // 3 marks
      trig4Fns[0](rng, 18),  // 4 marks
      trig5Fns[0](rng, 19)   // 5 marks
    ];
    const totalMarks = qs.reduce((s, q) => s + q.marks, 0); // 4+4+3+4+5 = 20 marks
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
