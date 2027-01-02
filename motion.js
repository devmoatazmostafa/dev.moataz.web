(() => {
  // كروت الأعمال: من غير <a> أو <p> جديدة عشان ترقيم لوحة التحكم ميتلخبطش
  const grid = document.querySelector("#projects .projects-grid");
  if (!grid) return;
  const box = (cls, ar, en) => {
    const d = document.createElement("div"); d.className = cls;
    if (ar) { d.dataset.lAr = ar; d.dataset.lEn = en; d.textContent = document.documentElement.lang === "en" ? en : ar; }
    return d;
  };
  const tag = text => { const s = document.createElement("span"); s.className = "tag"; s.textContent = text; return s; };
  grid.querySelector(".project-info")?.append(tag("HTML · CSS · GitHub Pages"));
  const card = box("project-card"), info = box("project-info"), name = box("service-name");
  name.textContent = "MOATAZ WEB"; name.style.cssText = "font-weight:900;font-size:20px";
  info.append(name, box("text", "موقعي الشخصي بالعربي والإنجليزي، مع تسجيل دخول ولوحة تحكم.", "My personal site in Arabic and English, with login and a dashboard."), tag("HTML · CSS · JS · Supabase"));
  card.append(box("project-cover cover-moataz"), info);
  card.tabIndex = 0; card.setAttribute("role", "link"); card.setAttribute("aria-label", "MOATAZ WEB");
  const open = () => window.open("https://github.com/devmoatazmostafa/dev.moataz.web", "_blank", "noopener");
  card.addEventListener("click", open);
  card.addEventListener("keydown", e => { if (e.key === "Enter") open(); });
  card.style.cursor = "pointer";
  grid.append(card);
})();
(() => {
  // قسم الخدمات: div و span بس عشان ترقيم لوحة التحكم ميتلخبطش
  const box = (cls, ar, en) => {
    const d = document.createElement("div"); d.className = cls;
    if (ar) { d.dataset.lAr = ar; d.dataset.lEn = en; d.textContent = document.documentElement.lang === "en" ? en : ar; }
    return d;
  };
  const section = box("services container"); section.id = "services";
  const cards = box("cards");
  for (const [icon, ar, en, textAr, textEn] of [
    ["🌐", "صفحات تعريفية", "Landing pages", "صفحة بسيطة ومرتبة بـ HTML و CSS لفكرة أو فريق.", "A simple, tidy HTML and CSS page for an idea or a team."],
    ["🌓", "عربي وإنجليزي", "Arabic & English", "دعم اللغتين مع وضع فاتح وغامق.", "Both languages, with light and dark mode."],
    ["🚀", "نشر على النت", "Publishing", "رفع الموقع على GitHub Pages ومشاركته بلينك.", "Publishing on GitHub Pages with a shareable link."]
  ]) {
    const card = box("service"), ico = box("ico"); ico.textContent = icon;
    card.append(ico, box("name", ar, en), box("text", textAr, textEn)); cards.append(card);
  }
  const chips = box("chips");
  for (const t of ["HTML5", "CSS3", "GitHub Pages"]) { const s = document.createElement("span"); s.textContent = t; chips.append(s); }
  section.append(box("kicker", "خدماتي", "MY SERVICES"), box("title", "اللي أقدر أعمله", "What I can build"), cards, chips);
  document.getElementById("skills")?.after(section);
})();
(() => {
  // ظهور العناصر مع السكرول
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".service, .section-heading, .panel, .skill, .project-card, .goal").forEach(el => {
    el.classList.add("reveal"); io.observe(el);
  });
})();
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && !location.search.includes("preview")) {
    const intro = document.createElement("div");
    intro.className = "intro"; intro.setAttribute("aria-hidden", "true");
    intro.innerHTML = '<i></i><i></i><div><img src="icon.png" alt=""><b>MOATAZ</b></div>';
    document.documentElement.classList.add("has-intro");
    document.body.append(intro);
    setTimeout(() => intro.remove(), 2700);
  }
  const line = document.createElement("span");
  line.className = "progress"; document.body.append(line);
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    line.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
  }, { passive: true });
  // الكروت اللي جنب بعض تظهر ورا بعض
  document.querySelectorAll(".skill, .goal").forEach(el => {
    el.style.transitionDelay = [...el.parentElement.children].indexOf(el) * 0.12 + "s";
    el.addEventListener("transitionend", () => el.style.transitionDelay = "", { once: true });
  });
})();
(() => {
  const rail = document.createElement("aside");
  rail.className = "rail"; rail.setAttribute("aria-label", "Social links");
  // حساباتك الحقيقية: ننسخها من قسم التواصل
  document.querySelectorAll("#contact .contact-chip").forEach(link => {
    const a = link.cloneNode(false), svg = link.querySelector("svg");
    a.className = ""; a.title = link.textContent.replace("↗", "").trim();
    a.setAttribute("aria-label", a.title);
    a.append(svg ? svg.cloneNode(true) : a.title[0]);
    rail.append(a);
  });
  // لسه مفيش حساب: لما تعمله غيّره للينك
  for (const [short, name] of [["linkedin-in", "LinkedIn"], ["facebook-f", "Facebook"], ["instagram", "Instagram"], ["youtube", "YouTube"]]) {
    const b = document.createElement("button");
    b.type = "button"; b.innerHTML = '<i class="fa-brands fa-' + short + '"></i>'; b.title = name + " · قريبًا";
    b.setAttribute("aria-label", b.title); b.setAttribute("aria-disabled", "true");
    rail.append(b);
  }
  document.body.append(rail);
})();
(() => {
  const en = () => document.documentElement.lang === "en";
  const make = (tag, cls, ar, eng) => {
    const e = document.createElement(tag); if (cls) e.className = cls;
    if (ar) { e.dataset.lAr = ar; e.dataset.lEn = eng; e.textContent = en() ? eng : ar; }
    return e;
  };
  // فورم التواصل: بيتحفظ في جدول messages
  const contact = document.getElementById("contact");
  if (contact) {
    const form = make("form", "contact-form");
    const field = (tag, name, ar, eng, type, min, max, required) => {
      const wrap = make("label", name === "message" ? "wide" : ""), input = document.createElement(tag);
      input.name = name; if (type) input.type = type; input.maxLength = max; input.required = required;
      if (min) input.minLength = min;
      wrap.append(make("span", "", ar, eng), input); form.append(wrap);
    };
    field("input", "name", "الاسم", "Name", "text", 2, 80, true);
    field("input", "email", "الإيميل", "Email", "email", 5, 120, true);
    field("input", "phone", "التليفون (اختياري)", "Phone (optional)", "tel", 0, 30, false);
    field("textarea", "message", "رسالتك", "Message", "", 5, 2000, true);
    const send = make("button", "btn btn-primary wide", "ابعت الرسالة", "Send message"), note = make("div", "note wide");
    note.setAttribute("role", "status"); form.append(send, note);
    form.addEventListener("submit", async event => {
      event.preventDefault(); send.disabled = true;
      let failed = true;
      try { failed = !!(await window.db.from("messages").insert(Object.fromEntries(new FormData(form)))).error; } catch {}
      send.disabled = false;
      note.textContent = failed ? (en() ? "Could not send. Try again." : "مقدرناش نبعت الرسالة، جرب تاني.") : (en() ? "Message sent ✅" : "رسالتك وصلت ✅");
      if (!failed) form.reset();
    });
    contact.append(form);
  }
  // الفوتر
  const footer = document.querySelector("footer");
  if (footer) {
    const links = make("div", "foot-links");
    for (const [ar, eng, href] of [["عني", "About", "#about"], ["خدماتي", "Services", "#services"], ["أعمالي", "Works", "#projects"], ["تواصل", "Contact", "#contact"]]) {
      const a = make("a", "", ar, eng); a.href = href; links.append(a);
    }
    const cta = make("div", "cta");
    const go = make("a", "btn btn-primary", "ابعتلي رسالة", "Send me a message"); go.href = "#contact";
    cta.append(make("div", "cta-title", "عندك فكرة مشروع؟", "Have a project in mind?"), go);
    footer.prepend(cta, links);
  }
  new MutationObserver(() => document.querySelectorAll("[data-l-ar]").forEach(e => e.textContent = en() ? e.dataset.lEn : e.dataset.lAr))
    .observe(document.documentElement, { attributeFilter: ["lang"] });
  // القايمة تنور على القسم اللي إنت فيه
  const spy = () => {
    let now = "home";
    for (const id of ["home", "about", "services", "projects", "contact"]) {
      const s = document.getElementById(id);
      if (s && s.getBoundingClientRect().top < innerHeight * 0.4) now = id;
    }
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) now = "contact";
    document.querySelectorAll(".nav-links a").forEach(a => {
      if (a.getAttribute("href") === "#" + now) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  };
  addEventListener("scroll", spy, { passive: true });
  new MutationObserver(spy).observe(document.querySelector(".nav-links"), { childList: true });
  spy();
})();
