/* =====================================================================
   Thakre Aadiwasi Aashram Shala — Vanilla JS Controller
   - Loads single central data/content.json
   - Marathi-first (mr) default with persistent mr | en toggle
   - Interactive printable checklist & notice board filters
   - Zero external dependencies
   ===================================================================== */

(function () {
  "use strict";

  const STORAGE_LANG_KEY = "taas_lang";
  const STORAGE_CHECKLIST_KEY = "taas_checklist_v1";

  let siteData = null;
  let currentLang = getSavedLang();
  let activeNoticeFilter = "all";
  let mapLoaded = false;

  function getSavedLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      return saved === "en" || saved === "mr" ? saved : "mr";
    } catch {
      return "mr";
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  function getChecklistState() {
    try {
      const raw = localStorage.getItem(STORAGE_CHECKLIST_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveChecklistState(state) {
    try {
      localStorage.setItem(STORAGE_CHECKLIST_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }

  function t(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj[currentLang] || obj.mr || obj.en || "";
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function setAttr(id, attr, value) {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, value);
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function formatDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const monthsMr = [
      "जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून",
      "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"
    ];
    const monthsEn = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const y = parts[0];
    if (m < 0 || m > 11 || Number.isNaN(d)) return isoDate;
    return currentLang === "mr"
      ? `${d} ${monthsMr[m]} ${y}`
      : `${d} ${monthsEn[m]} ${y}`;
  }

  function renderMetaAndHeader() {
    const { meta, nav, contact } = siteData;
    document.documentElement.lang = currentLang;
    document.title = t(meta.siteTitle);

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute("content", t(meta.siteDescription));

    setText("skip-link", t(nav.skipToContent));
    setText("header-school-name", t(meta.schoolName));
    setText("header-school-tagline", t(meta.tagline));
    setAttr("menu-toggle", "aria-label", t(nav.menuToggle));

    // Print letterhead
    setText("print-school-name", t(meta.schoolName));
    setText("print-school-address", t(contact.address));

    // Nav links
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const key = link.getAttribute("data-nav");
      if (nav[key]) link.textContent = t(nav[key]);
    });

    // Language toggle buttons
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === currentLang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function renderHero() {
    const { meta, hero, notices } = siteData;
    setText("hero-badge", t(hero.badge));
    setText("hero-title", t(meta.schoolName));
    setText("hero-mission", t(hero.mission));
    setText("hero-cta-primary", t(hero.ctaPrimary));
    setText("hero-cta-secondary", t(hero.ctaSecondary));

    setText("hero-latest-notices-title", t(hero.latestNoticesTitle));
    setText("hero-view-all-notices", t(hero.viewAllNotices));
    setText("hero-fb-note", t(hero.facebookNote));
    setText("hero-fb-cta", t(hero.facebookCta));
    setAttr("hero-fb-cta", "href", meta.facebookUrl);

    // Top 3 notices preview
    const miniList = document.getElementById("hero-notice-list");
    if (miniList) {
      miniList.innerHTML = "";
      const sorted = [...notices.items].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return (b.date || "").localeCompare(a.date || "");
      });
      sorted.slice(0, 3).forEach((item) => {
        const li = document.createElement("li");
        li.appendChild(createEl("span", "mini-notice-date", formatDate(item.date)));
        const link = createEl("a", "mini-notice-title", t(item.title));
        link.href = "#notices";
        li.appendChild(link);
        miniList.appendChild(li);
      });
    }

    // Quick facts strip
    const quickStrip = document.getElementById("quick-strip");
    if (quickStrip) {
      quickStrip.innerHTML = "";
      hero.quickFacts.forEach((fact) => {
        const div = createEl("div", "quick-item");
        div.appendChild(createEl("span", "label", t(fact.label)));
        div.appendChild(createEl("span", "value", t(fact.value)));
        quickStrip.appendChild(div);
      });
    }
  }

  function renderDefinitionList(containerId, items) {
    const dl = document.getElementById(containerId);
    if (!dl) return;
    dl.innerHTML = "";
    items.forEach((entry) => {
      const row = createEl("div", "dl-row");
      row.appendChild(createEl("dt", "", t(entry.label)));
      row.appendChild(createEl("dd", "", t(entry.value)));
      dl.appendChild(row);
    });
  }

  function renderAbout() {
    const { about } = siteData;
    setText("about-kicker", t(about.kicker));
    setText("about-title", t(about.title));
    setText("about-history-title", t(about.historyTitle));
    setText("about-history", t(about.history));
    setText("about-vision-title", t(about.visionTitle));
    setText("about-vision", t(about.vision));
    setText("about-mission-title", t(about.missionTitle));

    const missionList = document.getElementById("about-mission-list");
    if (missionList) {
      missionList.innerHTML = "";
      about.missionItems.forEach((item) => {
        missionList.appendChild(createEl("li", "", t(item)));
      });
    }

    setText("about-principal-title", t(about.principalTitle));
    setText("about-principal-message", t(about.principalMessage));
    setText("about-principal-name", t(about.principalName));
    setText("about-principal-role", t(about.principalRole));

    setText("about-trust-title", t(about.trustTitle));
    renderDefinitionList("about-trust-list", about.trustDetails);

    setText("about-affiliation-title", t(about.affiliationTitle));
    renderDefinitionList("about-affiliation-list", about.affiliationItems);
  }

  function renderAcademics() {
    const { academics } = siteData;
    setText("academics-kicker", t(academics.kicker));
    setText("academics-title", t(academics.title));
    setText("academics-overview-title", t(academics.overviewTitle));
    setText("academics-overview-text", t(academics.overviewText));

    setText("hostel-rules-title", t(academics.hostelRulesTitle));
    const rulesList = document.getElementById("hostel-rules-list");
    if (rulesList) {
      rulesList.innerHTML = "";
      academics.hostelRules.forEach((rule) => {
        rulesList.appendChild(createEl("li", "", t(rule)));
      });
    }

    setText("warden-title", t(academics.wardenTitle));
    const wardenList = document.getElementById("warden-list");
    if (wardenList) {
      wardenList.innerHTML = "";
      academics.wardens.forEach((w) => {
        const card = createEl("div", "warden-card");
        card.appendChild(createEl("span", "role", t(w.role)));
        card.appendChild(createEl("span", "name", t(w.name)));
        card.appendChild(createEl("span", "phone", w.phone));
        wardenList.appendChild(card);
      });
    }

    setText("routine-title", t(academics.routineTitle));
    setText("routine-note", t(academics.routineNote));
    const routineList = document.getElementById("routine-list");
    if (routineList) {
      routineList.innerHTML = "";
      academics.routine.forEach((slot) => {
        const li = document.createElement("li");
        li.appendChild(createEl("span", "timeline-time", slot.time));
        li.appendChild(createEl("span", "timeline-title", t(slot.title)));
        li.appendChild(createEl("span", "timeline-detail", t(slot.detail)));
        routineList.appendChild(li);
      });
    }

    const welfareWrap = document.getElementById("welfare-cards");
    if (welfareWrap) {
      welfareWrap.innerHTML = "";
      academics.welfareCards.forEach((cardData) => {
        const article = createEl("article", "card");
        article.appendChild(createEl("h3", "", t(cardData.title)));
        article.appendChild(createEl("p", "small-text", t(cardData.text)));
        welfareWrap.appendChild(article);
      });
    }
  }

  function updateChecklistCounter() {
    const items = siteData.admissions.checklist;
    const state = getChecklistState();
    const checkedCount = items.filter((it) => Boolean(state[it.id])).length;
    setText("checklist-progress-count", `${checkedCount} / ${items.length}`);
  }

  function renderAdmissions() {
    const { admissions } = siteData;
    setText("admissions-kicker", t(admissions.kicker));
    setText("admissions-title", t(admissions.title));
    setText("admissions-eligibility-title", t(admissions.eligibilityTitle));
    setText("admissions-eligibility-text", t(admissions.eligibilityText));

    const stepsWrap = document.getElementById("admissions-steps");
    if (stepsWrap) {
      stepsWrap.innerHTML = "";
      admissions.steps.forEach((step) => {
        const box = createEl("div", "step-card");
        box.appendChild(createEl("h4", "", t(step.title)));
        box.appendChild(createEl("p", "", t(step.text)));
        stepsWrap.appendChild(box);
      });
    }

    setText("checklist-title", t(admissions.checklistTitle));
    setText("checklist-subtitle", t(admissions.checklistSubtitle));
    setText("print-checklist-btn", t(admissions.printChecklistBtn));
    setText("reset-checklist-btn", t(admissions.resetChecklistBtn));
    setText("checklist-progress-label", t(admissions.checklistProgress));

    const state = getChecklistState();
    const checklistEl = document.getElementById("admissions-checklist");
    if (checklistEl) {
      checklistEl.innerHTML = "";
      admissions.checklist.forEach((item) => {
        const li = document.createElement("li");
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(state[item.id]);
        checkbox.addEventListener("change", () => {
          const current = getChecklistState();
          current[item.id] = checkbox.checked;
          saveChecklistState(current);
          updateChecklistCounter();
        });
        label.appendChild(checkbox);
        label.appendChild(createEl("span", "", t(item)));
        li.appendChild(label);
        checklistEl.appendChild(li);
      });
    }
    updateChecklistCounter();

    setText("visiting-title", t(admissions.visitingTitle));
    setText("visiting-note", t(admissions.visitingNote));
    renderDefinitionList("visiting-list", admissions.visitingRows);
  }

  function renderNoticeItems() {
    const { notices } = siteData;
    const listEl = document.getElementById("notices-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    const filtered = notices.items
      .filter((n) => activeNoticeFilter === "all" || n.category === activeNoticeFilter)
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return (b.date || "").localeCompare(a.date || "");
      });

    if (filtered.length === 0) {
      const empty = createEl("div", "card");
      empty.appendChild(createEl("p", "muted", t(notices.emptyState)));
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      const article = createEl("article", item.pinned ? "notice-card is-pinned" : "notice-card");
      article.dataset.noticeId = item.id;

      const metaRow = createEl("div", "notice-meta");
      const catLabel = notices.filters[item.category] ? t(notices.filters[item.category]) : item.category;
      metaRow.appendChild(createEl("span", "notice-tag", catLabel));
      metaRow.appendChild(createEl("span", "notice-date", formatDate(item.date)));
      article.appendChild(metaRow);

      article.appendChild(createEl("h4", "", t(item.title)));
      article.appendChild(createEl("p", "", t(item.summary)));

      const actions = createEl("div", "notice-actions no-print");
      if (item.pdfUrl) {
        const pdfLink = createEl("a", "btn btn-primary btn-sm", t(notices.downloadPdfActive));
        pdfLink.href = item.pdfUrl;
        pdfLink.target = "_blank";
        pdfLink.rel = "noopener noreferrer";
        actions.appendChild(pdfLink);
      } else {
        actions.appendChild(createEl("span", "pdf-disabled", t(notices.downloadPdfLabel)));
      }

      const printBtn = createEl("button", "btn btn-outline btn-sm", t(notices.printSingleBtn));
      printBtn.type = "button";
      printBtn.addEventListener("click", () => printSingleNotice(article));
      actions.appendChild(printBtn);

      article.appendChild(actions);
      listEl.appendChild(article);
    });
  }

  function renderNoticesAndGallery() {
    const { notices, meta, hero } = siteData;
    setText("notices-kicker", t(notices.kicker));
    setText("notices-title", t(notices.title));
    setText("print-board-btn", t(notices.printBoardBtn));

    // Category filter pills
    const filterBar = document.getElementById("notice-filters");
    if (filterBar) {
      filterBar.innerHTML = "";
      Object.keys(notices.filters).forEach((key) => {
        const btn = createEl(
          "button",
          key === activeNoticeFilter ? "filter-pill is-active" : "filter-pill",
          t(notices.filters[key])
        );
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(key === activeNoticeFilter));
        btn.addEventListener("click", () => {
          activeNoticeFilter = key;
          renderNoticesAndGallery();
        });
        filterBar.appendChild(btn);
      });
    }

    renderNoticeItems();

    // Gallery
    setText("gallery-title", t(notices.galleryTitle));
    setText("gallery-subtitle", t(notices.gallerySubtitle));
    setText("gallery-fb-cta", t(hero.facebookCta));
    setAttr("gallery-fb-cta", "href", meta.facebookUrl);

    const galleryGrid = document.getElementById("gallery-grid");
    if (galleryGrid) {
      galleryGrid.innerHTML = "";
      notices.galleryItems.forEach((g) => {
        const card = createEl("figure", "gallery-card");
        card.style.margin = "0";
        const thumb = createEl("div", "gallery-thumb");
        if (g.imageUrl) {
          const img = document.createElement("img");
          img.src = g.imageUrl;
          img.alt = t(g.title);
          img.loading = "lazy";
          img.decoding = "async";
          thumb.style.padding = "0";
          thumb.appendChild(img);
        } else {
          thumb.innerHTML =
            '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
            '<rect x="3" y="4" width="18" height="16" rx="2" />' +
            '<circle cx="9" cy="10" r="2" />' +
            '<path d="M21 16l-5-5L5 20" />' +
            "</svg>";
        }
        card.appendChild(thumb);

        const caption = createEl("figcaption", "gallery-caption");
        caption.appendChild(createEl("strong", "", t(g.title)));
        caption.appendChild(createEl("span", "", t(g.caption)));
        card.appendChild(caption);

        galleryGrid.appendChild(card);
      });
    }
  }

  function renderContactAndFooter() {
    const { contact, meta, nav } = siteData;
    setText("contact-kicker", t(contact.kicker));
    setText("contact-title", t(contact.title));
    setText("disclosures-title", t(contact.disclosuresTitle));
    setText("disclosure-th-item", t(contact.disclosuresHeaders.item));
    setText("disclosure-th-value", t(contact.disclosuresHeaders.value));

    const tbody = document.getElementById("disclosures-tbody");
    if (tbody) {
      tbody.innerHTML = "";
      contact.disclosures.forEach((row) => {
        const tr = document.createElement("tr");
        tr.appendChild(createEl("td", "", t(row.item)));
        tr.appendChild(createEl("td", "", t(row.value)));
        tbody.appendChild(tr);
      });
    }

    setText("contact-card-title", t(contact.cardTitle));
    setText("contact-address-label", t(contact.addressLabel));
    setText("contact-address", t(contact.address));
    setText("contact-landmark-label", t(contact.landmarkLabel));
    setText("contact-landmark", t(contact.landmark));
    setText("contact-hours-label", t(contact.officeHoursLabel));
    setText("contact-hours", t(contact.officeHours));

    setText("contact-phone-primary", `${t(contact.phoneLabel)}: ${contact.phoneDisplay}`);
    setAttr("contact-phone-primary", "href", `tel:${contact.phoneHref}`);

    setText("contact-phone-secondary", `${t(contact.secondaryPhoneLabel)}: ${contact.secondaryPhoneDisplay}`);
    setAttr("contact-phone-secondary", "href", `tel:${contact.secondaryPhoneHref}`);

    const waText = encodeURIComponent(t(contact.whatsappMessage));
    setText("contact-whatsapp-btn", t(contact.whatsappLabel));
    setAttr("contact-whatsapp-btn", "href", `https://wa.me/${contact.whatsappNumber}?text=${waText}`);

    // Lightweight Map card
    setText("map-title", t(contact.mapTitle));
    setText("map-description", t(contact.mapDescription));
    if (!mapLoaded) {
      setText("load-map-btn", t(contact.loadMapBtn));
      setText("open-external-map-btn", t(contact.openExternalMapBtn));
      setAttr("open-external-map-btn", "href", contact.mapExternalUrl);
    }

    // Footer
    setText("footer-school-name", t(meta.schoolName));
    setText("footer-tagline", t(meta.tagline));
    setText("footer-link-admissions", t(nav.admissions));
    setText("footer-link-notices", t(nav.notices));
    setAttr("footer-link-facebook", "href", meta.facebookUrl);
    setText("footer-copyright", t(meta.copyright));
  }

  function renderAll() {
    if (!siteData) return;
    renderMetaAndHeader();
    renderHero();
    renderAbout();
    renderAcademics();
    renderAdmissions();
    renderNoticesAndGallery();
    renderContactAndFooter();
  }

  /* Print Helpers */
  function clearPrintModes() {
    document.body.classList.remove("print-checklist-only", "print-notices-only", "print-single-notice");
    document.querySelectorAll(".is-printing-single").forEach((el) => el.classList.remove("is-printing-single"));
  }

  function printWithMode(modeClass) {
    clearPrintModes();
    document.body.classList.add(modeClass);
    window.print();
  }

  function printSingleNotice(articleEl) {
    clearPrintModes();
    articleEl.classList.add("is-printing-single");
    document.body.classList.add("print-single-notice");
    window.print();
  }

  window.addEventListener("afterprint", clearPrintModes);

  /* Event Bindings */
  function bindEvents() {
    // Language switch
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.getAttribute("data-lang");
        if (lang && lang !== currentLang) {
          currentLang = lang;
          saveLang(lang);
          renderAll();
        }
      });
    });

    // Mobile menu
    const menuToggle = document.getElementById("menu-toggle");
    const primaryNav = document.getElementById("primary-nav");
    if (menuToggle && primaryNav) {
      menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        primaryNav.classList.toggle("is-open", !isOpen);
      });

      primaryNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          menuToggle.setAttribute("aria-expanded", "false");
          primaryNav.classList.remove("is-open");
        });
      });
    }

    // Checklist buttons
    const printChecklistBtn = document.getElementById("print-checklist-btn");
    if (printChecklistBtn) {
      printChecklistBtn.addEventListener("click", () => printWithMode("print-checklist-only"));
    }

    const resetChecklistBtn = document.getElementById("reset-checklist-btn");
    if (resetChecklistBtn) {
      resetChecklistBtn.addEventListener("click", () => {
        saveChecklistState({});
        renderAdmissions();
      });
    }

    // Print notice board button
    const printBoardBtn = document.getElementById("print-board-btn");
    if (printBoardBtn) {
      printBoardBtn.addEventListener("click", () => printWithMode("print-notices-only"));
    }

    // Click-to-load OpenStreetMap embed
    const loadMapBtn = document.getElementById("load-map-btn");
    if (loadMapBtn) {
      loadMapBtn.addEventListener("click", () => {
        if (!siteData || mapLoaded) return;
        const container = document.getElementById("map-container");
        if (!container) return;
        const iframe = document.createElement("iframe");
        iframe.src = siteData.contact.mapEmbedUrl;
        iframe.title = t(siteData.meta.schoolName);
        iframe.loading = "lazy";
        iframe.referrerPolicy = "no-referrer-when-downgrade";
        container.innerHTML = "";
        container.appendChild(iframe);
        mapLoaded = true;
      });
    }
  }

  async function init() {
    bindEvents();
    try {
      const response = await fetch("data/content.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      siteData = await response.json();
      renderAll();
    } catch (err) {
      console.error("Failed to load data/content.json:", err);
      const main = document.getElementById("main-content");
      if (main) {
        const notice = createEl("div", "container");
        notice.style.padding = "40px 16px";
        const card = createEl("div", "card");
        card.appendChild(createEl("h2", "", "Could not load site content (data/content.json)"));
        card.appendChild(
          createEl(
            "p",
            "muted",
            "If you opened index.html directly via file://, please serve this folder over HTTP (for example: python -m http.server 8080) or deploy it to Cloudflare Pages / GitHub Pages."
          )
        );
        notice.appendChild(card);
        main.prepend(notice);
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
