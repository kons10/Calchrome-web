import { STORAGE_KEYS, loadString, saveString } from './storage.js';
import { math } from './math.js';

const FX_API_BASE = 'https://api.frankfurter.dev/v2';
const FX_CACHE_TTL_MS = 60 * 60 * 1000;

export const DEFAULT_CURRENCIES = [
  'USD', 'JPY', 'EUR', 'GBP', 'CNY', 'TWD', 'KRW', 'HKD', 'SGD',
  'AUD', 'CAD', 'CHF', 'NZD', 'INR', 'THB', 'MYR', 'IDR', 'PHP',
  'SEK', 'NOK', 'DKK', 'PLN', 'CZK', 'MXN', 'BRL', 'TRY', 'ZAR'
];

export function loadCachedRates() {
  const raw = loadString(STORAGE_KEYS.fxCache, '');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.rates) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveCachedRates(data) {
  saveString(STORAGE_KEYS.fxCache, JSON.stringify(data));
}

export async function fetchFrankfurterRates({ base = 'USD', force = false } = {}) {
  const normalizedBase = String(base || 'USD').toUpperCase();
  const cached = loadCachedRates();
  const now = Date.now();

  if (
    !force &&
    cached &&
    cached.base === normalizedBase &&
    now - (cached.fetchedAt || 0) < FX_CACHE_TTL_MS
  ) {
    return { ...cached, fromCache: true, stale: false };
  }

  try {
    const url = `${FX_API_BASE}/rates?base=${encodeURIComponent(normalizedBase)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error('Empty rates response');
    }

    const rates = { [normalizedBase]: 1 };
    let latestDate = '';
    for (const row of rows) {
      if (!row || typeof row.quote !== 'string' || typeof row.rate !== 'number') continue;
      rates[row.quote.toUpperCase()] = row.rate;
      if (row.date && row.date > latestDate) {
        latestDate = row.date;
      }
    }

    const payload = {
      base: normalizedBase,
      date: latestDate,
      rates,
      fetchedAt: now
    };
    saveCachedRates(payload);
    return { ...payload, fromCache: false, stale: false };
  } catch (err) {
    if (cached && cached.rates) {
      return { ...cached, fromCache: true, stale: true, error: String(err.message || err) };
    }
    throw err;
  }
}

export function getCrossRate(fromCode, toCode, rateData) {
  const from = String(fromCode || '').toUpperCase();
  const to = String(toCode || '').toUpperCase();
  if (from === to) return math.bignumber(1);
  if (!rateData || !rateData.rates) return null;
  const fromRate = rateData.rates[from];
  const toRate = rateData.rates[to];
  if (typeof fromRate !== 'number' || typeof toRate !== 'number' || fromRate === 0) {
    return null;
  }
  return math.divide(math.bignumber(toRate), math.bignumber(fromRate));
}

export function convertCurrencyValue(valueStr, fromCode, toCode, rateData) {
  const rate = getCrossRate(fromCode, toCode, rateData);
  if (!rate) return null;
  return math.multiply(math.bignumber(valueStr), rate);
}
