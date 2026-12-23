import { STORAGE_KEYS, loadString, saveString } from './storage.js';
import ja from './i18n/ja.js';
import en from './i18n/en.js';
import zhCN from './i18n/zh-CN.js';
import zhTW from './i18n/zh-TW.js';
import ko from './i18n/ko.js';

export const SUPPORTED_LANG_SETTINGS = ['system', 'en', 'ja', 'zh-CN', 'zh-TW', 'ko'];

const LOCALES = {
  ja,
  en,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  ko
};

export function normalizeLangSetting(value) {
  return SUPPORTED_LANG_SETTINGS.includes(value) ? value : 'system';
}

export function detectSystemLang() {
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language || 'en'];

  for (const raw of candidates) {
    const tag = String(raw || '').toLowerCase();
    if (tag.startsWith('ja')) return 'ja';
    if (tag.startsWith('ko')) return 'ko';
    if (tag.startsWith('zh')) {
      if (tag.includes('hant') || tag.includes('tw') || tag.includes('hk') || tag.includes('mo')) {
        return 'zh-TW';
      }
      return 'zh-CN';
    }
    if (tag.startsWith('en')) return 'en';
  }
  return 'en';
}

export function resolveLang(setting = getSavedLangSetting()) {
  const normalized = normalizeLangSetting(setting);
  return normalized === 'system' ? detectSystemLang() : normalized;
}

export function getSavedLangSetting() {
  return normalizeLangSetting(loadString(STORAGE_KEYS.lang, 'system'));
}

export function saveLangSetting(setting) {
  const normalized = normalizeLangSetting(setting);
  saveString(STORAGE_KEYS.lang, normalized);
  return normalized;
}

export function t(key, lang = 'ja') {
  const locale = LOCALES[lang] || LOCALES.en;
  return locale.messages[key] ?? LOCALES.en.messages[key] ?? key;
}

export function getUnitLabel(unitValue, lang = 'ja') {
  const locale = LOCALES[lang] || LOCALES.en;
  return locale.units[unitValue] ?? LOCALES.en.units[unitValue] ?? unitValue;
}
