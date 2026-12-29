(() => {
  const selector = "[data-ar][data-en], main h1, main h2, main h3, main h4, main p, main small, main strong, main img, main a, header .brand, main .logo";
  function plain(html) {
    const el = document.createElement("div");
    el.innerHTML = html || "";
    return el.textContent || "";
  }
  function escapeText(text) {
    const el = document.createElement("div");
    el.textContent = String(text);
    return el.innerHTML;
  }
  function elements(doc) {
    return Array.from(doc.querySelectorAll(selector)).filter(el =>
      !el.closest(".nav-links") && !el.closest("#msg, #welcome") &&
      (el.matches("img, a, .brand") || el.textContent.trim())
    );
  }
  function describe(doc, page) {
    return elements(doc).map((el, index) => {
      const bilingual = el.hasAttribute("data-ar") && el.hasAttribute("data-en");
      const type = el.tagName === "IMG" ? "image" : el.tagName === "A" ? "link" : "text";
      const text = el.textContent.trim();
      return {
        id: "e" + index, type, bilingual,
        group: el.closest("section")?.id || (page === "login" ? "login" : "header"),
        ar: bilingual ? plain(el.dataset.ar) : text,
        en: bilingual ? plain(el.dataset.en) : text,
        href: el.getAttribute("href") || "",
        src: el.getAttribute("src") || "",
        alt: el.getAttribute("alt") || ""
      };
    });
  }
  function readNav(doc) {
    return Array.from(doc.querySelectorAll(".nav-links a")).map(el => ({
      ar: plain(el.dataset.ar || el.textContent),
      en: plain(el.dataset.en || el.textContent),
      href: el.getAttribute("href") || ""
    }));
  }
  function setText(el, value) {
    if (el.querySelector("svg")) {
      Array.from(el.childNodes).filter(n => n.nodeType === 3).forEach(n => n.remove());
      el.appendChild(document.createTextNode(" " + value));
    } else {
      el.textContent = value;
    }
  }
  function apply(doc, page, data) {
    if (!data || data.version !== 1) return;
    const changes = data.pages?.[page] || {};
    const language = doc.documentElement.lang === "en" ? "en" : "ar";
    elements(doc).forEach((el, index) => {
      const item = changes["e" + index];
      if (!item) return;
      if (typeof item.ar === "string" || typeof item.en === "string") {
        if (el.hasAttribute("data-ar")) {
          if (typeof item.ar === "string") el.dataset.ar = escapeText(item.ar);
          if (typeof item.en === "string") el.dataset.en = escapeText(item.en);
          el.innerHTML = el.dataset[language];
        } else {
          setText(el, item[language] ?? item.ar ?? item.en);
        }
      }
      for (const attr of ["href", "src", "alt"]) {
        if (typeof item[attr] === "string" && el.hasAttribute(attr)) el.setAttribute(attr, item[attr]);
      }
    });
    if (page === "index" && Array.isArray(data.sections)) {
      const main = doc.querySelector("main");
      data.sections.forEach(section => {
        if (!section.id || !main) return;
        const block = doc.createElement("section");
        block.className = "content-section container";
        block.id = section.id;
        const heading = doc.createElement("div");
        heading.className = "section-heading";
        const title = doc.createElement("h2");
        const body = doc.createElement("p");
        for (const [el, ar, en] of [[title, section.titleAr, section.titleEn], [body, section.bodyAr, section.bodyEn]]) {
          el.dataset.ar = escapeText(ar || "");
          el.dataset.en = escapeText(en || "");
          el.innerHTML = el.dataset[language];
          heading.appendChild(el);
        }
        block.appendChild(heading);
        main.appendChild(block);
      });
    }
    const nav = doc.querySelector(".nav-links");
    if (nav && Array.isArray(data.navigation)) {
      nav.replaceChildren();
      data.navigation.forEach(item => {
        const a = doc.createElement("a");
        let href = item.href || "#home";
        if (page === "login" && href.startsWith("#")) href = "index.html" + href;
        a.setAttribute("href", href);
        a.dataset.ar = escapeText(item.ar || "");
        a.dataset.en = escapeText(item.en || "");
        a.innerHTML = a.dataset[language];
        if ((page === "login" && href === "login.html") || (page === "index" && href === "#home")) {
          if (page === "login") a.setAttribute("aria-current", "page");
        }
        nav.appendChild(a);
      });
    }
  }
  async function loadPublished() {
    let backend = false;
    try {
      const response = await fetch("https://tpezlklcikdcoahwvfsp.supabase.co/rest/v1/site_data?key=eq.site&select=value", {
        headers: { apikey: "sb_publishable_5xzGV__pQnheD2rREyNH7g_wHHjqofX" }, cache: "no-store"
      });
      if (response.ok) {
        backend = true;
        const rows = await response.json();
        if (rows[0]?.value?.version === 1) return { data: rows[0].value, backend };
      }
    } catch {}
    const response = await fetch("content.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Content unavailable");
    return { data: await response.json(), backend };
  }
  window.SiteContent = { describe, readNav, apply, loadPublished };
  const script = document.currentScript;
  if (script?.dataset.siteContent) {
    const page = script.dataset.siteContent;
    const preview = new URLSearchParams(location.search).get("preview") === "1";
    async function load() {
      let data;
      if (preview) {
        try { data = JSON.parse(localStorage.getItem("moataz-cms-draft") || "null"); } catch {}
      }
      if (!data) {
        data = (await loadPublished()).data;
      }
      apply(document, page, data);
    }
    load().catch(() => {});
  }
})();
