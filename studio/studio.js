/* Vitali Gretschko — Maximum Signaling
   Layered Parallax · Morning/Evening Lighting · Grand Salon · Archive · ⌘K */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Toast ---------------- */
  var toastEl = doc.getElementById("toast");
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2500);
  }

  /* ---------------- Morning / Twilight Lighting ---------------- */
  var btnLighting = doc.getElementById("btn-lighting");
  var lightingIcon = doc.getElementById("lighting-icon");
  var lightingLabel = doc.getElementById("lighting-label");

  function currentLighting() {
    return root.getAttribute("data-lighting") === "night" ? "night" : "day";
  }

  function applyLighting(mode, persist) {
    root.setAttribute("data-lighting", mode);
    if (persist) {
      try { localStorage.setItem("vg-studio-lighting", mode); } catch (e) { }
    }
    if (lightingIcon) lightingIcon.textContent = mode === "night" ? "☾" : "☀";
    if (lightingLabel) lightingLabel.textContent = mode === "night" ? "Twilight" : "Morning";
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = mode === "night" ? "#0e1117" : "#f4efe6";
  }
  applyLighting(currentLighting(), false);

  if (btnLighting) {
    btnLighting.addEventListener("click", function () {
      var next = currentLighting() === "night" ? "day" : "night";
      applyLighting(next, true);
      toast(next === "night" ? "Evening gallery lighting." : "Morning daylight.");
    });
  }

  /* ---------------- Views Dropdown ---------------- */
  var btnViews = doc.getElementById("btn-views");
  var viewsMenu = doc.getElementById("views-menu");
  function closeViewsMenu() {
    if (viewsMenu && !viewsMenu.hidden) {
      viewsMenu.hidden = true;
      if (btnViews) btnViews.setAttribute("aria-expanded", "false");
    }
  }
  if (btnViews && viewsMenu) {
    btnViews.addEventListener("click", function () {
      var open = viewsMenu.hidden;
      viewsMenu.hidden = !open;
      btnViews.setAttribute("aria-expanded", open ? "true" : "false");
    });
    doc.addEventListener("mousedown", function (ev) {
      if (!ev.target.closest(".views-wrap")) closeViewsMenu();
    });
  }

  /* ---------------- Smooth Pointer Parallax on Hero ---------------- */
  var stage = doc.getElementById("hero-stage");
  if (stage && !reducedMotion) {
    var targetX = 0, targetY = 0, curX = 0, curY = 0;
    var rafId = null;

    function tickParallax() {
      curX += (targetX - curX) * 0.09;
      curY += (targetY - curY) * 0.09;
      stage.style.setProperty("--px", curX.toFixed(4));
      stage.style.setProperty("--py", curY.toFixed(4));
      if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
        rafId = requestAnimationFrame(tickParallax);
      } else {
        rafId = null;
      }
    }
    function scheduleParallax() {
      if (!rafId) rafId = requestAnimationFrame(tickParallax);
    }

    stage.addEventListener("pointermove", function (ev) {
      var rect = stage.getBoundingClientRect();
      targetX = ((ev.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((ev.clientY - rect.top) / rect.height - 0.5) * 2;
      scheduleParallax();
    });
    stage.addEventListener("pointerleave", function () {
      targetX = 0;
      targetY = 0;
      scheduleParallax();
    });
  }

  /* ---------------- Scroll Progress, Scrollspy, Reveal ---------------- */
  var bar = doc.getElementById("scroll-bar");
  var scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    requestAnimationFrame(function () {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
      scrollTick = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var navLinks = Array.prototype.slice.call(doc.querySelectorAll(".site-nav a"));
  var spyMap = {};
  navLinks.forEach(function (a) {
    var id = (a.getAttribute("href") || "").slice(1);
    var sec = id && doc.getElementById(id);
    if (sec) spyMap[id] = a;
  });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      navLinks.forEach(function (a) { a.classList.remove("active"); });
      if (spyMap[en.target.id]) spyMap[en.target.id].classList.add("active");
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  Object.keys(spyMap).forEach(function (id) { spy.observe(doc.getElementById(id)); });

  var revealEls = doc.querySelectorAll(".reveal");
  if (reducedMotion) {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          ro.unobserve(en.target);
        }
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -4% 0px" });
    revealEls.forEach(function (el) { ro.observe(el); });
  }

  /* ---------------- BibTeX Copy ---------------- */
  var BIB = {
    stable: '@unpublished{gretschko_stable_contracts,\n  author = {Gretschko, Vitali and Wambach, Achim},\n  title  = {Stable Contracts under Renegotiation},\n  note   = {Revise \\& resubmit, Journal of Political Economy},\n  year   = {2026}\n}',
    te2024: '@article{gretschko2024worstcase,\n  author  = {Gretschko, Vitali and Mass, Helene},\n  title   = {Worst-Case Equilibria in First-Price Auctions},\n  journal = {Theoretical Economics},\n  volume  = {19},\n  number  = {1},\n  pages   = {61--93},\n  year    = {2024},\n  doi     = {10.3982/TE4555}\n}',
    jpube2022: '@article{riehm2022social,\n  author  = {Riehm, Tobias and Fugger, Nicolas and Gillen, Philippe and Gretschko, Vitali and Werner, Peter},\n  title   = {Social Norms, Sanctions, and Conditional Entry in Markets with Externalities: Evidence from an Artefactual Field Experiment},\n  journal = {Journal of Public Economics},\n  volume  = {212},\n  pages   = {104701},\n  year    = {2022},\n  doi     = {10.1016/j.jpubeco.2022.104701}\n}',
    ms2022: '@article{gretschko2022incomplete,\n  author  = {Gretschko, Vitali and Pollrich, Martin},\n  title   = {Incomplete Contracts in Multi-period Procurement},\n  journal = {Management Science},\n  volume  = {68},\n  number  = {7},\n  pages   = {5146--5161},\n  year    = {2022},\n  doi     = {10.1287/mnsc.2021.4123}\n}',
    geb2022: '@article{fugger2022information,\n  author  = {Fugger, Nicolas and Gretschko, Vitali and Pollrich, Martin},\n  title   = {Information Design in Sequential Procurement},\n  journal = {Games and Economic Behavior},\n  volume  = {135},\n  pages   = {79--85},\n  year    = {2022},\n  doi     = {10.1016/j.geb.2022.05.013}\n}',
    aej2020: '@article{mass2020imitation,\n  author  = {Mass, Helene and Fugger, Nicolas and Gretschko, Vitali and Wambach, Achim},\n  title   = {Imitation Perfection---A Simple Rule to Prevent Discrimination in Procurement},\n  journal = {American Economic Journal: Microeconomics},\n  volume  = {12},\n  number  = {3},\n  pages   = {189--245},\n  year    = {2020},\n  doi     = {10.1257/mic.20160250}\n}',
    jite2019: '@article{gretschko2019refugee,\n  author  = {Gretschko, Vitali},\n  title   = {A Procurement Mechanism to Assign Refugee Quotas},\n  journal = {Journal of Institutional and Theoretical Economics},\n  volume  = {175},\n  number  = {1},\n  pages   = {53--57},\n  year    = {2019},\n  doi     = {10.1628/jite-2019-0008}\n}',
    tp2017: '@article{bichler2017bargaining,\n  author  = {Bichler, Martin and Gretschko, Vitali and Janssen, Maarten},\n  title   = {Bargaining in Spectrum Auctions: A Review of the {G}erman Auction in 2015},\n  journal = {Telecommunications Policy},\n  volume  = {41},\n  number  = {5--6},\n  pages   = {325--340},\n  year    = {2017},\n  doi     = {10.1016/j.telpol.2017.01.005}\n}',
    etb2017: '@article{gillen2017qualification,\n  author  = {Gillen, Philippe and Gretschko, Vitali and Rasch, Alexander},\n  title   = {Pre-Auction or Post-Auction Qualification?},\n  journal = {Economic Theory Bulletin},\n  volume  = {5},\n  number  = {2},\n  pages   = {139--150},\n  year    = {2017},\n  doi     = {10.1007/s40505-016-0108-x}\n}',
    rand2016: '@article{gretschko2016procurement,\n  author  = {Gretschko, Vitali and Wambach, Achim},\n  title   = {Procurement under Public Scrutiny: Auctions versus Negotiations},\n  journal = {RAND Journal of Economics},\n  volume  = {47},\n  number  = {4},\n  pages   = {914--934},\n  year    = {2016},\n  doi     = {10.1111/1756-2171.12159}\n}',
    ee2015: '@article{gretschko2015excess,\n  author  = {Gretschko, Vitali and Rajko, Alexander},\n  title   = {Excess Information Acquisition in Auctions},\n  journal = {Experimental Economics},\n  volume  = {18},\n  number  = {3},\n  pages   = {335--355},\n  year    = {2015},\n  doi     = {10.1007/s10683-014-9406-z}\n}',
    et2014: '@article{gretschko2014information,\n  author  = {Gretschko, Vitali and Wambach, Achim},\n  title   = {Information Acquisition during a Descending Auction},\n  journal = {Economic Theory},\n  volume  = {55},\n  number  = {3},\n  pages   = {731--751},\n  year    = {2014},\n  doi     = {10.1007/s00199-013-0766-y}\n}',
    jme2014: '@article{gretschko2014descending,\n  author  = {Gretschko, Vitali and Rasch, Alexander and Wambach, Achim},\n  title   = {On the Strictly Descending Multi-Unit Auction},\n  journal = {Journal of Mathematical Economics},\n  volume  = {50},\n  pages   = {79--85},\n  year    = {2014},\n  doi     = {10.1016/j.jmateco.2013.10.009}\n}',
    covert2024: '@techreport{gretschko2024covert,\n  author      = {Gretschko, Vitali and Simon, Jasmina},\n  title       = {An Efficient Dynamic Mechanism with Covert Information Acquisition},\n  institution = {ZEW -- Leibniz Centre for European Economic Research},\n  type        = {ZEW Discussion Paper},\n  number      = {24-081},\n  year        = {2024}\n}',
    avn: '@techreport{fugger2025auctions,\n  author      = {Fugger, Nicolas and Gillen, Philippe and Gretschko, Vitali and Kokott, Gian-Marco and Riehm, Tobias},\n  title       = {Auctions vs. Negotiations: The Role of Communication in an Experiment with Procurement Managers},\n  institution = {ZEW -- Leibniz Centre for European Economic Research},\n  type        = {ZEW Discussion Paper},\n  number      = {25-039},\n  year        = {2025}\n}',
    coase: '@unpublished{gretschko2015coase,\n  author = {Gretschko, Vitali and Wambach, Achim},\n  title  = {Common Values and the {C}oase Conjecture: Inefficiencies in Frictionless Contract (Re-)Negotiation},\n  note   = {Annual Conference of the Verein f{\\"u}r Socialpolitik},\n  year   = {2015},\n  url    = {https://hdl.handle.net/10419/113064}\n}',
    seqproc: '@techreport{fugger2019sequential,\n  author      = {Fugger, Nicolas and Gretschko, Vitali and Pollrich, Martin},\n  title       = {Sequential Procurement with Limited Commitment},\n  institution = {ZEW -- Leibniz Centre for European Economic Research},\n  type        = {ZEW Discussion Paper},\n  number      = {19-030},\n  year        = {2019}\n}',
    ccauction: '@incollection{gretschko2017bidding,\n  author    = {Gretschko, Vitali and Knapek, Stephan and Wambach, Achim},\n  title     = {Bidding Complexities in the Combinatorial Clock Auction},\n  booktitle = {Handbook of Spectrum Auction Design},\n  editor    = {Bichler, Martin and Goeree, Jacob K.},\n  publisher = {Cambridge University Press},\n  pages     = {731--747},\n  year      = {2017},\n  doi       = {10.1017/9781316471609.034}\n}',
    sustproc: '@incollection{gretschko2018nachhaltige,\n  author    = {Gretschko, Vitali and Haas, Florian},\n  title     = {{Nachhaltige Gesch{\\"a}ftsmodelle im Einkauf: Eine Fallstudie}},\n  booktitle = {{CSR und Gesch{\\"a}ftsmodelle: Auf dem Weg zum zeitgem{\\"a}{\\ss}en Wirtschaften}},\n  editor    = {Bungard, Patrick},\n  series    = {Management-Reihe Corporate Social Responsibility},\n  publisher = {Springer Gabler},\n  address   = {Berlin, Heidelberg},\n  pages     = {363--376},\n  year      = {2018},\n  doi       = {10.1007/978-3-662-52882-2_23}\n}',
    wd2024: '@article{gretschko2024verhandlungsgebot,\n  author  = {Gretschko, Vitali and Ockenfels, Axel and Wambach, Achim},\n  title   = {{Optimierung des Verhandlungsgebots auf dem Telekommunikationsmarkt}},\n  journal = {Wirtschaftsdienst},\n  volume  = {104},\n  number  = {11},\n  pages   = {794--799},\n  year    = {2024},\n  doi     = {10.2478/wd-2024-0202}\n}',
    wd2023: '@article{gretschko2023gasspeicher,\n  author  = {Gretschko, Vitali and Ockenfels, Axel},\n  title   = {{Empfehlungen f{\\"u}r das Marktdesign zur Bef{\\"u}llung der Gasspeicher}},\n  journal = {Wirtschaftsdienst},\n  volume  = {103},\n  number  = {2},\n  pages   = {105--111},\n  year    = {2023},\n  doi     = {10.2478/wd-2023-0032}\n}',
    wist2019: '@article{gretschko2019regeln,\n  author  = {Gretschko, Vitali and Klein, Thilo and Wambach, Achim},\n  title   = {{Die Regeln machen den Unterschied: Marktdesign}},\n  journal = {WiSt -- Wirtschaftswissenschaftliches Studium},\n  volume  = {48},\n  number  = {4},\n  pages   = {22--28},\n  year    = {2019},\n  doi     = {10.15358/0340-1650-2019-4-22}\n}',
    wd2016: '@article{gretschko2016beschaffungskonflikte,\n  author  = {Gretschko, Vitali and Fugger, Nicolas and Gillen, Philippe},\n  title   = {{Beschaffungskonflikte: Volkswagen und seine Zulieferer}},\n  journal = {Wirtschaftsdienst},\n  volume  = {96},\n  number  = {9},\n  pages   = {626--627},\n  year    = {2016},\n  doi     = {10.1007/s10273-016-2026-9}\n}'
  };

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(msg); }, function () { fallbackCopy(text, msg); });
    } else {
      fallbackCopy(text, msg);
    }
  }
  function fallbackCopy(text, msg) {
    var ta = doc.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    doc.body.appendChild(ta);
    ta.select();
    try { doc.execCommand("copy"); toast(msg); } catch (e) { toast("Copy failed—your browser defected."); }
    doc.body.removeChild(ta);
  }

  doc.addEventListener("click", function (ev) {
    var btn = ev.target.closest(".bib-btn");
    if (!btn) return;
    var key = btn.getAttribute("data-bib");
    if (BIB[key]) copyText(BIB[key], "BibTeX copied to clipboard. Cite responsibly.");
  });

  /* ---------------- Monograph Reader Modal ---------------- */
  var MONOGRAPHS = {
    stable: {
      img: "assets/paper-stable.webp",
      venue: "Revise & Resubmit · Journal of Political Economy",
      title: "Stable Contracts under Renegotiation",
      authors: "with Achim Wambach · Draft October 2026",
      abs: "What happens when a principal writes a contract with a privately informed agent, and both know they can tear it up and renegotiate tomorrow? Instead of sensitivity-testing a fragile, specific bargaining protocol, we define the axioms that any stable set of renegotiation outcomes must satisfy. This lets us bound the exact cost of lacking commitment—and shows the principal how to get the best possible deal when her hands refuse to stay tied.",
      url: "../papers/stable-contracts-under-renegotiation.pdf",
      linkText: "Download PDF (Oct 2026) →",
      bib: "stable"
    },
    te2024: {
      img: "assets/paper-worstcase.webp",
      venue: "Theoretical Economics · 19(1), 61–93 (2024)",
      title: "Worst-Case Equilibria in First-Price Auctions",
      authors: "with Helene Mass",
      abs: "When bidders in a first-price auction do not know the joint belief distribution of their rivals, what equilibrium outcomes can emerge? We characterize worst-case equilibria under unrestricted beliefs and establish tight maxmin performance bounds—closing the strategic gap Sun Tzu forgot to mention.",
      url: "https://doi.org/10.3982/te4555",
      linkText: "Open in Theoretical Economics →",
      bib: "te2024"
    },
    ms2022: {
      img: "assets/paper-incomplete.webp",
      venue: "Management Science · 68(7), 5146–5161 (2022)",
      title: "Incomplete Contracts in Multi-period Procurement",
      authors: "with Martin Pollrich",
      abs: "How should a buyer structure multi-period procurement when contracts are necessarily incomplete and long-term commitment is shaky? We show how dynamic procurement mechanisms balance incumbency advantages, relationship-specific investments, and renegotiation incentives across time.",
      url: "https://doi.org/10.1287/mnsc.2021.4123",
      linkText: "Open in Management Science →",
      bib: "ms2022"
    },
    jpube2022: {
      img: "assets/paper-norms.webp",
      venue: "Journal of Public Economics · 212, 104701 (2022)",
      title: "Social Norms, Sanctions, and Conditional Entry in Markets with Externalities",
      authors: "with Tobias Riehm, Nicolas Fugger, Philippe Gillen, Peter Werner",
      abs: "Using an artefactual field experiment, we measure how social norms and peer sanctions deter—or conditionally trigger—entry into controversial markets that impose negative externalities on third parties.",
      url: "https://doi.org/10.1016/j.jpubeco.2022.104701",
      linkText: "Open in Journal of Public Economics →",
      bib: "jpube2022"
    }
  };

  var monoModal = doc.getElementById("mono-modal");
  function openMonograph(key) {
    var m = MONOGRAPHS[key];
    if (!m || !monoModal) return;
    doc.getElementById("mm-img").src = m.img;
    doc.getElementById("mm-img").alt = m.title + " cover";
    doc.getElementById("mm-venue").textContent = m.venue;
    doc.getElementById("mono-modal-title").textContent = m.title;
    doc.getElementById("mm-authors").textContent = m.authors;
    doc.getElementById("mm-abs").textContent = m.abs;
    var link = doc.getElementById("mm-link");
    link.href = m.url;
    link.textContent = m.linkText;
    doc.getElementById("mm-bib").setAttribute("data-bib", m.bib);
    monoModal.hidden = false;
  }

  doc.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-open-mono]");
    if (btn) openMonograph(btn.getAttribute("data-open-mono"));
  });

  /* ---------------- Chalkboard Lightbox ---------------- */
  var lbModal = doc.getElementById("lightbox-modal");
  var chalkZoom = doc.getElementById("chalk-zoom");
  function openLightbox(src, cap) {
    if (!lbModal) return;
    doc.getElementById("lb-img").src = src;
    doc.getElementById("lb-img").alt = cap;
    doc.getElementById("lb-cap").textContent = cap;
    lbModal.hidden = false;
  }
  if (chalkZoom) {
    var openChalk = function () {
      openLightbox("assets/teaching-chalk.webp", "Mechanism Design — optimal bidding b*(v), Prisoner’s Dilemma payoff matrix, and ‘Die Regeln machen den Unterschied.’");
    };
    chalkZoom.addEventListener("click", openChalk);
    chalkZoom.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openChalk(); } });
  }

  /* Close modals on backdrop click or close button */
  [monoModal, lbModal].forEach(function (m) {
    if (!m) return;
    m.addEventListener("mousedown", function (ev) {
      if (ev.target === m || ev.target.closest("[data-close-modal]")) m.hidden = true;
    });
  });

  /* ---------------- The Grand Portrait Salon (10 Dead Referees) ---------------- */
  var REFEREES = [
    {
      who: "Thomas Jefferson",
      short: "Jefferson",
      years: "1743–1826",
      bio: "1743–1826 · Third President of the United States, enthusiastic real estate buyer",
      quote: "“I doubled the size of the United States in a backroom negotiation and only informed Congress once the receipt was signed. Gretschko & Wambach prove precisely why that worked: when nobody is watching, a buyer can strike the deal of the millennium. If Congress is watching you, however, do yourself a favor and run an auction.”",
      paperLabel: "on “Procurement under Public Scrutiny” · RAND 2016 →",
      paperId: "pub-rand2016",
      img: "assets/ref-jefferson.webp"
    },
    {
      who: "Napoleon Bonaparte",
      short: "Napoleon",
      years: "1769–1821",
      bio: "1769–1821 · Emperor of the French, distressed-asset liquidator",
      quote: "“Jefferson still thinks he got a bargain? Cute. I kept his envoys chatting over wine until they paid fifty million francs for swamp land I didn’t even control. As Fugger, Gillen, Gretschko, Kokott & Riehm demonstrate in the lab, letting buyers and sellers talk systematically drives up the price—even when the buyers are seasoned professionals. Sellers: never shut up.”",
      paperLabel: "on “Auctions vs. Negotiations: The Role of Communication” →",
      paperId: "pub-avn",
      img: "assets/ref-napoleon.webp"
    },
    {
      who: "Henry VIII",
      short: "Henry VIII",
      years: "1491–1547",
      bio: "1491–1547 · King of England, serial contract terminator",
      quote: "“Six marriage contracts, and not a single one of them renegotiation-proof. Had Gretschko & Wambach been around to characterize the stable set of terminal outcomes before I walked down the aisle, England might have been spared a constitutional crisis, a break with Rome, and considerable wear and tear on the Tower green.”",
      paperLabel: "on “Stable Contracts under Renegotiation” · R&R, JPE →",
      paperId: "pub-stable",
      img: "assets/ref-henry8.webp"
    },
    {
      who: "Sun Tzu",
      short: "Sun Tzu",
      years: "c. 544–496 BC",
      bio: "c. 544–496 BC · General, strategist, early adopter of maxmin expected utility",
      quote: "“I famously advised generals to know their enemy. Regrettably, I left out what to do when you have no idea what your enemy even believes about your beliefs. Gretschko & Mass finally close the gap: optimize against the worst-case belief distribution and you cannot be ambushed. The supreme art of bidding is profiting from your own epistemic ignorance.”",
      paperLabel: "on “Worst-Case Equilibria in First-Price Auctions” · Theoretical Economics 2024 →",
      paperId: "pub-te2024",
      img: "assets/ref-suntzu.webp"
    },
    {
      who: "Leonardo da Vinci",
      short: "da Vinci",
      years: "1452–1519",
      bio: "1452–1519 · Polymath, Renaissance procrastinator, chronic over-researcher",
      quote: "“I spent twenty years dissecting frogs, sketching flying machines, and studying fluid dynamics before delivering four paintings. Gretschko & Rajko proved in the laboratory what the Duke of Milan screamed at me daily: humans systematically over-invest in acquiring costly information that has zero bearing on their final payoff. Frankly, I feel personally attacked.”",
      paperLabel: "on “Excess Information Acquisition in Auctions” · Exp. Econ. 2015 →",
      paperId: "pub-ee2015",
      img: "assets/ref-davinci.webp"
    },
    {
      who: "Antonio Salieri",
      short: "Salieri",
      years: "1750–1825",
      bio: "1750–1825 · Imperial Kapellmeister, victim of biased procurement",
      quote: "“Everyone in Vienna knew the Emperor rigged the court commissions for Mozart. Under the ‘imitation perfection’ rule of Mass, Fugger, Gretschko & Wambach, any supplier can simply copy the favorite’s bid and legally force the buyer to treat them identically. Had Joseph II adopted this mechanism in 1781, we could have skipped the whole Amadeus drama.”",
      paperLabel: "on “Imitation Perfection” · AEJ: Microeconomics 2020 →",
      paperId: "pub-aej2020",
      img: "assets/ref-salieri.webp"
    },
    {
      who: "Michelangelo",
      short: "Michelangelo",
      years: "1475–1564",
      bio: "1475–1564 · Sculptor, reluctant ceiling contractor",
      quote: "“Four years flat on my back painting wet plaster for a Pope who treated milestone payments as a theological suggestion. Gretschko & Pollrich show how to structure multi-period procurement when contracts are incomplete and commitment is shaky. Had Pope Julius II used their mechanism, I might have thrown in the floor for free.”",
      paperLabel: "on “Incomplete Contracts in Multi-period Procurement” · Management Science 2022 →",
      paperId: "pub-ms2022",
      img: "assets/ref-michelangelo.webp"
    },
    {
      who: "Heinrich Hertz",
      short: "Hertz",
      years: "1857–1894",
      bio: "1857–1894 · Physicist, accidental father of telecom consulting",
      quote: "“When I proved electromagnetic waves existed, my students asked what they were good for. ‘Nothing, I guess,’ I told them. Little did I know governments would auction them off for billions while telecom executives used coded bids to quietly carve up the market. Bichler, Gretschko & Janssen’s forensic autopsy of Germany’s 2015 spectrum auction is wireless communication at its finest.”",
      paperLabel: "on “Bargaining in Spectrum Auctions” · Telecom. Policy 2017 →",
      paperId: "pub-tp2017",
      img: "assets/ref-hertz.webp"
    },
    {
      who: "Vincent van Gogh",
      short: "van Gogh",
      years: "1853–1890",
      bio: "1853–1890 · Post-Impressionist painter, victim of severe liquidity constraints",
      quote: "“In Holland we sell tulips with a ticking clock that drops the price until someone panics and pushes the button. Gretschko & Wambach calculate the exact moment a bidder should pause the clock to figure out what the painting is actually worth. I sold one canvas in my entire life for 400 francs. Clearly, my buyers’ information acquisition costs were too high.”",
      paperLabel: "on “Information Acquisition during a Descending Auction” · Econ. Theory 2014 →",
      paperId: "pub-et2014",
      img: "assets/ref-vangogh.webp"
    },
    {
      who: "Socrates",
      short: "Socrates",
      years: "470–399 BC",
      bio: "470–399 BC · Philosopher, public good provider, outlier in the dataset",
      quote: "“Athens claimed my philosophical questioning generated negative externalities for the youth and imposed a rather permanent sanction. Riehm, Fugger, Gillen, Gretschko & Werner measure in the field how social norms and peer punishment actually deter people from entering controversial markets. The hemlock, I maintain, was a corner solution.”",
      paperLabel: "on “Social Norms, Sanctions, and Conditional Entry” · J. Public Econ. 2022 →",
      paperId: "pub-jpube2022",
      img: "assets/ref-socrates.webp"
    }
  ];

  var salonStrip = doc.getElementById("salon-strip");
  var salonImg = doc.getElementById("salon-img");
  var salonPlaque = doc.getElementById("salon-plaque");
  var salonNum = doc.getElementById("salon-num");
  var salonQuote = doc.getElementById("salon-quote");
  var salonWho = doc.getElementById("salon-who");
  var salonBio = doc.getElementById("salon-bio");
  var salonPaper = doc.getElementById("salon-paper");
  var salonPrev = doc.getElementById("salon-prev");
  var salonNext = doc.getElementById("salon-next");
  var salonAuto = doc.getElementById("salon-auto");
  var salonStage = doc.getElementById("salon-stage");

  var refIdx = 0;
  var refTimer = null;
  var autoOn = !reducedMotion;
  var thumbBtns = [];

  function showReferee(i) {
    refIdx = ((i % REFEREES.length) + REFEREES.length) % REFEREES.length;
    var r = REFEREES[refIdx];
    if (salonImg) {
      salonImg.src = r.img;
      salonImg.alt = "Oil portrait of " + r.who;
    }
    if (salonPlaque) salonPlaque.textContent = r.who + " · " + r.years;
    if (salonNum) salonNum.textContent = "PORTRAIT " + (refIdx < 9 ? "0" : "") + (refIdx + 1) + " / 10";
    if (salonQuote) salonQuote.textContent = r.quote;
    if (salonWho) salonWho.textContent = r.who;
    if (salonBio) salonBio.textContent = r.bio;
    if (salonPaper) {
      salonPaper.textContent = r.paperLabel;
      salonPaper.setAttribute("href", "#" + r.paperId);
    }
    thumbBtns.forEach(function (b, j) {
      b.classList.toggle("active", j === refIdx);
      b.setAttribute("aria-selected", j === refIdx ? "true" : "false");
    });
  }

  function stopSalonAuto() { if (refTimer) { clearInterval(refTimer); refTimer = null; } }
  function startSalonAuto() {
    if (!autoOn || reducedMotion || refTimer || doc.hidden) return;
    refTimer = setInterval(function () { showReferee(refIdx + 1); }, 10500);
  }

  if (salonStrip) {
    REFEREES.forEach(function (r, idx) {
      var btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "ref-thumb";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-label", r.who);
      btn.innerHTML = '<img src="' + r.img + '" alt="" loading="lazy" width="144" height="192" /><span>' + r.short + '</span>';
      btn.addEventListener("click", function () {
        showReferee(idx);
        stopSalonAuto();
        startSalonAuto();
      });
      salonStrip.appendChild(btn);
      thumbBtns.push(btn);
    });
    showReferee(0);
    if (salonAuto) {
      salonAuto.setAttribute("aria-pressed", autoOn ? "true" : "false");
      salonAuto.textContent = autoOn ? "Auto-tour: On" : "Auto-tour: Off";
      salonAuto.addEventListener("click", function () {
        autoOn = !autoOn;
        salonAuto.setAttribute("aria-pressed", autoOn ? "true" : "false");
        salonAuto.textContent = autoOn ? "Auto-tour: On" : "Auto-tour: Off";
        if (autoOn) startSalonAuto(); else stopSalonAuto();
      });
    }
    if (salonPrev) salonPrev.addEventListener("click", function () { showReferee(refIdx - 1); stopSalonAuto(); startSalonAuto(); });
    if (salonNext) salonNext.addEventListener("click", function () { showReferee(refIdx + 1); stopSalonAuto(); startSalonAuto(); });
    if (salonStage) {
      salonStage.addEventListener("mouseenter", stopSalonAuto);
      salonStage.addEventListener("mouseleave", startSalonAuto);
    }
    doc.addEventListener("visibilitychange", function () { if (doc.hidden) stopSalonAuto(); else startSalonAuto(); });
    startSalonAuto();
  }

  /* ---------------- Publications Filter & Search ---------------- */
  var pubs = Array.prototype.slice.call(doc.querySelectorAll("#pub-list .pub"));
  var pubGroups = Array.prototype.slice.call(doc.querySelectorAll("#pub-list .pub-group"));
  var filterBtns = Array.prototype.slice.call(doc.querySelectorAll(".filter-btn"));
  var searchInput = doc.getElementById("pub-search");
  var countEl = doc.getElementById("pub-count");
  var emptyEl = doc.getElementById("pub-empty");
  var activeFilter = "all";

  var pubIndex = pubs.map(function (el) {
    return (el.textContent || "").toLowerCase().replace(/\s+/g, " ");
  });

  function applyPubFilter() {
    var q = (searchInput && searchInput.value || "").trim().toLowerCase();
    var terms = q.split(/\s+/).filter(Boolean);
    var shown = 0;
    var shownByKind = {};
    pubs.forEach(function (el, i) {
      var kind = el.getAttribute("data-kind");
      var show = (activeFilter === "all" || kind === activeFilter) && terms.every(function (t) { return pubIndex[i].indexOf(t) !== -1; });
      el.hidden = !show;
      el.style.display = show ? "" : "none";
      if (show) { shown++; shownByKind[kind] = true; }
    });
    pubGroups.forEach(function (h) {
      var show = !!shownByKind[h.getAttribute("data-group")];
      h.hidden = !show;
      h.style.display = show ? "" : "none";
    });
    if (countEl) countEl.textContent = shown + "/" + pubs.length;
    if (emptyEl) { emptyEl.hidden = shown !== 0; }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter") || "all";
      applyPubFilter();
    });
  });
  if (searchInput) searchInput.addEventListener("input", applyPubFilter);
  applyPubFilter();

  function jumpToPaper(id) {
    var el = doc.getElementById(id);
    if (!el) return;
    filterBtns.forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-filter") === "all"); });
    activeFilter = "all";
    if (searchInput) searchInput.value = "";
    applyPubFilter();
    el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  }

  if (salonPaper) {
    salonPaper.addEventListener("click", function (ev) {
      var id = (salonPaper.getAttribute("href") || "").slice(1);
      if (id && doc.getElementById(id)) {
        ev.preventDefault();
        jumpToPaper(id);
      }
    });
  }

  /* ---------------- Command Palette (⌘K) ---------------- */
  var palModal = doc.getElementById("palette-modal");
  var palInput = doc.getElementById("palette-input");
  var palList = doc.getElementById("palette-list");
  var btnPalette = doc.getElementById("btn-palette");
  var commands = [];
  var filtered = [];
  var selIdx = 0;

  function buildCommands() {
    commands = [];

    [
      ["top", "Top: Vitali Gretschko"],
      ["pillars", "Three Pillars (Theory · Lab · Wild)"],
      ["monographs", "Selected Research"],
      ["salon", "Peer Review from Beyond the Grave"],
      ["practice", "Consulting & Policy"],
      ["about", "About & Trajectory"],
      ["research", "Complete Publication Archive (31)"],
      ["teaching", "Teaching & Advising"],
      ["media", "In the Media"],
      ["contact", "Contact"]
    ].forEach(function (s) {
      var el = doc.getElementById(s[0]);
      if (el) commands.push({ label: s[1], kind: "section", run: function () { el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" }); } });
    });

    REFEREES.forEach(function (r, idx) {
      commands.push({
        label: r.who + " — posthumous endorsement",
        kind: "portrait",
        run: function () {
          showReferee(idx);
          var sec = doc.getElementById("salon");
          if (sec) sec.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        }
      });
    });

    pubs.forEach(function (el) {
      var t = el.querySelector(".pub-title");
      if (!t) return;
      commands.push({
        label: t.textContent.trim(),
        kind: "paper",
        run: function () {
          if (el.id) jumpToPaper(el.id);
          else {
            filterBtns.forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-filter") === "all"); });
            activeFilter = "all";
            if (searchInput) searchInput.value = "";
            applyPubFilter();
            el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
            el.classList.remove("flash");
            void el.offsetWidth;
            el.classList.add("flash");
          }
        }
      });
    });

    [
      ["Toggle morning / twilight lighting", "action", function () { applyLighting(currentLighting() === "night" ? "day" : "night", true); }],
      ["Download CV (PDF)", "file", function () { location.href = "../Supporting%20Documents/CV.pdf"; }],
      ["AI for economic research resource hub", "link", function () { location.href = "../ai-econ-research/"; }],
      ["Play the Prisoner’s Dilemma", "fun", function () { window.open("https://vgretschko.github.io/prisoners-dilemma-game/", "_blank", "noopener"); }],
      ["Copy email address", "action", function () { copyText("vitali.gretschko@wiwi.uni-muenster.de", "Email copied."); }],
      ["View: Straight up (plain academic CV)", "view", function () { location.href = "../simple/"; }],
      ["View: Fancy schmancy (four design themes)", "view", function () { location.href = "../fancy/"; }],
      ["View: Old school (Chair Manager ’94)", "view", function () { location.href = "../office/"; }],
      ["View: Lobby (choose your mechanism)", "view", function () { location.href = "../?choose"; }]
    ].forEach(function (c) { commands.push({ label: c[0], kind: c[1], run: c[2] }); });
  }

  function renderPalette() {
    var q = (palInput.value || "").trim().toLowerCase();
    filtered = commands.filter(function (c) {
      if (!q) return true;
      var l = (c.label + " " + c.kind).toLowerCase();
      return q.split(/\s+/).every(function (w) { return l.indexOf(w) !== -1; });
    }).slice(0, 14);
    selIdx = Math.min(selIdx, Math.max(filtered.length - 1, 0));
    palList.innerHTML = "";
    if (!filtered.length) {
      palList.innerHTML = '<li class="palette-empty">No equilibrium found for that query.</li>';
      return;
    }
    filtered.forEach(function (c, i) {
      var li = doc.createElement("li");
      li.className = "palette-item" + (i === selIdx ? " sel" : "");
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", i === selIdx ? "true" : "false");
      li.innerHTML = '<span></span><span class="pi-kind"></span>';
      li.children[0].textContent = c.label;
      li.children[1].textContent = c.kind;
      li.addEventListener("click", function () { palModal.hidden = true; setTimeout(c.run, 15); });
      li.addEventListener("mousemove", function () { if (selIdx !== i) { selIdx = i; renderPalette(); } });
      palList.appendChild(li);
    });
  }

  function openPalette() {
    if (!palModal) return;
    if (!commands.length) buildCommands();
    palModal.hidden = false;
    palInput.value = "";
    selIdx = 0;
    renderPalette();
    palInput.focus();
  }

  if (btnPalette) btnPalette.addEventListener("click", openPalette);
  if (palModal) {
    palModal.addEventListener("mousedown", function (ev) { if (ev.target === palModal) palModal.hidden = true; });
    palInput.addEventListener("input", function () { selIdx = 0; renderPalette(); });
    palInput.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { ev.preventDefault(); selIdx = Math.min(selIdx + 1, filtered.length - 1); renderPalette(); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); selIdx = Math.max(selIdx - 1, 0); renderPalette(); }
      else if (ev.key === "Enter" && filtered[selIdx]) { ev.preventDefault(); palModal.hidden = true; setTimeout(filtered[selIdx].run, 15); }
    });
  }

  doc.addEventListener("keydown", function (ev) {
    if ((ev.metaKey || ev.ctrlKey) && (ev.key === "k" || ev.key === "K")) {
      ev.preventDefault();
      if (palModal.hidden) openPalette(); else palModal.hidden = true;
    } else if (ev.key === "Escape") {
      if (palModal) palModal.hidden = true;
      if (monoModal) monoModal.hidden = true;
      if (lbModal) lbModal.hidden = true;
      closeViewsMenu();
    }
  });

  var yearEl = doc.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
