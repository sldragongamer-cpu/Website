window.addEventListener('pageshow', function (event) {
  // Reset all forms and clear inputs/textareas to avoid autofill on refresh/back
  document.querySelectorAll('form').forEach(function (f) { f.reset(); });
  document.querySelectorAll('input, textarea').forEach(function (el) {
    // Keep filter values and other non-text controls intact.
    var type = (el.type || 'text').toLowerCase();
    var isTextInput = ['text', 'search', 'email', 'password', 'tel', 'url'].indexOf(type) !== -1;
    if (el.tagName !== 'TEXTAREA' && !isTextInput) return;
    try { el.value = ''; } catch (e) {}
    el.setAttribute('autocomplete', 'off');
  });
});
