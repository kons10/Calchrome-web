import { STORAGE_KEYS, loadString, saveString } from '../core/storage.js';

function normalizeTheme(value) {
  return value === 'light' || value === 'dark' || value === 'system'
    ? value
    : 'system';
}

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'system') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', theme);
  }
}

export class SettingsView {
  constructor() {
    this.radios = Array.from(document.querySelectorAll('md-radio[name="app-theme"]'));
    const current = normalizeTheme(loadString(STORAGE_KEYS.theme, 'system'));
    applyTheme(current);
    this.syncRadios(current);
    this.bindEvents();
  }

  syncRadios(theme) {
    for (const radio of this.radios) {
      radio.checked = radio.value === theme;
    }
  }

  bindEvents() {
    for (const radio of this.radios) {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        const theme = normalizeTheme(radio.value);
        saveString(STORAGE_KEYS.theme, theme);
        applyTheme(theme);
      });
    }
  }
}
