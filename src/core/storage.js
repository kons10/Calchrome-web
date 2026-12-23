export const STORAGE_KEYS = {
  history: 'calchrome_history_v1',
  memory: 'calchrome_memory_v1',
  theme: 'calchrome_theme_v1',
  lang: 'calchrome_lang_v1',
  offline: 'calchrome_offline_v1',
  fxCache: 'calchrome_fx_v2'
};

export function loadArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveArray(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 保存できない環境では無視
  }
}

export function loadString(key, fallback = '') {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function saveString(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 保存できない環境では無視
  }
}
