import { STORAGE_KEYS, loadString, saveString } from '../core/storage.js';
import { getSavedLangSetting, saveLangSetting, resolveLang, t } from '../core/i18n.js';
import {
  isOfflineSupported,
  getSavedOfflineEnabled,
  enableOffline,
  disableOffline
} from '../core/offline.js';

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
    this.offlineToggle = document.getElementById('offline-toggle');
    this.offlineStatus = document.getElementById('offline-status');
    this.offlineStatusKey = 'offlineStatusDisabled';
    this.lang = resolveLang();

    const currentTheme = normalizeTheme(loadString(STORAGE_KEYS.theme, 'system'));
    applyTheme(currentTheme);
    this.syncRadios(this.themeRadios, currentTheme);

    const currentLangSetting = getSavedLangSetting();
    this.syncRadios(this.langRadios, currentLangSetting);

    this.initOfflineControls();
    this.bindEvents();
  }

  syncRadios(radios, value) {
    for (const radio of radios) {
      radio.checked = radio.value === value;
    }
  }

  initOfflineControls() {
    if (!this.offlineToggle) return;
    if (!isOfflineSupported()) {
      this.offlineToggle.selected = false;
      this.offlineToggle.disabled = true;
      this.setOfflineStatus('offlineStatusUnsupported', this.lang);
      return;
    }

    const enabled = getSavedOfflineEnabled();
    this.offlineToggle.selected = enabled;
    this.offlineToggle.disabled = false;
    this.setOfflineStatus(enabled ? 'offlineStatusEnabled' : 'offlineStatusDisabled', this.lang);
  }

  setOfflineStatus(key, lang = this.lang) {
    this.offlineStatusKey = key;
    if (this.offlineStatus) {
      this.offlineStatus.textContent = t(key, lang);
    }
  }

  updateLanguage(lang) {
    this.lang = lang;
    if (this.offlineToggle) {
      this.offlineToggle.setAttribute('aria-label', t('settingsOfflineToggleLabel', lang));
    }
    this.setOfflineStatus(this.offlineStatusKey, lang);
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
        const resolved = resolveLang(setting);
        this.lang = resolved;
        this.onLangChange?.(resolved, setting);
      });
    }

    if (this.offlineToggle) {
      this.offlineToggle.addEventListener('change', async () => {
        if (!isOfflineSupported()) return;
        const wantsEnabled = Boolean(this.offlineToggle.selected);
        this.offlineToggle.disabled = true;

        try {
          if (wantsEnabled) {
            this.setOfflineStatus('offlineStatusEnabling', this.lang);
            await enableOffline();
            this.setOfflineStatus('offlineStatusEnabled', this.lang);
          } else {
            await disableOffline();
            this.setOfflineStatus('offlineStatusDisabled', this.lang);
          }
        } catch {
          this.offlineToggle.selected = !wantsEnabled;
          this.setOfflineStatus('offlineStatusError', this.lang);
        } finally {
          this.offlineToggle.disabled = false;
        }
      });
    }
  }
}
