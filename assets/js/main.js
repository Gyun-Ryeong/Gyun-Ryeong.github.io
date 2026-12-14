// 모바일 메뉴 · 현재 위치 · XP 바/HUD · 노드 배경 · 터미널 타이핑 · 카드 기울기 · 스크롤 등장 · 숫자 카운트
// 외부 라이브러리 없음. "동작 줄이기" 설정이면 움직임은 모두 끄고 최종 상태를 바로 보여 준다.
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasIO = "IntersectionObserver" in window;
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // 1) 모바일 메뉴 토글
  var toggle = document.querySelector(".nav-toggle");
  var list = document.getElementById("nav-list");
  if (toggle && list) {
    var closeMenu = function () {
      list.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", function () {
      var open = list.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    list.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && list.classList.contains("is-open")) { closeMenu(); toggle.focus(); }
    });
  }

  // 2) 헤더 경계선 + XP 바(스크롤 진행률)
  var header = document.querySelector(".site-header");
  var xpFill = document.querySelector(".xp-bar i");
  var xpPct = document.querySelector(".hud-pct");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
    if (xpFill) xpFill.style.setProperty("--p", p.toFixed(4));
    if (xpPct) xpPct.textContent = Math.round(p * 100) + "%";
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // 3) 현재 섹션 표시: 상단 내비 + HUD(스테이지 맵)
  var navLinks = $$('.nav-list a[href^="#"], .hud a[href^="#"]');
  var hudLinks = $$('.hud a[href^="#"]');
  var sections = [];
  navLinks.forEach(function (a) {
    var el = document.getElementById(a.getAttribute("href").slice(1));
    if (el && sections.indexOf(el) < 0) sections.push(el);
  });
  function setCurrent(id) {
    navLinks.forEach(function (a) {
      if (a.getAttribute("href").slice(1) === id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    var passed = true;
    hudLinks.forEach(function (a) {
      if (a.getAttribute("href").slice(1) === id) passed = false;
      a.classList.toggle("is-done", passed);
    });
  }
  if (hasIO && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) setCurrent(entry.target.id); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  // 4) 숫자 카운트 (HTML에는 최종 값이 이미 들어 있음)
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (!target || reduceMotion || el.dataset.done) return;
    el.dataset.done = "1";
    var start = null, dur = 1200;
    function step(t) {
      if (start === null) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString("ko-KR");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // 5) 스크롤 등장
  var reveals = $$(".reveal");
  function show(el) {
    el.classList.add("is-in");
    $$("[data-count]", el).forEach(countUp);
  }
  if (hasIO && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        show(entry.target);
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // 6) 노드 네트워크 배경 (canvas) — 화면 밖이거나 탭이 숨겨지면 멈춤
  $$(".hero-net").forEach(function (canvas) {
    var host = canvas.parentElement;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var w = 0, h = 0, nodes = [], raf = 0, visible = true;
    var mouse = { x: -1e4, y: -1e4 };
    var LINK = 130, REACH = 180;

    function resize() {
      var r = host.getBoundingClientRect();
      w = r.width; h = r.height;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(20, Math.min(90, Math.round((w * h) / 15000)));
      nodes = [];
      for (var i = 0; i < n; i++) {
        nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 });
      }
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var i, j, a, b, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (!reduceMotion) {
          a.x += a.vx; a.y += a.vy;
          if (a.x < 0 || a.x > w) a.vx *= -1;
          if (a.y < 0 || a.y > h) a.vy *= -1;
          dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < REACH && d > 1) { a.x += dx * 0.006; a.y += dy * 0.006; }
        }
      }
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x; dy = a.y - b.y; d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            ctx.strokeStyle = "rgba(37, 99, 235," + ((1 - Math.sqrt(d) / LINK) * 0.25).toFixed(3) + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
        var near = d < REACH;
        if (near) {
          ctx.strokeStyle = "rgba(37, 99, 235," + ((1 - d / REACH) * 0.55).toFixed(3) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          ctx.lineWidth = 1;
        }
        ctx.fillStyle = near ? "rgba(29, 78, 216, .9)" : "rgba(37, 99, 235, .45)";
        ctx.beginPath(); ctx.arc(a.x, a.y, near ? 2.6 : 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }

    function loop() { draw(); raf = requestAnimationFrame(loop); }
    function start() { if (!raf && visible && !document.hidden && !reduceMotion) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    if (!reduceMotion) {
      host.addEventListener("pointermove", function (e) {
        var r = host.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      });
      host.addEventListener("pointerleave", function () { mouse.x = mouse.y = -1e4; });
      document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
      if (hasIO) {
        new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
          if (visible) start(); else stop();
        }).observe(host);
      }
    }
    var resizeTimer;
    window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });
    resize();
    start();
  });

  // 7) 터미널 타이핑 (내용은 HTML에 그대로 있고, 줄 높이를 미리 잡아 화면이 밀리지 않음)
  $$(".terminal").forEach(function (term) {
    if (reduceMotion) return;
    var lines = $$(".t-line", term);
    lines.forEach(function (l) { l.classList.add("is-pending"); });
    var i = 0;
    function next() {
      if (i >= lines.length) return;
      var l = lines[i++];
      l.classList.remove("is-pending");
      if (l.classList.contains("t-cmd") && !l.classList.contains("t-idle")) {
        var text = l.textContent;
        l.textContent = "";
        l.classList.add("is-typing");
        var k = 0;
        (function type() {
          l.textContent = text.slice(0, ++k);
          if (k < text.length) setTimeout(type, 30 + Math.random() * 50);
          else setTimeout(function () { l.classList.remove("is-typing"); next(); }, 280);
        })();
      } else {
        setTimeout(next, 160);
      }
    }
    setTimeout(next, 700);
  });

  // 8) 스테이지 카드 기울기 + 빛 반사 (마우스 환경에서만)
  if (finePointer && !reduceMotion) {
    $$(".stage-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.classList.add("is-tilting");
        card.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * 8).toFixed(2) + "deg");
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  // 8-1) 시연 영상 모달 (버튼을 누를 때만 영상을 불러옴)
  var modal = document.getElementById("video-modal");
  if (modal && typeof modal.showModal === "function") {
    var video = modal.querySelector("video");
    var title = modal.querySelector(".video-modal-title");
    var opener = null;
    $$("[data-video]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        opener = btn;
        title.textContent = btn.getAttribute("data-title") || "시연 영상";
        video.src = btn.getAttribute("data-video");
        modal.showModal();
        var p = video.play(); if (p && p.catch) p.catch(function () {});
      });
    });
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.closest("[data-close]")) modal.close();
    });
    modal.addEventListener("close", function () {
      video.pause(); video.removeAttribute("src"); video.load();
      if (opener) opener.focus();
    });
  } else {
    // dialog 미지원 브라우저: 영상 파일을 새 창으로 연다
    $$("[data-video]").forEach(function (btn) {
      btn.addEventListener("click", function () { window.open(btn.getAttribute("data-video"), "_blank", "noopener"); });
    });
  }

  // 8-2) 설계 문서 모달 (ERD · 유스케이스 · 아키텍처): 맞춤 ↔ 확대
  var dModal = document.getElementById("diagram-modal");
  if (dModal && typeof dModal.showModal === "function") {
    var dImg = dModal.querySelector(".diagram-stage img");
    var dStage = dModal.querySelector(".diagram-stage");
    var dTitle = dModal.querySelector(".video-modal-title");
    var dZoom = dModal.querySelector("[data-zoom]");
    var dOrig = dModal.querySelector("[data-original-link]");
    var dOpener = null;
    var setZoom = function (on) {
      dStage.classList.toggle("is-zoomed", on);
      dZoom.setAttribute("aria-pressed", on ? "true" : "false");
      dZoom.textContent = on ? "맞춤" : "확대";
      if (!on) { dStage.scrollTop = 0; dStage.scrollLeft = 0; }
    };
    $$("[data-diagram]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        dOpener = btn;
        var t = btn.getAttribute("data-title") || "설계 문서";
        dTitle.textContent = t;
        dImg.alt = t;
        dImg.src = btn.getAttribute("data-diagram");
        dOrig.href = btn.getAttribute("data-original") || btn.getAttribute("data-diagram");
        setZoom(false);
        dModal.showModal();
      });
    });
    dZoom.addEventListener("click", function () { setZoom(!dStage.classList.contains("is-zoomed")); });
    dImg.addEventListener("click", function (e) {
      var zoomIn = !dStage.classList.contains("is-zoomed");
      // 누른 지점이 화면 가운데 오도록 확대
      var r = dImg.getBoundingClientRect();
      var fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      setZoom(zoomIn);
      if (zoomIn) {
        dStage.scrollLeft = fx * dImg.offsetWidth - dStage.clientWidth / 2;
        dStage.scrollTop = fy * dImg.offsetHeight - dStage.clientHeight / 2;
      }
    });
    dModal.addEventListener("click", function (e) {
      if (e.target === dModal || e.target.closest("[data-close]")) dModal.close();
    });
    dModal.addEventListener("close", function () {
      setZoom(false);
      if (dOpener) dOpener.focus();
    });
  } else {
    $$("[data-diagram]").forEach(function (btn) {
      btn.addEventListener("click", function () { window.open(btn.getAttribute("data-diagram"), "_blank", "noopener"); });
    });
  }

  // 9) 푸터 연도
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
