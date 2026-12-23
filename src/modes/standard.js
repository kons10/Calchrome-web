import { math, formatResultNumber, formatNumber, getOperatorSymbol } from '../core/math.js';

export class StandardCalculator {
  constructor({ onChange, onHistoryPush }) {
    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.shouldResetScreen = false;
    this.lastExpression = '';
    this.onChange = onChange;
    this.onHistoryPush = onHistoryPush;
  }

  emit() {
    if (this.onChange) this.onChange(this.getDisplayState());
  }

  getDisplayState() {
    const expression = (this.previousValue && this.operator)
      ? `${formatNumber(this.previousValue)} ${getOperatorSymbol(this.operator)}`
      : this.lastExpression;
    return {
      value: this.currentValue,
      formattedValue: formatNumber(this.currentValue),
      expression
    };
  }

  restore(value, expression = '') {
    this.currentValue = value;
    this.lastExpression = expression;
    this.shouldResetScreen = true;
    this.emit();
  }

  inputNumber(num) {
    if (this.currentValue === 'Error') {
      this.currentValue = num;
      this.lastExpression = '';
      this.shouldResetScreen = false;
      this.emit();
      return;
    }
    if (!this.shouldResetScreen && this.currentValue.replace(/[-.]/g, '').length >= 15) {
      return;
    }
    if (this.shouldResetScreen) {
      this.currentValue = num;
      this.shouldResetScreen = false;
    } else {
      this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
    }
    this.emit();
  }

  inputDecimal() {
    if (this.shouldResetScreen || this.currentValue === 'Error') {
      this.currentValue = '0.';
      this.shouldResetScreen = false;
    } else if (!this.currentValue.includes('.')) {
      this.currentValue += '.';
    }
    this.emit();
  }

  setOperator(op) {
    if (this.currentValue === 'Error') return;
    if (this.operator && !this.shouldResetScreen) {
      this.calculate();
      if (this.currentValue === 'Error') return;
    }
    this.previousValue = this.currentValue;
    this.operator = op;
    this.lastExpression = '';
    this.shouldResetScreen = true;
    this.emit();
  }

  handleAction(action, value) {
    switch (action) {
      case 'clear': this.clear(); break;
      case 'ce': this.clearEntry(); break;
      case 'backspace': this.backspace(); break;
      case 'operator': this.setOperator(value); break;
      case 'equals': this.calculate(); break;
      case 'decimal': this.inputDecimal(); break;
      case 'percent': this.percent(); break;
      case 'negate': this.negate(); break;
      case 'reciprocal':
        this.applyUnary('1/x', (x) => (x.isZero() ? null : math.divide(math.bignumber(1), x)));
        break;
      case 'square':
        this.applyUnary('sqr', (x) => math.multiply(x, x));
        break;
      case 'sqrt':
        this.applyUnary('√', (x) => (x.isNegative() ? null : math.sqrt(x)));
        break;
    }
  }

  applyUnary(label, fn) {
    if (this.currentValue === 'Error') return;
    try {
      const val = math.bignumber(this.currentValue);
      const expr = `${label}(${formatNumber(this.currentValue)}) =`;
      const res = fn(val);
      if (!res) {
        this.currentValue = 'Error';
      } else {
        this.currentValue = formatResultNumber(res);
        if (this.currentValue !== 'Error' && this.onHistoryPush) {
          this.onHistoryPush(expr, this.currentValue);
        }
      }
      this.lastExpression = expr;
      this.shouldResetScreen = true;
    } catch {
      this.currentValue = 'Error';
      this.shouldResetScreen = true;
    }
    this.emit();
  }

  clearEntry() {
    this.currentValue = '0';
    this.shouldResetScreen = false;
    this.emit();
  }

  clear() {
    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.lastExpression = '';
    this.shouldResetScreen = false;
    this.emit();
  }

  backspace() {
    if (this.currentValue === 'Error') {
      this.clear();
      return;
    }
    if (this.shouldResetScreen) return;
    if (this.currentValue.includes('e') || this.currentValue.includes('E')) return;
    const next = this.currentValue.slice(0, -1);
    this.currentValue = (next === '' || next === '-' || next === '-0') ? '0' : next;
    this.emit();
  }

  calculate() {
    if (!this.operator || !this.previousValue) return;
    const expr = `${formatNumber(this.previousValue)} ${getOperatorSymbol(this.operator)} ${formatNumber(this.currentValue)} =`;

    try {
      const prev = math.bignumber(this.previousValue);
      const current = math.bignumber(this.currentValue);
      let result;

      switch (this.operator) {
        case '+': result = math.add(prev, current); break;
        case '-': result = math.subtract(prev, current); break;
        case '*': result = math.multiply(prev, current); break;
        case '/':
          if (current.isZero()) {
            this.currentValue = 'Error';
            this.lastExpression = expr;
            this.previousValue = '';
            this.operator = null;
            this.shouldResetScreen = true;
            this.emit();
            return;
          }
          result = math.divide(prev, current);
          break;
        default:
          return;
      }

      this.currentValue = formatResultNumber(result);
      if (this.currentValue !== 'Error' && this.onHistoryPush) {
        this.onHistoryPush(expr, this.currentValue);
      }
      this.lastExpression = expr;
    } catch {
      this.currentValue = 'Error';
      this.lastExpression = '';
    }

    this.previousValue = '';
    this.operator = null;
    this.shouldResetScreen = true;
    this.emit();
  }

  percent() {
    if (this.currentValue === 'Error') return;
    try {
      const current = math.bignumber(this.currentValue);
      const hundred = math.bignumber(100);
      let result;
      if (this.operator && this.previousValue && (this.operator === '+' || this.operator === '-')) {
        const base = math.bignumber(this.previousValue);
        result = math.multiply(base, math.divide(current, hundred));
      } else {
        result = math.divide(current, hundred);
      }
      this.currentValue = formatResultNumber(result);
    } catch {
      this.currentValue = 'Error';
    }
    this.emit();
  }

  negate() {
    if (this.currentValue === 'Error' || this.currentValue === '0' || this.currentValue === '0.') return;
    this.currentValue = this.currentValue.startsWith('-')
      ? this.currentValue.slice(1)
      : '-' + this.currentValue;
    this.emit();
  }
}
