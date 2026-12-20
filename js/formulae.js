/**
 * YCKMC HKDSE S6 Bilingual Formulae List (31 Pages, Chinese & English)
 * - 1-to-1 page-aligned directory across both PDFs (assets/s6-formulae-zh.pdf & assets/s6-formulae-en.pdf)
 * - Lazy-loaded PDF.js high-DPI canvas rendering (with CMap support for crisp CJK/math fonts)
 * - Seamless fallback to native browser PDF viewer if CDN is unavailable
 */
(function () {
  const PDFJS_VERSION = "3.11.174";
  const PDFJS_CDN = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}`;

  const STRANDS = [
    { id: "all", zh: "全部 31 頁", en: "All 31 Pages" },
    { id: "algebra", zh: "數與代數 (P.1–10)", en: "Number & Algebra (P.1–10)" },
    { id: "geometry", zh: "度量、圖形與空間 (P.11–27)", en: "Measures, Shape & Space (P.11–27)" },
    { id: "data", zh: "數據處理 (P.28–31)", en: "Data Handling (P.28–31)" }
  ];

  const PAGES = [
    // Number & Algebra (P.1 - P.10)
    { page: 1, strand: "algebra", zh: "算術運算・指數定律及多項式", en: "Basic Arithmetic, Indices & Polynomials", kw: "正負號 指數 多項式 因式分解 恆等式 平方差 完全平方 平方數 餘式定理 因式定理 除法算式 arithmetic indices polynomials identities factorization remainder factor theorem square numbers" },
    { page: 2, strand: "algebra", zh: "根式運算與複數", en: "Surds & Complex Numbers", kw: "根式 虛數 複數 實部 虛部 i的冪 有理化 surds imaginary complex numbers real part" },
    { page: 3, strand: "algebra", zh: "百分法（盈虧、折扣、單複利息）", en: "Percentages (Profit, Discount, Interest)", kw: "百分增加 百分減少 百分變化 盈利 虧蝕 折扣 增長因子 衰變因子 單利息 複利息 percentage increase decrease profit loss discount growth decay simple compound interest" },
    { page: 4, strand: "algebra", zh: "比及比例・變分", en: "Ratios, Proportions & Variations", kw: "比 比例 正比例 反比例 正變 反變 聯變 部分變 ratio proportion direct inverse joint partial variation" },
    { page: 5, strand: "algebra", zh: "二次方程及二次函數", en: "Quadratic Equations & Functions", kw: "因式法 圖解法 二次公式 判別式 根的性質 兩根之和 兩根之積 頂點 對稱軸 開口方向 quadratic formula discriminant roots sum product vertex axis symmetry" },
    { page: 6, strand: "algebra", zh: "指數函數及對數函數", en: "Exponential & Logarithmic Functions", kw: "指數函數 對數定義 對數性質 換底公式 圖像特徵 反射 exponential logarithmic log change of base graph" },
    { page: 7, strand: "algebra", zh: "不等式（基本性質與一元一次不等式）", en: "Inequalities (Properties & Linear)", kw: "不等式 轉號 負數 一元一次不等式 數線 圖示 linear inequalities number line" },
    { page: 8, strand: "algebra", zh: "複合不等式及一元二次不等式", en: "Compound & Quadratic Inequalities", kw: "複合不等式 及 或 二次不等式 圖解法 列表法 compound and or quadratic inequalities tabulation" },
    { page: 9, strand: "algebra", zh: "等差數列及等比數列 (AS & GS)", en: "Arithmetic & Geometric Sequences", kw: "等差數列 公差 通項 首n項之和 等比數列 公比 無限項之和 AS GS arithmetic geometric sequence common difference ratio sum to infinity" },
    { page: 10, strand: "algebra", zh: "近似與誤差", en: "Approximation & Errors", kw: "最大絕對誤差 刻度間距 上限 下限 相對誤差 百分誤差 maximum absolute error scale interval upper lower limit relative percentage error" },

    // Measures, Shape & Space (P.11 - P.27)
    { page: 11, strand: "geometry", zh: "直角坐標系及直線方程", en: "Rectangular Coordinates & Straight Lines", kw: "平移 反射 旋轉 兩點距離 斜率 傾角 截距 平行線 垂直線 中點 內分點 點斜式 斜截式 兩點式 一般式 coordinate translation reflection rotation distance slope midpoint section formula straight line" },
    { page: 12, strand: "geometry", zh: "函數 f(x) 的變換", en: "Transformations of a Function f(x)", kw: "函數變換 平移 反射 伸長 縮短 function transformation translate reflect enlarge reduce" },
    { page: 13, strand: "geometry", zh: "圓的方程與直線相交", en: "Equations of Circles & Line Intersection", kw: "圓的方程 標準式 一般式 圓心 半徑 直線與圓相交 判別式 circle equation standard general form centre radius intersection" },
    { page: 14, strand: "geometry", zh: "繪畫及描述軌跡", en: "Sketching & Describing a Locus", kw: "軌跡 動點 固定距離 垂直平分線 平行線 角平分線 locus moving point circle perpendicular bisector parallel angle bisector" },
    { page: 15, strand: "geometry", zh: "常見幾何關係", en: "Common Geometric Relationships", kw: "共線 中點 平行 垂直 垂直平分線 角平分線 collinear midpoint parallel perpendicular bisector angle" },
    { page: 16, strand: "geometry", zh: "與直線有關的角・三角形", en: "Angles Relating to Lines & Triangles", kw: "直線上的鄰角 對頂角 同頂角 同位角 內錯角 同旁內角 內角和 外角 等腰三角形 等邊三角形 adjacent vertically opposite corresponding alternate interior isosceles equilateral" },
    { page: 17, strand: "geometry", zh: "全等與相似三角形・多邊形・三角形的線", en: "Congruent/Similar Triangles & Polygons", kw: "全等 SSS SAS ASA AAS RHS 相似 AAA 三邊成比例 多邊形內角和 外角和 角平分線 垂直平分線 中線 高線 congruent similar polygon interior exterior median altitude" },
    { page: 18, strand: "geometry", zh: "三角形的心・中點及截線定理", en: "Centres of Triangles, Mid-point & Intercept", kw: "內心 外心 形心 垂心 內切圓 外接圓 中點定理 截線定理 incentre circumcentre centroid orthocentre midpoint intercept theorem" },
    { page: 19, strand: "geometry", zh: "特殊四邊形（平行四邊形、菱形、長方形、正方形、梯形）", en: "Special Quadrilaterals", kw: "平行四邊形 菱形 長方形 正方形 梯形 直角梯形 等腰梯形 對角線 parallelogram rhombus rectangle square trapezium diagonal" },
    { page: 20, strand: "geometry", zh: "圓的基本性質（弦與角）", en: "Basic Properties of Circles (Chords & Angles)", kw: "弦 垂線平分弦 弦心距 圓心角 圓周角 半圓上的圓周角 同弓形內的圓周角 chord equidistant centre circumference semi-circle same segment" },
    { page: 21, strand: "geometry", zh: "圓上的角弧弦・圓內接四邊形", en: "Angles, Arcs, Chords & Cyclic Quadrilaterals", kw: "等角對等弧 弧長成比例 圓內接四邊形 對角互補 外角等於內對角 共圓 arc chord cyclic quadrilateral concyclic opposite angles" },
    { page: 22, strand: "geometry", zh: "圓的切線・內錯弓形的圓周角", en: "Tangents to Circles & Alternate Segment", kw: "切線 切線垂直半徑 切線性質 內錯弓形的圓周角 tangent radius alternate segment" },
    { page: 23, strand: "geometry", zh: "畢氏定理與三角比・仰角俯角・方位", en: "Pythagoras, Trig Ratios, Elevation & Bearings", kw: "畢氏定理 三角比 特殊角 30 45 60 三角恆等式 斜率 仰角 俯角 羅盤方位角 真方位角 pythagoras sin cos tan special angles gradient elevation depression compass true bearing" },
    { page: 24, strand: "geometry", zh: "任意角三角比・三角恆等式・正弦與餘弦公式", en: "Trig of Any Angle, Identities, Sine & Cosine Formulae", kw: "任意角 CAST 象限 正負號 誘導公式 週期 正弦公式 餘弦公式 any angle quadrant ASTC graph period sine cosine formula" },
    { page: 25, strand: "geometry", zh: "三角形面積・三維空間三角學", en: "Area of Triangle & 3D Trigonometry", kw: "三角形面積 希羅公式 投影 三垂線定理 兩直線交角 線與平面 兩平面交角 area heron projection three perpendiculars 3d angle planes" },
    { page: 26, strand: "geometry", zh: "求積法（圓、扇形、角柱、圓柱、角錐、圓錐）", en: "Mensuration (Circles, Sectors, Prisms, Cones)", kw: "圓周 圓面積 弧長 扇形面積 角柱 圓柱 曲面面積 角錐 圓錐 斜高 體積 總表面面積 circle sector arc prism cylinder pyramid cone volume surface area" },
    { page: 27, strand: "geometry", zh: "求積法（球體、相似圖形與立體、平截頭體）", en: "Mensuration (Spheres, Similar Solids & Frustums)", kw: "球體 相似平面圖形 相似立體 面積比 體積比 角錐平截頭體 圓錐平截頭體 sphere similar plane solids frustum pyramid cone" },

    // Data Handling (P.28 - P.31)
    { page: 28, strand: "data", zh: "數據處理：集中趨勢的度量", en: "Data Handling: Measures of Central Tendency", kw: "平均數 中位數 眾數 眾數組 不分組 分組 累積頻數 數據變化 加權平均數 mean median mode modal class grouped ungrouped weighted" },
    { page: 29, strand: "data", zh: "離差的度量・框線圖・標準分・正態分佈", en: "Dispersion, Box Plot, z-Score & Normal Dist.", kw: "分佈域 四分位數間距 標準差 方差 框線圖 標準分 正態分佈 改變數據影響 range IQR inter-quartile standard deviation variance box-and-whisker z-score normal distribution" },
    { page: 30, strand: "data", zh: "排列與組合", en: "Permutations & Combinations", kw: "計數原理 加法法則 乘法法則 乘階 排列 組合 nPr nCr counting addition multiplication factorial permutation combination" },
    { page: 31, strand: "data", zh: "概率（期望值、集合、加乘定律與條件概率）", en: "Probability (Expected Value, Sets & Conditional)", kw: "概率 期望值 集合 交集 併集 餘集 互斥事件 獨立事件 條件概率 probability expected value set intersection union complement mutually exclusive independent conditional" }
  ];

  let pdfjsPromise = null;
  const docCache = {}; // { zh: PDFDocumentProxy, en: PDFDocumentProxy }
  let activeRenderTask = null;
  let activeRenderSeq = 0;

  function getPdfUrl(lang) {
    return lang === "en" ? "assets/s6-formulae-en.pdf" : "assets/s6-formulae-zh.pdf";
  }

  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (pdfjsPromise) return pdfjsPromise;
    pdfjsPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${PDFJS_CDN}/build/pdf.min.js`;
      script.async = true;
      script.onload = () => {
        if (!window.pdfjsLib) {
          reject(new Error("pdfjsLib not available"));
          return;
        }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/build/pdf.worker.min.js`;
        resolve(window.pdfjsLib);
      };
      script.onerror = () => reject(new Error("Failed to load PDF.js CDN"));
      document.head.appendChild(script);
    });
    return pdfjsPromise;
  }

  async function getPdfDoc(lang) {
    const key = lang === "en" ? "en" : "zh";
    if (docCache[key]) return docCache[key];
    const pdfjsLib = await loadPdfJs();
    const loadingTask = pdfjsLib.getDocument({
      url: getPdfUrl(key),
      cMapUrl: `${PDFJS_CDN}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `${PDFJS_CDN}/standard_fonts/`
    });
    const doc = await loadingTask.promise;
    docCache[key] = doc;
    return doc;
  }

  async function renderPage({ lang, pageNum, zoom, canvasEl, statusEl, stageEl, fallbackEl }) {
    const seq = ++activeRenderSeq;
    const pNum = Math.max(1, Math.min(PAGES.length, parseInt(pageNum, 10) || 1));
    const url = getPdfUrl(lang);

    if (statusEl) {
      statusEl.style.display = "flex";
      statusEl.textContent = lang === "en"
        ? `⏳ Loading Page ${pNum} / ${PAGES.length}...`
        : `⏳ 正在載入第 ${pNum} / ${PAGES.length} 頁…`;
    }
    if (fallbackEl) fallbackEl.style.display = "none";

    try {
      const doc = await getPdfDoc(lang);
      if (seq !== activeRenderSeq) return; // superseded by newer click
      const safePage = Math.max(1, Math.min(doc.numPages, pNum));
      const page = await doc.getPage(safePage);
      if (seq !== activeRenderSeq) return;

      const baseVp = page.getViewport({ scale: 1 });
      const stageWidth = Math.max(320, ((stageEl && stageEl.clientWidth) || 820) - 28);
      const fitScale = Math.min(1.65, stageWidth / baseVp.width);
      const scale = zoom === "fit" ? fitScale : fitScale * Number(zoom || 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const viewport = page.getViewport({ scale });
      const renderViewport = page.getViewport({ scale: scale * dpr });

      if (activeRenderTask) {
        try { activeRenderTask.cancel(); } catch (_) {}
        activeRenderTask = null;
      }

      canvasEl.width = Math.floor(renderViewport.width);
      canvasEl.height = Math.floor(renderViewport.height);
      canvasEl.style.width = `${Math.floor(viewport.width)}px`;
      canvasEl.style.height = `${Math.floor(viewport.height)}px`;
      canvasEl.style.display = "block";

      const ctx = canvasEl.getContext("2d");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

      activeRenderTask = page.render({ canvasContext: ctx, viewport: renderViewport });
      await activeRenderTask.promise;
      activeRenderTask = null;

      if (seq === activeRenderSeq && statusEl) {
        statusEl.style.display = "none";
      }
    } catch (err) {
      if (err && err.name === "RenderingCancelledException") return;
      console.warn("PDF.js render fallback:", err);
      if (seq !== activeRenderSeq) return;
      if (statusEl) statusEl.style.display = "none";
      if (canvasEl) canvasEl.style.display = "none";
      if (fallbackEl) {
        fallbackEl.style.display = "block";
        fallbackEl.innerHTML = `<iframe class="fml-iframe" src="${url}#page=${pNum}" title="S6 Formulae List"></iframe>`;
      }
    }
  }

  window.YCKMC_Formulae = {
    STRANDS,
    PAGES,
    getPdfUrl,
    renderPage
  };
})();
