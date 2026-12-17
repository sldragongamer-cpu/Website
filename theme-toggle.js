(() => {
  const storageKey = 'unet-color-theme';
  let savedTheme;

  try {
    savedTheme = localStorage.getItem(storageKey);
  } catch (_) {
    savedTheme = null;
  }

  const applyTheme = (theme) => {
    const selectedTheme = theme === 'light' ? 'light' : 'dark';
    document.body.dataset.theme = selectedTheme;

    const button = document.querySelector('.theme-toggle');
    if (button) {
      const nextTheme = selectedTheme === 'dark' ? 'light' : 'dark';
      button.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
      button.innerHTML = `<span aria-hidden="true">${nextTheme === 'light' ? '☀' : '☾'}</span><span>${nextTheme === 'light' ? 'Light' : 'Dark'} theme</span>`;
    }
  };

  applyTheme(savedTheme);

  const button = document.createElement('button');
  button.className = 'theme-toggle';
  button.type = 'button';
  document.body.appendChild(button);
  applyTheme(savedTheme);

  button.addEventListener('click', () => {
    const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    try {
      localStorage.setItem(storageKey, nextTheme);
    } catch (_) {
      // Theme switching still works for this page when storage is unavailable.
    }
  });
})();
