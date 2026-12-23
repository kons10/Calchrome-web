import { math, formatResultNumber, formatNumber } from '../core/math.js';
import { t } from '../core/i18n.js';
import { DEFAULT_CURRENCIES, getCrossRate, convertCurrencyValue } from '../core/currency.js';

export const CONVERTER_CATEGORIES = {
  currency: {
    fromUnit: 'USD',
    toUnit: 'JPY',
    allowNegative: false,
    units: DEFAULT_CURRENCIES
  },
  volume: {
    fromUnit: 'L',
    toUnit: 'mL',
    allowNegative: false,
    units: ['mL', 'L', 'cm3', 'm3', 'tsp', 'tbsp', 'floz', 'cup', 'pt', 'qt', 'gal']
  },
  length: {
    fromUnit: 'm',
    toUnit: 'cm',
    allowNegative: false,
    units: ['mm', 'cm', 'm', 'km', 'in', 'ft', 'yd', 'mi', 'nmi']
  },
  mass: {
    fromUnit: 'kg',
    toUnit: 'g',
    allowNegative: false,
    units: ['mg', 'g', 'kg', 'tonne', 'oz', 'lb']
  },
  temperature: {
    fromUnit: 'degC',
    toUnit: 'degF',
    allowNegative: true,
    units: ['degC', 'degF', 'K']
  },
  energy: {
    fromUnit: 'kcal',
    toUnit: 'kJ',
    allowNegative: false,
    units: ['J', 'kJ', 'cal', 'kcal', 'Wh', 'kWh', 'BTU', 'eV']
  },
  area: {
    fromUnit: 'm2',
    toUnit: 'km2',
    allowNegative: false,
    units: ['mm2', 'cm2', 'm2', 'hectare', 'km2', 'in2', 'ft2', 'yd2', 'acre', 'mi2']
  },
  speed: {
    fromUnit: 'km/h',
    toUnit: 'm/s',
    allowNegative: false,
    units: ['m/s', 'km/h', 'mi/h', 'ft/s', 'knot']
  },
  time: {
    fromUnit: 'hour',
    toUnit: 'min',
    allowNegative: false,
    units: ['ms', 's', 'min', 'hour', 'day', 'week']
  },
  power: {
    fromUnit: 'kW',
    toUnit: 'hp',
    allowNegative: false,
    units: ['W', 'kW', 'MW', 'hp', 'BTU/hour']
  },
  data: {
    fromUnit: 'GB',
    toUnit: 'GiB',
    allowNegative: false,
    units: ['B', 'kB', 'MB', 'GB', 'TB', 'KiB', 'MiB', 'GiB', 'TiB', 'b', 'kb', 'Mb', 'Gb']
  },
  pressure: {
    fromUnit: 'hPa',
    toUnit: 'atm',
    allowNegative: false,
    units: ['Pa', 'hPa', 'kPa', 'bar', 'atm', 'psi', 'mmHg']
  },
  angle: {
    fromUnit: 'deg',
    toUnit: 'rad',
    allowNegative: true,
    units: ['deg', 'rad', 'grad']
  }
};

export class UnitConverter {
  constructor(categoryKey = 'data') {
    this.category = 'data';
    this.value = '1';
    this.fromUnit = 'GB';
    this.toUnit = 'GiB';
    this.fxData = null;
    this.fxLoading = false;
    this.fxError = false;
    this.setCategory(categoryKey);
  }

  getCategoryMeta() {
    return CONVERTER_CATEGORIES[this.category] || CONVERTER_CATEGORIES.data;
  }

  setCurrencyState({ data = null, loading = false, error = false } = {}) {
    if (data !== null) this.fxData = data;
    this.fxLoading = loading;
    this.fxError = error;
  }

