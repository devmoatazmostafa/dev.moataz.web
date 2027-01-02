// رسائل فورم التواصل في لوحة التحكم (القراءة للأدمن بس)
(async () => {
  const box = document.createElement("div"); box.className = "card";
  const title = document.createElement("h2"); title.textContent = "رسائل التواصل"; box.append(title);
  document.querySelector("main").append(box);
  const { data, error } = await window.db.from("messages").select("*").order("created_at", { ascending: false }).limit(50);
  const line = (text, cls) => { const d = document.createElement("div"); d.textContent = text; d.className = cls || ""; box.append(d); return d; };
  if (error) return line("تعذر تحميل الرسائل.");
  if (!data.length) return line("مفيش رسائل لسه.", "muted");
  for (const r of data) {
    line([r.name, r.email, r.phone, new Date(r.created_at).toLocaleString("ar-EG")].filter(Boolean).join(" · "), "muted").style.marginTop = "14px";
    line(r.message).style.whiteSpace = "pre-wrap";
  }
})();
