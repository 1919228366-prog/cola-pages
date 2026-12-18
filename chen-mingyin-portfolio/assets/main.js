/* =========================================================
   陈铭茵 · 运营作品集 — interactions
   ========================================================= */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // ?skip=1 → 跳过开场动画（调试 / 截图时用）
  const skipLoader = /[?&]skip=1/.test(location.search);

  /* ---------------------------------------------------------
     1. LOADER
     --------------------------------------------------------- */
  const loader = document.getElementById("loader");
  const countEl = document.getElementById("loaderCount");
  const barEl = document.getElementById("loaderBar");

  function runLoader() {
    if (reduceMotion || skipLoader) return finishLoader();

    let value = 0;
    let raf;
    const start = performance.now();
    const DURATION = 1500;

    function tick(now) {
      const t = Math.min((now - start) / DURATION, 1);
      // ease-out so it feels like real loading, not a linear timer
      const eased = 1 - Math.pow(1 - t, 2.4);
      value = Math.round(eased * 100);
      countEl.textContent = String(value).padStart(3, "0");
      barEl.style.width = value + "%";
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(finishLoader, 260);
      }
    }
    raf = requestAnimationFrame(tick);
  }

  function finishLoader() {
    if (loader.classList.contains("is-done")) return;
    countEl.textContent = "100";
    barEl.style.width = "100%";
    loader.classList.add("is-done");
    document.body.classList.remove("is-locked");
    setTimeout(() => {
      loader.style.display = "none";
    }, 1100);
    document.querySelectorAll(".hero [data-reveal]").forEach((el, i) => {
      setTimeout(() => el.classList.add("is-in"), 120 + i * 110);
    });
  }

  document.body.classList.add("is-locked");
  if (skipLoader) finishLoader();
  window.addEventListener("load", runLoader);
  // safety: never trap the page if load never fires
  setTimeout(() => {
    if (!loader.classList.contains("is-done")) runLoader();
  }, 2600);

  /* ---------------------------------------------------------
     2. CURSOR
     --------------------------------------------------------- */
  const cursor = document.getElementById("cursor");
  if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let rx = tx, ry = ty;

    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      cursor.style.transform = `translate(${tx}px,${ty}px)`;
    }, { passive: true });

    (function loop() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      const ring = cursor.querySelector(".cursor__ring");
      ring.style.left = rx - tx + "px";
      ring.style.top = ry - ty + "px";
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll("a, button, .card").forEach((el) => {
      el.addEventListener("mouseenter", () => cursor.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursor.classList.remove("is-hover"));
    });
  }

  /* ---------------------------------------------------------
     3. NAV
     --------------------------------------------------------- */
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");

  const onScroll = () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });

  document.querySelectorAll("#navLinks a").forEach((a) => {
    a.addEventListener("click", () => nav.classList.remove("is-open"));
  });

  /* active section marker */
  const navLinks = Array.from(document.querySelectorAll('#navLinks a[href^="#"]'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => navObs.observe(s));
  }

  /* ---------------------------------------------------------
     4. SCROLL REVEAL (auto-assigned)
     --------------------------------------------------------- */
  const revealTargets = document.querySelectorAll(
    ".section__head, .about__portrait, .about__body, .contact-chips, .timeline li, .card, .advantage, .footer__title, .footer__mail, .footer__list, .hero .eyebrow, .hero__title, .hero__grid, .hero__foot"
  );

  revealTargets.forEach((el, i) => {
    el.setAttribute("data-reveal", "");
    el.style.transitionDelay = (i % 4) * 70 + "ms";
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealTargets.forEach((el) => {
      if (!el.closest(".hero")) io.observe(el);
    });
  } else {
    revealTargets.forEach((el) => el.classList.add("is-in"));
  }

  if (skipLoader) revealTargets.forEach((el) => el.classList.add("is-in"));

  /* ---------------------------------------------------------
     5. PROJECT DATA + MODAL
     --------------------------------------------------------- */
  const PROJECTS = {
    p1: {
      meta: "2026 · 跨境店铺 · Temu",
      title: "Temu 商品上架 · 一款车载扶手箱",
      lead: "独立完成一款车载扶手箱在 Temu（拼多多跨境）的完整上架：从 SKU 拆分、图片规范，到申报价填写与合规检查。",
      img: "assets/project-temu.jpg",
      alt: "Temu 卖家后台新建商品页",
      detail: [
        {
          h: "背景",
          p: "一款汽车扶手箱有多个版本，直接按「一个链接卖完」会上架失败：尺寸、舵向、配置都不一样，买家也选不清楚。"
        },
        {
          h: "我做了什么",
          list: [
            "把「车型 / 2.0·3.0 / 带压缩冰箱 / 左舵·右舵」拆成 SKU，按车型＋配置＋舵向命名",
            "按平台规则准备 1:1、大于 800px、小于 2MB 的预览图，保证图片与规格一一对应",
            "填写申报价与单品数量，补齐证明材料，逐条核对《商品发布规则》后提交"
          ]
        },
        {
          h: "结论",
          p: "SKU 命名和图片规范看着是后台的格式活，实际决定买家能不能一次选对——选错一次就是一次退货。"
        }
      ]
    },
    p2: {
      meta: "2026 · 数据分析 · Excel",
      title: "Excel 商品销售分析 · 谁在撑销售额",
      lead: "一份户外类目的销售表：四类共 10 个 SKU、总销量 1444 件、总销售额 29.2 万元。目标是把「谁在撑、谁在拖」一页看出来。",
      img: "assets/project-excel.png",
      alt: "Excel 数据透视表与柱状图",
      detail: [
        {
          h: "背景",
          p: "原始表是流水，看不出结构。要回答的问题很具体：哪几个商品贡献了大部分销售额，哪些商品占了位置却没贡献金额。"
        },
        {
          h: "我做了什么",
          list: [
            "用数据透视表做「类目 → 商品」两级汇总，得到销量与销售额",
            "加算销量占比、销售额占比、畅销比率，并按销售额排名",
            "用柱状图拉出头部商品，配合「畅销 / 滞销」标记定位问题 SKU"
          ]
        },
        {
          h: "结论",
          p: "轻量冲锋衣、城市通勤背包撑起销售额头部；也有商品销量排得上去、销售额却靠后——通常是客单价或定价出了问题。下一步该把畅销比率和客单价放在一起看，判断加推还是清货。"
        }
      ]
    },
    p3: {
      meta: "2026 · 数据分析 · SQL",
      title: "SQL 卖家分层 · 一条查询筛出该被跟进的人",
      lead: "模拟电商库（卖家表 60 行、交易表 480 行），要按卖家维度看近半年的经营健康度，输出一张能直接拿去做跟进的画像表。",
      img: "assets/project-sql.jpg",
      alt: "SQLite 查询结果",
      detail: [
        {
          h: "背景",
          p: "运营要跟进谁，靠感觉不行。需要一个可重复执行的查询，一次给出所有卖家的关键指标。"
        },
        {
          h: "我做了什么",
          list: [
            "建表语句原样导入，整理时间字段，确认口径",
            "一条 GROUP BY 聚合出 8 个指标：近 6 个月平均订单量、订单波动（CV）、平均退款率、平均 ROI、平均结算天数、月均结算额等",
            "输出 55 个卖家的画像表，按退款率 + 结算周期筛出「需要运营介入」的对象"
          ]
        },
        {
          h: "结论",
          p: "指标的意义在于能回答问题。要让数据说出「谁该被跟进」，指标就必须彼此可比——这也是我做这张表时最先调整的地方。"
        }
      ]
    },
    p4: {
      meta: "2026 · 商品内容 · 素材",
      title: "商品素材体系 · 一张图回答一个问题",
      lead: "同一款扶手箱，需要一套能直接上货架的素材。做法是让每张图只负责回答买家一个问题。",
      img: "assets/project-goods.jpg",
      alt: "商品场景图与细节图",
      detail: [
        {
          h: "三类图，三个问题",
          list: [
            "白底主图：合不合车？——尺寸标到 mm 与 inch",
            "场景图：装在哪？——装车实拍 + 适配车型（奥德赛 / 艾力绅）",
            "细节图：颜色与质感？——原车色、两色可选、缝线与皮质"
          ]
        },
        {
          h: "为什么这样做",
          p: "买家的问题如果留到客服环节才解决，转化就已经漏了一次。把疑问提前放进详情页，是最便宜的一步优化。"
        }
      ]
    },
    p5: {
      meta: "2026 · 小红书 · 内容传播",
      title: "小红书活动实拍 · 一条笔记 10.1 万浏览",
      lead: "自己到 SMFK 聚龙湾太古里活动现场拍摄并发布笔记：101,406 浏览、1,221 赞。",
      img: "assets/project-xhs.jpg",
      alt: "小红书笔记：smfk 聚龙湾太古里活动，101406 浏览",
      detail: [
        {
          h: "做了什么",
          list: [
            "到 SMFK（聚龙湾太古里）线下活动现场，自己取景、抓拍",
            "把现场图直接发成小红书笔记，标题用品牌名 + 场地名（smfk聚龙湾太古里活动）",
            "单条数据：101,406 浏览、1,221 赞"
          ]
        },
        {
          h: "为什么能起量",
          p: "现场画面是第一手的东西，别人复制不了；标题直接用上了品牌名和场地名，搜得到、认得准。我的判断是：真实场景 + 对的名字，就是它能跑到十万的原因。"
        },
        {
          h: "结论",
          p: "内容好不好，不看拍得多精，看是不是替没到场的人回答了「现场是什么样」。"
        }
      ]
    }
  };

  const modal = document.getElementById("modal");
  const modalImg = document.getElementById("modalImg");
  const modalMeta = document.getElementById("modalMeta");
  const modalTitle = document.getElementById("modalTitle");
  const modalLead = document.getElementById("modalLead");
  const modalDetail = document.getElementById("modalDetail");
  let lastFocus = null;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function openProject(key) {
    const p = PROJECTS[key];
    if (!p) return;
    lastFocus = document.activeElement;

    modalImg.src = p.img;
    modalImg.alt = p.alt;
    modalMeta.textContent = p.meta;
    modalTitle.textContent = p.title;
    modalLead.textContent = p.lead;

    modalDetail.innerHTML = p.detail
      .map((d) => {
        const body = d.list
          ? "<ul>" + d.list.map((li) => "<li>" + esc(li) + "</li>").join("") + "</ul>"
          : "<p>" + esc(d.p) + "</p>";
        return "<article><h4>" + esc(d.h) + "</h4>" + body + "</article>";
      })
      .join("");

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    modal.querySelector(".modal__panel").scrollTop = 0;
    modal.querySelector(".modal__close").focus();
  }

  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lastFocus) lastFocus.focus();
  }

  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => openProject(card.dataset.project));
  });

  modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  /* ---------------------------------------------------------
     6. SMOOTH ANCHORS (respect reduced motion)
     --------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });
})();

