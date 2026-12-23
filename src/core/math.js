import { create, all } from 'https://esm.sh/mathjs';

export const math = create(all, {
  number: 'BigNumber',
  precision: 64
});

export function formatResultNumber(result) {
  if (!result || !result.isFinite || !result.isFinite()) return 'Error';
  if (result.isZero()) return '0';
  return math.format(result, {
    precision: 12,
    lowerExp: -9,
    upperExp: 12
  });
}

export function formatNumber(num) {
  if (num === 'Error' || num === '-' || num === '') return num;
  if (num.includes('e') || num.includes('E')) return num;
  const parts = num.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

export function getOperatorSymbol(op) {
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  return symbols[op] || op;
}
