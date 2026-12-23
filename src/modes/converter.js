import { math, formatResultNumber, formatNumber } from '../core/math.js';

export class DataConverter {
  constructor({ fromUnit = 'GB', toUnit = 'GiB' } = {}) {
    this.value = '1';
    this.fromUnit = fromUnit;
    this.toUnit = toUnit;
  }

  inputDigit(digit) {
    if (this.value.replace(/[.]/g, '').length >= 15) return;
    this.value = this.value === '0' ? digit : this.value + digit;
  }

  handleAction(action) {
    if (action === 'ce') {
      this.value = '0';
    } else if (action === 'backspace') {
      const next = this.value.slice(0, -1);
      this.value = next === '' ? '0' : next;
    } else if (action === 'decimal') {
      if (!this.value.includes('.')) {
        this.value += '.';
      }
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

  getState() {
    const fromFormatted = formatNumber(this.value);
    try {
      const val = math.bignumber(this.value);
      const converted = math.unit(val, this.fromUnit).toNumber(this.toUnit);
      const toFormatted = formatNumber(formatResultNumber(math.bignumber(converted)));
      const isBinary = (u) => u.endsWith('iB');
      const hint = isBinary(this.fromUnit) !== isBinary(this.toUnit)
        ? '1000進（SI）と 1024進（IEC / Windows 表示相当）を換算中'
        : '';
      return { fromFormatted, toFormatted, hint };
    } catch {
      return { fromFormatted, toFormatted: 'Error', hint: '' };
    }
  }
}
