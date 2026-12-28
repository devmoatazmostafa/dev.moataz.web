(() => {
  const db = supabase.createClient(
    "https://tpezlklcikdcoahwvfsp.supabase.co",
    "sb_publishable_5xzGV__pQnheD2rREyNH7g_wHHjqofX"
  );
  window.db = db;
  const adminOnly = document.currentScript.hasAttribute("data-admin-only");
  if (adminOnly) document.documentElement.style.visibility = "hidden";

  async function isAdmin(session) {
    if (!session) return false;
    const { data } = await db.from("profiles").select("role").eq("id", session.user.id).maybeSingle();
    return data?.role === "admin";
  }

  // الزرار في شريط التنقل
  let button;
  function showButton(admin) {
    const controls = document.querySelector(".navbar .controls, header .controls") ||
      document.getElementById("themeBtn")?.parentElement;
    if (!controls) return;
    if (!button) {
      button = document.createElement("a");
      button.href = "dashboard.html";
      button.className = "control-btn";
      button.style.textDecoration = "none";
      const label = () => button.textContent = document.documentElement.lang === "en" ? "Dashboard" : "لوحة التحكم";
      label();
      new MutationObserver(label).observe(document.documentElement, { attributeFilter: ["lang"] });
      controls.prepend(button);
    }
    button.style.display = admin ? "" : "none";
  }

  db.auth.onAuthStateChange((event, session) => setTimeout(async () => {
    const admin = await isAdmin(session);
    if (!adminOnly) return showButton(admin);
    if (admin) document.documentElement.style.visibility = "";
    else location.replace("login.html");
  }, 0));
})();
