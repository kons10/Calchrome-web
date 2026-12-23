import { math, formatResultNumber, formatNumber } from '../core/math.js';

export const CONVERTER_CATEGORIES = {
  volume: {
    title: 'ボリューム',
    fromUnit: 'L',
    toUnit: 'mL',
    allowNegative: false,
    units: [
      { value: 'mL', label: 'ミリリットル (mL)' },
      { value: 'L', label: 'リットル (L)' },
      { value: 'cm3', label: '立方センチメートル (cm³)' },
      { value: 'm3', label: '立方メートル (m³)' },
      { value: 'tsp', label: '小さじ (tsp)' },
      { value: 'tbsp', label: '大さじ (tbsp)' },
      { value: 'floz', label: '液量オンス (fl oz)' },
      { value: 'cup', label: 'カップ (cup)' },
      { value: 'pt', label: 'パイント (pt)' },
      { value: 'qt', label: 'クォート (qt)' },
      { value: 'gal', label: 'ガロン (gal)' }
    ]
  },
  length: {
    title: '長さ',
    fromUnit: 'm',
    toUnit: 'cm',
    allowNegative: false,
    units: [
      { value: 'mm', label: 'ミリメートル (mm)' },
      { value: 'cm', label: 'センチメートル (cm)' },
      { value: 'm', label: 'メートル (m)' },
      { value: 'km', label: 'キロメートル (km)' },
      { value: 'in', label: 'インチ (in)' },
      { value: 'ft', label: 'フィート (ft)' },
      { value: 'yd', label: 'ヤード (yd)' },
      { value: 'mi', label: 'マイル (mi)' },
      { value: 'nmi', label: '海里 (nmi)' }
    ]
  },
  mass: {
    title: '重量と質量',
    fromUnit: 'kg',
    toUnit: 'g',
    allowNegative: false,
    units: [
      { value: 'mg', label: 'ミリグラム (mg)' },
      { value: 'g', label: 'グラム (g)' },
      { value: 'kg', label: 'キログラム (kg)' },
      { value: 'tonne', label: 'トン (t)' },
      { value: 'oz', label: 'オンス (oz)' },
      { value: 'lb', label: 'ポンド (lb)' }
    ]
  },
  temperature: {
    title: '温度',
    fromUnit: 'degC',
    toUnit: 'degF',
    allowNegative: true,
    units: [
      { value: 'degC', label: '摂氏 (°C)' },
      { value: 'degF', label: '華氏 (°F)' },
      { value: 'K', label: 'ケルビン (K)' }
    ]
  },
  energy: {
    title: 'エネルギー',
    fromUnit: 'kcal',
    toUnit: 'kJ',
    allowNegative: false,
    units: [
      { value: 'J', label: 'ジュール (J)' },
      { value: 'kJ', label: 'キロジュール (kJ)' },
      { value: 'cal', label: 'カロリー (cal)' },
      { value: 'kcal', label: 'キロカロリー (kcal)' },
      { value: 'Wh', label: 'ワット時 (Wh)' },
      { value: 'kWh', label: 'キロワット時 (kWh)' },
      { value: 'BTU', label: '英熱量 (BTU)' },
      { value: 'eV', label: '電子ボルト (eV)' }
    ]
  },
  area: {
    title: '面積',
    fromUnit: 'm2',
    toUnit: 'km2',
    allowNegative: false,
    units: [
      { value: 'mm2', label: '平方ミリメートル (mm²)' },
      { value: 'cm2', label: '平方センチメートル (cm²)' },
      { value: 'm2', label: '平方メートル (m²)' },
      { value: 'hectare', label: 'ヘクタール (ha)' },
      { value: 'km2', label: '平方キロメートル (km²)' },
      { value: 'in2', label: '平方インチ (in²)' },
      { value: 'ft2', label: '平方フィート (ft²)' },
      { value: 'yd2', label: '平方ヤード (yd²)' },
      { value: 'acre', label: 'エーカー (acre)' },
      { value: 'mi2', label: '平方マイル (mi²)' }
    ]
  },
  speed: {
    title: '速度',
    fromUnit: 'km/h',
    toUnit: 'm/s',
    allowNegative: false,
    units: [
      { value: 'm/s', label: 'メートル毎秒 (m/s)' },
      { value: 'km/h', label: 'キロメートル毎時 (km/h)' },
      { value: 'mi/h', label: 'マイル毎時 (mph)' },
      { value: 'ft/s', label: 'フィート毎秒 (ft/s)' },
      { value: 'knot', label: 'ノット (kt)' }
    ]
  },
  time: {
    title: '時間',
    fromUnit: 'hour',
    toUnit: 'min',
    allowNegative: false,
    units: [
      { value: 'ms', label: 'ミリ秒 (ms)' },
      { value: 's', label: '秒 (s)' },
      { value: 'min', label: '分 (min)' },
      { value: 'hour', label: '時間 (h)' },
      { value: 'day', label: '日 (d)' },
      { value: 'week', label: '週 (w)' }
    ]
  },
  power: {
    title: '電力/動力',
    fromUnit: 'kW',
    toUnit: 'hp',
    allowNegative: false,
    units: [
      { value: 'W', label: 'ワット (W)' },
      { value: 'kW', label: 'キロワット (kW)' },
      { value: 'MW', label: 'メガワット (MW)' },
      { value: 'hp', label: '馬力 (hp)' },
      { value: 'BTU/hour', label: 'BTU/時 (BTU/h)' }
    ]
  },
  data: {
    title: 'データ',
    fromUnit: 'GB',
    toUnit: 'GiB',
    allowNegative: false,
    units: [
      { value: 'B', label: 'バイト (B)' },
      { value: 'kB', label: 'キロバイト (kB, 1000進)' },
      { value: 'MB', label: 'メガバイト (MB, 1000進)' },
      { value: 'GB', label: 'ギガバイト (GB, 1000進)' },
      { value: 'TB', label: 'テラバイト (TB, 1000進)' },
      { value: 'KiB', label: 'キビバイト (KiB, 1024進)' },
      { value: 'MiB', label: 'メビバイト (MiB, 1024進)' },
      { value: 'GiB', label: 'ギビバイト (GiB, 1024進)' },
      { value: 'TiB', label: 'テビバイト (TiB, 1024進)' },
      { value: 'b', label: 'ビット (b)' },
      { value: 'kb', label: 'キロビット (kb)' },
      { value: 'Mb', label: 'メガビット (Mb)' },
      { value: 'Gb', label: 'ギガビット (Gb)' }
    ]
  },
  pressure: {
    title: '圧力',
    fromUnit: 'hPa',
    toUnit: 'atm',
    allowNegative: false,
    units: [
      { value: 'Pa', label: 'パスカル (Pa)' },
      { value: 'hPa', label: 'ヘクトパスカル (hPa)' },
      { value: 'kPa', label: 'キロパスカル (kPa)' },
      { value: 'bar', label: 'バール (bar)' },
      { value: 'atm', label: '気圧 (atm)' },
      { value: 'psi', label: 'PSI (psi)' },
      { value: 'mmHg', label: '水銀柱ミリメートル (mmHg)' }
    ]
  },
  angle: {
    title: '角度',
    fromUnit: 'deg',
    toUnit: 'rad',
    allowNegative: true,
    units: [
      { value: 'deg', label: '度 (°)' },
      { value: 'rad', label: 'ラジアン (rad)' },
      { value: 'grad', label: 'グラード (grad)' }
    ]
  }
};

export class UnitConverter {
  constructor(categoryKey = 'data') {
    this.category = 'data';
    this.value = '1';
    this.fromUnit = 'GB';
    this.toUnit = 'GiB';
    this.setCategory(categoryKey);
  }

  getCategoryMeta() {
    return CONVERTER_CATEGORIES[this.category] || CONVERTER_CATEGORIES.data;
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

  getState() {
    const fromFormatted = formatNumber(this.value);
    try {
      const val = math.bignumber(this.value);
      const converted = math.unit(val, this.fromUnit).toNumber(this.toUnit);
      const toFormatted = formatNumber(formatResultNumber(math.bignumber(converted)));
      let hint = '';
      if (this.category === 'data') {
        const isBinary = (u) => u.endsWith('iB');
        if (isBinary(this.fromUnit) !== isBinary(this.toUnit)) {
          hint = '1000進（SI）と 1024進（IEC / Windows 表示相当）を換算中';
        }
      }
      return { fromFormatted, toFormatted, hint };
    } catch {
      return { fromFormatted, toFormatted: 'Error', hint: '' };
    }
  }
}

export { UnitConverter as DataConverter };
