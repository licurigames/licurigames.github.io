// Language switch for the static pages: the text is all in the HTML, marked with data-l="pt" or data-l="en".
(() => {
  const titles = document.documentElement.dataset;
  const saved = new URLSearchParams(location.search).get("lang") || localStorage.getItem("licuri_lang");
  const apply = (lang) => {
    localStorage.setItem("licuri_lang", lang);
    document.documentElement.lang = lang === "en" ? "en" : "pt-BR";
    document.title = lang === "en" ? titles.titleEn : titles.titlePt;
    document.querySelectorAll(".lang-toggle button").forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));
  };
  document.querySelectorAll(".lang-toggle button").forEach((b) => b.addEventListener("click", () => apply(b.dataset.lang)));
  apply(saved === "en" ? "en" : "pt");
})();
