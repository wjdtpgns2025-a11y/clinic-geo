/* 클리닉GEO 랜딩 인터랙션 — 외부 라이브러리 없음 */
(function () {
  "use strict";

  var header = document.getElementById("site-header");
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------------------------------------------------------------- Mobile nav */
  var navToggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("primary-nav");
  function setNav(open) {
    if (!nav || !navToggle) return;
    nav.classList.toggle("open", open);
    if (header) header.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("open"));
    });
    nav.addEventListener("click", function (event) {
      if (event.target && event.target.closest && event.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setNav(false);
        navToggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1040 && nav.classList.contains("open")) setNav(false);
    });
  }

  /* ---------------------------------------------------------------- Scroll progress */
  var progressBar = document.getElementById("scroll-progress-bar");
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (progressBar) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    updateStickyCta();
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", onScroll);

  /* ---------------------------------------------------------------- Scrollspy */
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll("#primary-nav a[href^='#']"));
  var spySections = spyLinks
    .map(function (a) {
      return document.getElementById(a.getAttribute("href").slice(1));
    })
    .filter(Boolean);
  function setActiveNav(id) {
    spyLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + id);
    });
  }
  if ("IntersectionObserver" in window && spySections.length) {
    var spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    spySections.forEach(function (sec) {
      spyObserver.observe(sec);
    });
  }

  /* ---------------------------------------------------------------- Sticky CTA */
  var stickyCta = document.getElementById("sticky-cta");
  var heroEl = document.querySelector(".hero");
  var contactEl = document.getElementById("contact");
  var ctaBandEl = document.getElementById("cta-band");
  var contactInView = false;
  var ctaBandInView = false;
  function updateStickyCta() {
    if (!stickyCta) return;
    var pastHero = heroEl ? window.scrollY > Math.max(320, heroEl.offsetHeight - 80) : window.scrollY > 600;
    var show = pastHero && !contactInView && !ctaBandInView;
    stickyCta.classList.toggle("is-visible", show);
    stickyCta.setAttribute("aria-hidden", show ? "false" : "true");
  }
  if ("IntersectionObserver" in window && stickyCta) {
    var watchZones = [contactEl, ctaBandEl].filter(Boolean);
    var zoneObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.target === contactEl) contactInView = entry.isIntersecting;
          if (entry.target === ctaBandEl) ctaBandInView = entry.isIntersecting;
        });
        updateStickyCta();
      },
      { threshold: 0.06 }
    );
    watchZones.forEach(function (el) {
      zoneObserver.observe(el);
    });
  }
  // Keep the sticky bar out of the tab order while hidden
  if (stickyCta) {
    stickyCta.addEventListener("transitionend", function () {
      if (!stickyCta.classList.contains("is-visible")) {
        stickyCta.setAttribute("inert", "");
      } else {
        stickyCta.removeAttribute("inert");
      }
    });
    stickyCta.setAttribute("inert", "");
    // Remove inert immediately when shown (transitionend fires after transform)
    var stickyObserver = new MutationObserver(function () {
      if (stickyCta.classList.contains("is-visible")) stickyCta.removeAttribute("inert");
      else stickyCta.setAttribute("inert", "");
    });
    stickyObserver.observe(stickyCta, { attributes: true, attributeFilter: ["class"] });
  }
  updateStickyCta();

  /* ---------------------------------------------------------------- Specialty tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".spec-tab"));
  var panels = Array.prototype.slice.call(document.querySelectorAll(".spec-panel"));
  var specPill = document.querySelector(".spec-pill");
  function positionSpecPill() {
    if (!specPill) return;
    var active = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0];
    if (!active) return;
    specPill.style.width = active.offsetWidth + "px";
    specPill.style.transform = "translateX(" + active.offsetLeft + "px)";
  }
  function selectTab(tab, focus) {
    var key = tab.getAttribute("data-key");
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      if (p.getAttribute("data-panel") === key) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
    positionSpecPill();
    if (focus) tab.focus();
  }
  // 첫 위치는 애니메이션 없이 잡고, 그 뒤 탭 전환부터 180ms 알약 슬라이드를 적용한다
  if (specPill) {
    positionSpecPill();
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { specPill.classList.add("is-animating"); });
    });
    window.addEventListener("resize", positionSpecPill);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(positionSpecPill);
  }
  tabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () {
      selectTab(tab, false);
    });
    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") next = tabs[(idx + 1) % tabs.length];
      else if (event.key === "ArrowLeft") next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (event.key === "Home") next = tabs[0];
      else if (event.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        selectTab(next, true);
      }
    });
  });

  /* ---------------------------------------------------------------- Checklist tile map */
  var ckTiles = Array.prototype.slice.call(document.querySelectorAll(".ck-tile"));
  var ckProgress = document.getElementById("ck-map-progress");
  function setCkCurrent(no) {
    var key = String(no);
    ckTiles.forEach(function (t) {
      var on = t.getAttribute("data-ck") === key;
      t.classList.toggle("is-current", on);
      if (on) t.setAttribute("aria-current", "true");
      else t.removeAttribute("aria-current");
    });
    var rows = document.querySelectorAll(".ck-rows > li");
    Array.prototype.forEach.call(rows, function (li) {
      li.classList.toggle("is-current", li.id === "ck-item-" + key);
    });
    if (ckProgress) ckProgress.textContent = ("0" + no).slice(-2) + " / 15";
  }
  ckTiles.forEach(function (tile) {
    tile.addEventListener("click", function () {
      var no = Number(tile.getAttribute("data-ck"));
      var row = document.getElementById("ck-item-" + no);
      if (!row) return;
      var group = row.closest(".ck-group");
      if (group) {
        Array.prototype.forEach.call(document.querySelectorAll(".ck-group"), function (g) {
          if (g !== group) g.removeAttribute("open");
        });
        group.setAttribute("open", "");
      }
      setCkCurrent(no);
      window.requestAnimationFrame(function () {
        row.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      });
    });
  });

  /* ---------------------------------------------------------------- 4 AI platform cards */
  var ai4Cards = Array.prototype.slice.call(document.querySelectorAll(".ai4-card"));
  function setAi4Active(card) {
    ai4Cards.forEach(function (c) {
      c.classList.toggle("is-active", c === card);
    });
  }
  ai4Cards.forEach(function (card) {
    card.addEventListener("click", function () {
      setAi4Active(card);
    });
    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setAi4Active(card);
      }
    });
  });

  // "이 진료과로 무료 진단 신청" — prefill the form's specialty selector
  Array.prototype.slice.call(document.querySelectorAll(".spec-apply")).forEach(function (link) {
    link.addEventListener("click", function () {
      var spec = link.getAttribute("data-spec");
      var select = document.getElementById("specialty");
      if (select && spec) {
        select.value = spec;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        var wrap = select.closest(".field");
        if (wrap) wrap.classList.remove("invalid");
      }
    });
  });

  /* ---------------------------------------------------------------- FAQ accordion */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
  function setFaqHeight(item, open) {
    var panel = item.querySelector(".faq-a");
    if (!panel) return;
    if (open) {
      panel.style.maxHeight = panel.scrollHeight + "px";
    } else {
      panel.style.maxHeight = "0px";
    }
  }
  faqItems.forEach(function (item) {
    var button = item.querySelector(".faq-q");
    if (!button) return;
    setFaqHeight(item, item.classList.contains("open"));
    button.addEventListener("click", function () {
      var willOpen = !item.classList.contains("open");
      faqItems.forEach(function (other) {
        other.classList.remove("open");
        var b = other.querySelector(".faq-q");
        if (b) b.setAttribute("aria-expanded", "false");
        setFaqHeight(other, false);
      });
      if (willOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
        setFaqHeight(item, true);
      }
    });
  });
  window.addEventListener("resize", function () {
    faqItems.forEach(function (item) {
      if (item.classList.contains("open")) setFaqHeight(item, true);
    });
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      faqItems.forEach(function (item) {
        if (item.classList.contains("open")) setFaqHeight(item, true);
      });
    });
  }

  /* ---------------------------------------------------------------- Diagnosis form (2-step) */
  var form = document.getElementById("diagnosis-form");
  if (!form) return;

  var formCard = form;
  var step1 = document.getElementById("form-step-1");
  var step2 = document.getElementById("form-step-2");
  var nextBtn = document.getElementById("step1-next");
  var prevBtn = document.getElementById("step2-prev");
  var resultBox = document.getElementById("form-result");
  var resultText = document.getElementById("result-text");
  var mailtoLink = document.getElementById("mailto-link");
  var copyBtn = document.getElementById("copy-result");
  var copyFeedback = document.getElementById("copy-feedback");
  var urlInput = document.getElementById("clinic-url");
  var urlHint = document.getElementById("url-hint");
  var stepItems = Array.prototype.slice.call(form.querySelectorAll(".st-item"));
  var contactEmail = "wjdtpgns2025@gmail.com";

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^[0-9+\-\s().]{8,20}$/;
  function urlValid(v) {
    var s = v.trim();
    if (!s || /\s/.test(s)) return false;
    if (!/^https?:\/\//i.test(s)) s = "https://" + s;
    return /^https?:\/\/([\w-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/[\w\-./?%&=#~+]*)?$/i.test(s);
  }
  function normalizeUrl(raw) {
    var s = raw.trim();
    if (!/^https?:\/\//i.test(s)) s = "https://" + s;
    return s;
  }

  var step1Defs = [
    { id: "clinic-name", test: function (v) { return v.trim().length >= 1; } },
    { id: "specialty", test: function (v) { return v.trim().length >= 1; } },
    { id: "clinic-url", test: urlValid }
  ];
  var step2Defs = [
    { id: "contact-name", test: function (v) { return v.trim().length >= 1; } },
    { id: "contact-email", test: function (v) { return EMAIL_RE.test(v.trim()); } },
    { id: "contact-phone", test: function (v) { return v.trim() === "" || PHONE_RE.test(v.trim()); } }
  ];
  var allDefs = step1Defs.concat(step2Defs);

  function fieldWrap(el) {
    return el.closest(".field");
  }
  function validateField(def) {
    var el = document.getElementById(def.id);
    if (!el) return true;
    var wrap = fieldWrap(el);
    var ok = def.test(el.value);
    if (wrap) wrap.classList.toggle("invalid", !ok);
    el.setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }
  function validateConsent() {
    var consent = document.getElementById("consent");
    var wrap = document.getElementById("consent-wrap");
    var ok = !!(consent && consent.checked);
    if (wrap) wrap.classList.toggle("invalid", !ok);
    if (consent) consent.setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }

  function updateStepIndicators(current, resultShown) {
    stepItems.forEach(function (item) {
      var n = Number(item.getAttribute("data-step-ind"));
      item.classList.toggle("is-active", n === current);
      item.classList.toggle("is-done", (n === 1 && current > 1) || (n === 2 && current === 3));
    });
  }

  function goStep(n, scroll) {
    var toTwo = n === 2;
    step1.hidden = toTwo;
    step2.hidden = !toTwo;
    updateStepIndicators(n, resultBox.classList.contains("show"));
    if (scroll && formCard.scrollIntoView) {
      var top = formCard.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
    }
  }

  function updateUrlHint() {
    if (!urlInput || !urlHint) return;
    var raw = urlInput.value.trim();
    urlHint.classList.remove("is-ok", "is-err");
    if (raw === "") {
      urlHint.textContent = "주소만 적어도 됩니다 — https:// 를 붙여 진단합니다.";
      return;
    }
    if (urlValid(raw)) {
      urlHint.textContent = "✓ " + normalizeUrl(raw) + " — 이 주소로 진단합니다.";
      urlHint.classList.add("is-ok");
    } else {
      urlHint.textContent = "주소 형식을 확인해 주세요. (예: www.clinic.kr 또는 https://clinic.kr)";
      urlHint.classList.add("is-err");
    }
  }

  // live validation after first interaction
  allDefs.forEach(function (def) {
    var el = document.getElementById(def.id);
    if (!el) return;
    var evt = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(evt, function () {
      if (def.id === "clinic-url") updateUrlHint();
      var wrap = fieldWrap(el);
      if (wrap && wrap.classList.contains("invalid")) validateField(def);
    });
    el.addEventListener("blur", function () {
      if (el.value.trim() !== "") validateField(def);
      if (def.id === "clinic-url") updateUrlHint();
    });
  });
  var consentEl = document.getElementById("consent");
  if (consentEl) {
    consentEl.addEventListener("change", function () {
      if (consentEl.checked) validateConsent();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      var firstInvalid = null;
      step1Defs.forEach(function (def) {
        var ok = validateField(def);
        if (!ok && !firstInvalid) firstInvalid = document.getElementById(def.id);
      });
      if (firstInvalid) {
        firstInvalid.focus();
        if (firstInvalid.scrollIntoView) firstInvalid.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        return;
      }
      goStep(2, true);
      var nameEl = document.getElementById("contact-name");
      if (nameEl) nameEl.focus({ preventScroll: true });
    });
  }
  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      goStep(1, true);
    });
  }

  // 요금표 플랜 버튼 → 관심 서비스 자동 선택 (#interest)
  Array.prototype.slice.call(document.querySelectorAll("[data-plan]")).forEach(function (link) {
    link.addEventListener("click", function () {
      var plan = link.getAttribute("data-plan");
      var interest = document.getElementById("interest");
      if (interest && plan) {
        interest.value = plan;
        interest.dispatchEvent(new Event("change", { bubbles: true }));
        var wrap = interest.closest(".field");
        if (wrap) wrap.classList.remove("invalid");
      }
      // 이전에 만든 요약은 플랜이 바뀌었으니 접고, 2단계에 있었다면 1단계로 돌아가 선택값을 보여 준다 (입력값 유지)
      if (resultBox && resultBox.classList.contains("show")) resultBox.classList.remove("show");
      if (step2 && !step2.hidden) goStep(1, false);
    });
  });

  function buildSummary() {
    var now = new Date();
    var stamp =
      now.getFullYear() + "-" +
      String(now.getMonth() + 1).padStart(2, "0") + "-" +
      String(now.getDate()).padStart(2, "0") + " " +
      String(now.getHours()).padStart(2, "0") + ":" +
      String(now.getMinutes()).padStart(2, "0");
    var message = document.getElementById("message").value.trim();
    var lines = [
      "[클리닉GEO 무료 진단 요청]",
      "요청 일시: " + stamp,
      "",
      "· 병원명: " + document.getElementById("clinic-name").value.trim(),
      "· 진료과: " + document.getElementById("specialty").value,
      "· 담당자명: " + document.getElementById("contact-name").value.trim(),
      "· 이메일: " + document.getElementById("contact-email").value.trim(),
      "· 연락처: " + (document.getElementById("contact-phone").value.trim() || "(미입력)"),
      "· 홈페이지 URL: " + normalizeUrl(document.getElementById("clinic-url").value),
      "· 관심 서비스: " + document.getElementById("interest").value,
      "· 지점 수: " + document.getElementById("branches").value,
      "· 하고 싶은 말: " + (message || "(없음)"),
      "",
      "개인정보 수집·이용 동의: 예 (무료 진단 리포트 작성·회신 목적, 3개월 보관)",
      "",
      "※ 이 요약은 랜딩 페이지에서 생성된 전송 전 초안이며, 서버로 자동 전송되지 않았습니다."
    ];
    return lines.join("\n");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var firstInvalid = null;
    var invalidInStep1 = false;
    allDefs.forEach(function (def) {
      var ok = validateField(def);
      if (!ok && !firstInvalid) {
        firstInvalid = document.getElementById(def.id);
        invalidInStep1 = step1Defs.indexOf(def) !== -1;
      }
    });
    var consentOk = validateConsent();
    if (!consentOk && !firstInvalid) firstInvalid = document.getElementById("consent");

    if (firstInvalid) {
      resultBox.classList.remove("show");
      if (invalidInStep1) goStep(1, false);
      firstInvalid.focus();
      if (firstInvalid.scrollIntoView) {
        firstInvalid.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
      return;
    }

    var summary = buildSummary();
    resultText.textContent = summary;

    var mailSubject = "[클리닉GEO 무료 진단 요청] " + document.getElementById("clinic-name").value.trim();
    mailtoLink.href =
      "mailto:" + contactEmail +
      "?subject=" + encodeURIComponent(mailSubject) +
      "&body=" + encodeURIComponent(summary);

    resultBox.classList.add("show");
    copyFeedback.textContent = "수신 이메일: " + contactEmail;
    updateStepIndicators(3, true);
    if (resultBox.scrollIntoView) {
      resultBox.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    }
  });

  // clear invalid state on reset
  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      form.querySelectorAll(".field.invalid").forEach(function (el) {
        el.classList.remove("invalid");
      });
      var cw = document.getElementById("consent-wrap");
      if (cw) cw.classList.remove("invalid");
      resultBox.classList.remove("show");
      form.querySelectorAll("[aria-invalid]").forEach(function (el) {
        el.setAttribute("aria-invalid", "false");
      });
      goStep(1, false);
      updateUrlHint();
    }, 0);
  });

  /* ---------------------------------------------------------------- Copy summary */
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = resultText.textContent || "";
      var done = function () {
        copyFeedback.textContent = "요약이 클립보드에 복사되었습니다. 이메일 본문에 붙여넣어 " + contactEmail + "로 보내주세요.";
        var original = copyBtn.textContent;
        copyBtn.textContent = "복사 완료 ✓";
        copyBtn.classList.add("is-copied");
        window.setTimeout(function () {
          copyBtn.textContent = original;
          copyBtn.classList.remove("is-copied");
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          if (legacyCopy(text)) done();
          else copyFeedback.textContent = "복사가 차단되었습니다. 회색 상자의 내용을 직접 선택해 복사해 주세요.";
        });
      } else if (legacyCopy(text)) {
        done();
      } else {
        copyFeedback.textContent = "복사가 차단되었습니다. 회색 상자의 내용을 직접 선택해 복사해 주세요.";
      }
    });
  }

  updateUrlHint();
})();
