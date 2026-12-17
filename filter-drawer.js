/* Make the shared filter drawer usable on touch screens without a toggle button. */
(function () {
  var touchMode = window.matchMedia && window.matchMedia('(hover: none)').matches;
  if (!touchMode) return;

  document.querySelectorAll('.filter-sidebar').forEach(function (sidebar) {
    sidebar.addEventListener('click', function (event) {
      if (event.target === sidebar) sidebar.classList.toggle('is-open');
    });
    document.addEventListener('click', function (event) {
      if (!sidebar.contains(event.target)) sidebar.classList.remove('is-open');
    });
  });
})();
