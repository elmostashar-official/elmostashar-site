/* First-party preference cookies, set before first paint so the theme never flashes.
   Values are only 'light'/'dark' and the language code: no session, no identifier. */
(function () {
  var oneYear = 31536000;
  var theme = null;
  try {
    theme = localStorage.getItem('theme');
    if (!theme) theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
  } catch (e) { theme = 'light'; }
  try {
    var lang = (document.documentElement.lang || 'en').slice(0, 2);
    document.cookie = 'ms_theme=' + theme + ';path=/;max-age=' + oneYear + ';SameSite=Lax;Secure';
    document.cookie = 'ms_lang=' + lang + ';path=/;max-age=' + oneYear + ';SameSite=Lax;Secure';
  } catch (e) {}
})();
