/* =========================================================
   깡다구소주방 — demo site interactions
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  /* ---------- demo badge ---------- */
  const badge = $("#demoBadge");
  if (badge) {
    try {
      if (sessionStorage.getItem("kkangdagu-badge-closed") === "1") badge.classList.add("is-hidden");
    } catch (e) { /* ignore */ }
    $("#demoBadgeClose")?.addEventListener("click", () => {
      badge.classList.add("is-hidden");
      try { sessionStorage.setItem("kkangdagu-badge-closed", "1"); } catch (e) { /* ignore */ }
    });
  }

  /* ---------- header ---------- */
  const header = $("#siteHeader");
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- mobile nav ---------- */
  const navToggle = $("#navToggle");
  const mobileNav = $("#mobileNav");
  const closeNav = () => {
    if (!mobileNav || mobileNav.hidden) return;
    mobileNav.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "메뉴 열기");
  };
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    $$("a, [data-close-nav]", mobileNav).forEach((el) => el.addEventListener("click", closeNav));
    window.addEventListener("resize", () => { if (window.innerWidth > 960) closeNav(); });
  }

  /* ---------- toast ---------- */
  const toastEl = $("#toast");
  let toastTimer = null;
  function toast(message, ms) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
      toastTimer = setTimeout(() => { toastEl.hidden = true; }, 300);
    }, ms || 2600);
  }

  /* ---------- reveal ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- menu tabs ---------- */
  const tabsWrap = $(".tabs");
  const tabs = $$(".tab");
  const ink = $(".tab__ink");
  const groups = $$(".menu-group");
  const grid = $("#menuGrid");

  function moveInk(tab) {
    if (!ink || !tabsWrap || !tab) return;
    const wrapRect = tabsWrap.getBoundingClientRect();
    const rect = tab.getBoundingClientRect();
    ink.style.width = rect.width + "px";
    ink.style.transform = `translateX(${rect.left - wrapRect.left - 5}px)`;
  }

  function setFilter(cat) {
    if (!grid) return;
    let visible = 0;
    groups.forEach((g) => {
      const show = cat === "all" || g.dataset.cat === cat;
      g.hidden = !show;
      if (show) visible += 1;
    });
    grid.classList.toggle("is-single", visible === 1);
    const active = tabs.find((t) => t.dataset.filter === cat);
    tabs.forEach((t) => {
      const on = t === active;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
    });
    moveInk(active);
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setFilter(tab.dataset.filter));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const i = tabs.indexOf(tab);
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      next.focus();
      setFilter(next.dataset.filter);
    });
  });
  window.addEventListener("load", () => moveInk($(".tab.is-active")));
  window.addEventListener("resize", () => moveInk($(".tab.is-active")));

  /* ---------- coupon copy ---------- */
  const couponGift = $("#couponGift");
  const couponGiftModal = $("#couponGiftModal");
  $$("[data-coupon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-coupon]").forEach((b) => b.classList.toggle("is-active", b === btn));
      const text = btn.dataset.coupon;
      if (couponGift) couponGift.textContent = text;
      if (couponGiftModal) couponGiftModal.textContent = text;
      toast("쿠폰 문구가 바뀌었습니다 · 저장하면 그대로 반영됩니다", 2200);
    });
  });

  /* ---------- modal engine ---------- */
  let lastFocus = null;
  function openModal(id) {
    const modal = document.getElementById(id + "Modal");
    if (!modal) return;
    lastFocus = document.activeElement;
    closeNav();
    modal.hidden = false;
    document.body.classList.add("is-locked");
    const panel = modal.querySelector(".modal__panel");
    if (panel) panel.scrollTop = 0;
    const focusTarget = modal.querySelector("[data-autofocus]") || modal.querySelector(".modal__close");
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 40);
  }
  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (!$$(".modal:not([hidden])").length) document.body.classList.remove("is-locked");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
  }

  $$("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.open));
  });
  $$(".modal").forEach((modal) => {
    $$("[data-close]", modal).forEach((el) => el.addEventListener("click", () => closeModal(modal)));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const open = $$(".modal:not([hidden])").pop();
    if (open) closeModal(open);
    closeNav();
  });
  const couponCard = $("#couponCard");
  if (couponCard) {
    couponCard.addEventListener("click", () => openModal("coupon"));
    couponCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal("coupon"); }
    });
  }

  /* ---------- phone copy ---------- */
  const PHONE = "070-7576-1001";
  $$("[data-copy-phone]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(PHONE);
        toast("번호를 복사했습니다 · " + PHONE);
      } catch (err) {
        const tmp = document.createElement("textarea");
        tmp.value = PHONE;
        tmp.setAttribute("readonly", "");
        tmp.style.position = "fixed";
        tmp.style.opacity = "0";
        document.body.appendChild(tmp);
        tmp.select();
        try { document.execCommand("copy"); toast("번호를 복사했습니다 · " + PHONE); }
        catch (e2) { toast("번호는 " + PHONE + " 입니다"); }
        document.body.removeChild(tmp);
      }
    });
  });

  /* ---------- open / closed (KST) ---------- */
  /* 월–토 17:00 ~ 다음 날 01:00, 라스트오더 00:00, 일요일 정기휴무.
     자정 이후 01:00까지는 전날 장사의 연장으로 본다. */
  function kstNow() {
    const now = new Date();
    return new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 9 * 3600000);
  }

  function statusOf() {
    const d = kstNow();
    const day = d.getDay(); // 0=일
    const h = d.getHours() + d.getMinutes() / 60;
    const open = (day >= 1 && day <= 6 && h >= 17) || (h < 1 && day !== 1);
    if (open) {
      return { open: true, short: "영업 중", long: "지금 영업 중 · 새벽 1시까지", state: "open" };
    }
    if (day === 0 && h >= 1) {
      return { open: false, short: "일요일 휴무", long: "일요일 휴무 · 내일 17:00 오픈", state: "off" };
    }
    return { open: false, short: "영업 전", long: "오늘 17:00 오픈", state: "soon" };
  }

  function paintStatus() {
    const s = statusOf();
    const pill = $("[data-status-pill]");
    const dotLg = $("[data-status-dot-lg]");
    const text = $("[data-status-text]");
    const long = $("[data-status-long]");

    if (pill) {
      pill.hidden = false;
      pill.classList.toggle("is-open", s.state === "open");
      pill.classList.toggle("is-off", s.state === "off");
    }
    if (text) text.textContent = s.short;
    if (dotLg) {
      dotLg.classList.toggle("is-live", s.state === "open");
      dotLg.classList.toggle("is-off", s.state === "off");
    }
    if (long) long.textContent = s.long;
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- smooth anchors ---------- */
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href").slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const headerH = header ? header.getBoundingClientRect().height : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH + 1;
    window.scrollTo({ top, behavior: "smooth" });
    history.replaceState(null, "", "#" + id);
  });
})();