  getAvailableUnits() {
    const meta = this.getCategoryMeta();
    if (this.category === 'currency' && this.fxData && this.fxData.rates) {
      const preferred = DEFAULT_CURRENCIES.filter((code) => code in this.fxData.rates);
      const extras = Object.keys(this.fxData.rates)
        .filter((code) => !preferred.includes(code))
        .sort();
      return [...preferred, ...extras];
    }
    return meta.units;
  }

  setCategory(categoryKey) {
    const meta = CONVERTER_CATEGORIES[categoryKey] || CONVERTER_CATEGORIES.data;
    this.category = CONVERTER_CATEGORIES[categoryKey] ? categoryKey : 'data';
    this.fromUnit = meta.fromUnit;
    this.toUnit = meta.toUnit;
    if (!meta.allowNegative && this.value.startsWith('-')) {
      this.value = this.value.slice(1) || '0';
    }
    if (this.value === '' || this.value === '-') {
      this.value = '1';
    }
  }

  inputDigit(digit) {
    const raw = this.value.replace(/[-.]/g, '');
    if (raw.length >= 15) return;
    if (this.value === '0') {
      this.value = digit;
    } else if (this.value === '-0') {
      this.value = '-' + digit;
    } else {
      this.value += digit;
    }
  }

  handleAction(action) {
    const meta = this.getCategoryMeta();
    if (action === 'ce') {
      this.value = '0';
    } else if (action === 'backspace') {
      const next = this.value.slice(0, -1);
      this.value = next === '' || next === '-' ? '0' : next;
    } else if (action === 'decimal') {
      if (!this.value.includes('.')) {
        this.value += '.';
      }
    } else if (action === 'negate' && meta.allowNegative) {
      if (this.value === '0') return;
      this.value = this.value.startsWith('-') ? this.value.slice(1) : '-' + this.value;
    }
  }

  setUnits(fromUnit, toUnit) {
    this.fromUnit = fromUnit;
    this.toUnit = toUnit;
  }

  swap() {
    const tmp = this.fromUnit;
    this.fromUnit = this.toUnit;
    this.toUnit = tmp;
  }

  getState(lang = 'ja') {
    const fromFormatted = formatNumber(this.value);

    if (this.category === 'currency') {
      if (this.fxLoading && !this.fxData) {
        return { fromFormatted, toFormatted: '…', hint: t('fxLoading', lang) };
      }
      if (!this.fxData) {
        return { fromFormatted, toFormatted: '—', hint: t('fxError', lang) };
      }
      try {
        const result = convertCurrencyValue(this.value, this.fromUnit, this.toUnit, this.fxData);
        const unitRate = getCrossRate(this.fromUnit, this.toUnit, this.fxData);
        if (!result || !unitRate) {
          return { fromFormatted, toFormatted: '—', hint: t('fxError', lang) };
        }
        const toFormatted = formatNumber(formatResultNumber(result));
        const rateStr = formatNumber(formatResultNumber(unitRate));
        const datePart = this.fxData.date ? ` · ${this.fxData.date}` : '';
        const stalePart = this.fxData.stale ? ` ${t('fxStale', lang)}` : '';
        const hint = `1 ${this.fromUnit} = ${rateStr} ${this.toUnit}${datePart} · Frankfurter v2${stalePart}`;
        return { fromFormatted, toFormatted, hint };
      } catch {
        return { fromFormatted, toFormatted: 'Error', hint: '' };
      }
    }

    try {
      const val = math.bignumber(this.value);
      const converted = math.unit(val, this.fromUnit).toNumber(this.toUnit);
      const toFormatted = formatNumber(formatResultNumber(math.bignumber(converted)));
      let hint = '';
      if (this.category === 'data') {
        const isBinary = (u) => u.endsWith('iB');
        if (isBinary(this.fromUnit) !== isBinary(this.toUnit)) {
          hint = t('dataBinaryHint', lang);
        }
      }
      return { fromFormatted, toFormatted, hint };
    } catch {
      return { fromFormatted, toFormatted: 'Error', hint: '' };
    }
  }
}

export { UnitConverter as DataConverter };
