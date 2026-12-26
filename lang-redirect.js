/* Root fallback: send the visitor to /fr/ or /en/ (Vercel does this server-side, see vercel.json). */
(function () {
  var lang = null;
  try { lang = localStorage.getItem("gt-lang"); } catch (e) {}
  if (lang !== "fr" && lang !== "en") lang = /^fr/i.test(navigator.language || "fr") ? "fr" : "en";
  location.replace("/" + lang + "/" + location.search + location.hash);
})();
