import { STORAGE_KEYS, loadString, saveString } from '../core/storage.js';
import { getSavedLangSetting, saveLangSetting, resolveLang } from '../core/i18n.js';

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
  constructor({ onLangChange } = {}) {
    this.onLangChange = onLangChange;
    this.themeRadios = Array.from(document.querySelectorAll('md-radio[name="app-theme"]'));
    this.langRadios = Array.from(document.querySelectorAll('md-radio[name="app-lang"]'));

    const currentTheme = normalizeTheme(loadString(STORAGE_KEYS.theme, 'system'));
    applyTheme(currentTheme);
    this.syncRadios(this.themeRadios, currentTheme);

    const currentLangSetting = getSavedLangSetting();
    this.syncRadios(this.langRadios, currentLangSetting);

    this.bindEvents();
  }

  syncRadios(radios, value) {
    for (const radio of radios) {
      radio.checked = radio.value === value;
    }
  }

  bindEvents() {
    for (const radio of this.themeRadios) {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        const theme = normalizeTheme(radio.value);
        saveString(STORAGE_KEYS.theme, theme);
        applyTheme(theme);
      });
    }

    for (const radio of this.langRadios) {
      radio.addEventListener('change', () => {
        if (!radio.checked) return;
        const setting = saveLangSetting(radio.value);
        this.onLangChange?.(resolveLang(setting), setting);
      });
    }
  }
}
