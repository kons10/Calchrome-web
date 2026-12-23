import { STORAGE_KEYS, loadString, saveString } from './storage.js';

export const SUPPORTED_LANG_SETTINGS = ['system', 'en', 'ja', 'zh-CN', 'zh-TW', 'ko'];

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

const MESSAGES = {
  ja: {
    appTitle: '電卓',
    drawerCalculator: '計算機',
    drawerConverter: 'コンバーター',
    mode_standard: '標準',
    mode_volume: 'ボリューム',
    mode_length: '長さ',
    mode_mass: '重量と質量',
    mode_temperature: '温度',
    mode_energy: 'エネルギー',
    mode_area: '面積',
    mode_speed: '速度',
    mode_time: '時間',
    mode_power: '電力/動力',
    mode_data: 'データ',
    mode_pressure: '圧力',
    mode_angle: '角度',
    mode_settings: '設定',
    tabHistory: '履歴',
    tabMemory: 'メモリ',
    historyEmpty: 'まだ履歴がありません。',
    memoryEmpty: 'メモリには何も保存されていません。',
    convFromLabel: '変換元',
    convToLabel: '変換先',
    dataBinaryHint: '1000進（SI）と 1024進（IEC / Windows 表示相当）を換算中',
    settingsAppearance: '外観',
    settingsThemeTitle: 'アプリ テーマ',
    settingsThemeDesc: '表示するアプリ テーマを選択します',
    themeLight: 'ライト',
    themeDark: 'ダーク',
    themeSystem: 'システム設定を使用する',
    settingsLangTitle: '言語',
    settingsLangDesc: '表示する言語を選択します',
    langSystem: 'システム設定を使用する',
    settingsAbout: 'バージョン情報',
    settingsAppName: '電卓 (Calchrome-web)',
    settingsAppDesc: 'mathjs (BigNumber, 精度 64) · ES モジュール構成',
    settingsGithubLink: 'GitHub でプロジェクトを見る',
    ariaMenuOpen: 'メニューを開く',
    ariaMenuClose: 'メニューを閉じる',
    ariaBack: '戻る',
    ariaHistory: '履歴を表示',
    ariaSwap: '単位を入れ替え',
    ariaClear: '消去'
  },
  en: {
    appTitle: 'Calculator',
    drawerCalculator: 'Calculator',
    drawerConverter: 'Converter',
    mode_standard: 'Standard',
    mode_volume: 'Volume',
    mode_length: 'Length',
    mode_mass: 'Weight and Mass',
    mode_temperature: 'Temperature',
    mode_energy: 'Energy',
    mode_area: 'Area',
    mode_speed: 'Speed',
    mode_time: 'Time',
    mode_power: 'Power',
    mode_data: 'Data',
    mode_pressure: 'Pressure',
    mode_angle: 'Angle',
    mode_settings: 'Settings',
    tabHistory: 'History',
    tabMemory: 'Memory',
    historyEmpty: 'There\'s no history yet.',
    memoryEmpty: 'There\'s nothing saved in memory.',
    convFromLabel: 'From',
    convToLabel: 'To',
    dataBinaryHint: 'Converting between decimal (SI, 1000) and binary (IEC, 1024)',
    settingsAppearance: 'Appearance',
    settingsThemeTitle: 'App theme',
    settingsThemeDesc: 'Select which app theme to display',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'Use system setting',
    settingsLangTitle: 'Language',
    settingsLangDesc: 'Select the display language',
    langSystem: 'Use system setting',
    settingsAbout: 'About',
    settingsAppName: 'Calculator (Calchrome-web)',
    settingsAppDesc: 'mathjs (BigNumber, precision 64) · ES Modules',
    settingsGithubLink: 'View project on GitHub',
    ariaMenuOpen: 'Open menu',
    ariaMenuClose: 'Close menu',
    ariaBack: 'Back',
    ariaHistory: 'Open history',
    ariaSwap: 'Swap units',
    ariaClear: 'Clear'
  },
  'zh-CN': {
    appTitle: '计算器',
    drawerCalculator: '计算器',
    drawerConverter: '转换器',
    mode_standard: '标准',
    mode_volume: '体积',
    mode_length: '长度',
    mode_mass: '重量和质量',
    mode_temperature: '温度',
    mode_energy: '能量',
    mode_area: '面积',
    mode_speed: '速度',
    mode_time: '时间',
    mode_power: '功率',
    mode_data: '数据',
    mode_pressure: '压力',
    mode_angle: '角度',
    mode_settings: '设置',
    tabHistory: '历史记录',
    tabMemory: '记忆',
    historyEmpty: '尚无历史记录。',
    memoryEmpty: '内存中没有保存任何内容。',
    convFromLabel: '转换前',
    convToLabel: '转换后',
    dataBinaryHint: '正在十进制 (SI, 1000) 与二进制 (IEC, 1024) 之间换算',
    settingsAppearance: '外观',
    settingsThemeTitle: '应用主题',
    settingsThemeDesc: '选择要显示的应用主题',
    themeLight: '浅色',
    themeDark: '深色',
    themeSystem: '使用系统设置',
    settingsLangTitle: '语言',
    settingsLangDesc: '选择界面显示语言',
    langSystem: '使用系统设置',
    settingsAbout: '关于',
    settingsAppName: '计算器 (Calchrome-web)',
    settingsAppDesc: 'mathjs (BigNumber, 精度 64) · ES 模块',
    settingsGithubLink: '在 GitHub 上查看项目',
    ariaMenuOpen: '打开菜单',
    ariaMenuClose: '关闭菜单',
    ariaBack: '返回',
    ariaHistory: '显示历史记录',
    ariaSwap: '交换单位',
    ariaClear: '清除'
  },
  'zh-TW': {
    appTitle: '小算盤',
    drawerCalculator: '計算機',
    drawerConverter: '轉換器',
    mode_standard: '標準',
    mode_volume: '體積',
    mode_length: '長度',
    mode_mass: '重量與質量',
    mode_temperature: '溫度',
    mode_energy: '能量',
    mode_area: '面積',
    mode_speed: '速度',
    mode_time: '時間',
    mode_power: '功率',
    mode_data: '資料',
    mode_pressure: '壓力',
    mode_angle: '角度',
    mode_settings: '設定',
    tabHistory: '歷程記錄',
    tabMemory: '記憶',
    historyEmpty: '目前沒有歷程記錄。',
    memoryEmpty: '記憶體中沒有儲存任何內容。',
    convFromLabel: '轉換前',
    convToLabel: '轉換後',
    dataBinaryHint: '正在十進位 (SI, 1000) 與二進位 (IEC, 1024) 之間換算',
    settingsAppearance: '外觀',
    settingsThemeTitle: '應用程式佈景主題',
    settingsThemeDesc: '選取要顯示的應用程式佈景主題',
    themeLight: '淺色',
    themeDark: '深色',
    themeSystem: '使用系統設定',
    settingsLangTitle: '語言',
    settingsLangDesc: '選取介面顯示語言',
    langSystem: '使用系統設定',
    settingsAbout: '關於',
    settingsAppName: '小算盤 (Calchrome-web)',
    settingsAppDesc: 'mathjs (BigNumber, 精度 64) · ES 模組',
    settingsGithubLink: '在 GitHub 上檢視專案',
    ariaMenuOpen: '開啟選單',
    ariaMenuClose: '關閉選單',
    ariaBack: '返回',
    ariaHistory: '顯示歷程記錄',
    ariaSwap: '交換單位',
    ariaClear: '清除'
  },
  ko: {
    appTitle: '계산기',
    drawerCalculator: '계산기',
    drawerConverter: '변환기',
    mode_standard: '표준',
    mode_volume: '부피',
    mode_length: '길이',
    mode_mass: '무게 및 질량',
    mode_temperature: '온도',
    mode_energy: '에너지',
    mode_area: '넓이',
    mode_speed: '속도',
    mode_time: '시간',
    mode_power: '전력/동력',
    mode_data: '데이터',
    mode_pressure: '압력',
    mode_angle: '각도',
    mode_settings: '설정',
    tabHistory: '기록',
    tabMemory: '메모리',
    historyEmpty: '아직 기록이 없습니다.',
    memoryEmpty: '메모리에 저장된 항목이 없습니다.',
    convFromLabel: '변환 전',
    convToLabel: '변환 후',
    dataBinaryHint: '10진 (SI, 1000)과 2진 (IEC, 1024) 단위를 변환 중',
    settingsAppearance: '모양',
    settingsThemeTitle: '앱 테마',
    settingsThemeDesc: '표시할 앱 테마를 선택하세요',
    themeLight: '밝게',
    themeDark: '어둡게',
    themeSystem: '시스템 설정 사용',
    settingsLangTitle: '언어',
    settingsLangDesc: '표시할 언어를 선택하세요',
    langSystem: '시스템 설정 사용',
    settingsAbout: '정보',
    settingsAppName: '계산기 (Calchrome-web)',
    settingsAppDesc: 'mathjs (BigNumber, 정밀도 64) · ES 모듈',
    settingsGithubLink: 'GitHub에서 프로젝트 보기',
    ariaMenuOpen: '메뉴 열기',
    ariaMenuClose: '메뉴 닫기',
    ariaBack: '뒤로',
    ariaHistory: '기록 보기',
    ariaSwap: '단위 바꾸기',
    ariaClear: '지우기'
  }
};

export function t(key, lang = 'ja') {
  const dict = MESSAGES[lang] || MESSAGES.en;
  return dict[key] ?? MESSAGES.en[key] ?? key;
}

const UNIT_NAMES = {
  mL: { ja: 'ミリリットル (mL)', en: 'Milliliters (mL)', 'zh-CN': '毫升 (mL)', 'zh-TW': '毫升 (mL)', ko: '밀리리터 (mL)' },
  L: { ja: 'リットル (L)', en: 'Liters (L)', 'zh-CN': '升 (L)', 'zh-TW': '公升 (L)', ko: '리터 (L)' },
  cm3: { ja: '立方センチメートル (cm³)', en: 'Cubic centimeters (cm³)', 'zh-CN': '立方厘米 (cm³)', 'zh-TW': '立方公分 (cm³)', ko: '세제곱센티미터 (cm³)' },
  m3: { ja: '立方メートル (m³)', en: 'Cubic meters (m³)', 'zh-CN': '立方米 (m³)', 'zh-TW': '立方公尺 (m³)', ko: '세제곱미터 (m³)' },
  tsp: { ja: '小さじ (tsp)', en: 'Teaspoons (tsp)', 'zh-CN': '茶匙 (tsp)', 'zh-TW': '茶匙 (tsp)', ko: '작은술 (tsp)' },
  tbsp: { ja: '大さじ (tbsp)', en: 'Tablespoons (tbsp)', 'zh-CN': '汤匙 (tbsp)', 'zh-TW': '湯匙 (tbsp)', ko: '큰술 (tbsp)' },
  floz: { ja: '液量オンス (fl oz)', en: 'Fluid ounces (fl oz)', 'zh-CN': '液盎司 (fl oz)', 'zh-TW': '液盎司 (fl oz)', ko: '액량 온스 (fl oz)' },
  cup: { ja: 'カップ (cup)', en: 'Cups (cup)', 'zh-CN': '杯 (cup)', 'zh-TW': '杯 (cup)', ko: '컵 (cup)' },
  pt: { ja: 'パイント (pt)', en: 'Pints (pt)', 'zh-CN': '品脱 (pt)', 'zh-TW': '品脫 (pt)', ko: '파인트 (pt)' },
  qt: { ja: 'クォート (qt)', en: 'Quarts (qt)', 'zh-CN': '夸脱 (qt)', 'zh-TW': '夸脫 (qt)', ko: '쿼트 (qt)' },
  gal: { ja: 'ガロン (gal)', en: 'Gallons (gal)', 'zh-CN': '加仑 (gal)', 'zh-TW': '加侖 (gal)', ko: '갤런 (gal)' },

  mm: { ja: 'ミリメートル (mm)', en: 'Millimeters (mm)', 'zh-CN': '毫米 (mm)', 'zh-TW': '公釐 (mm)', ko: '밀리미터 (mm)' },
  cm: { ja: 'センチメートル (cm)', en: 'Centimeters (cm)', 'zh-CN': '厘米 (cm)', 'zh-TW': '公分 (cm)', ko: '센티미터 (cm)' },
  m: { ja: 'メートル (m)', en: 'Meters (m)', 'zh-CN': '米 (m)', 'zh-TW': '公尺 (m)', ko: '미터 (m)' },
  km: { ja: 'キロメートル (km)', en: 'Kilometers (km)', 'zh-CN': '千米 (km)', 'zh-TW': '公里 (km)', ko: '킬로미터 (km)' },
  in: { ja: 'インチ (in)', en: 'Inches (in)', 'zh-CN': '英寸 (in)', 'zh-TW': '英吋 (in)', ko: '인치 (in)' },
  ft: { ja: 'フィート (ft)', en: 'Feet (ft)', 'zh-CN': '英尺 (ft)', 'zh-TW': '英呎 (ft)', ko: '피트 (ft)' },
  yd: { ja: 'ヤード (yd)', en: 'Yards (yd)', 'zh-CN': '码 (yd)', 'zh-TW': '碼 (yd)', ko: '야드 (yd)' },
  mi: { ja: 'マイル (mi)', en: 'Miles (mi)', 'zh-CN': '英里 (mi)', 'zh-TW': '英哩 (mi)', ko: '마일 (mi)' },
  nmi: { ja: '海里 (nmi)', en: 'Nautical miles (nmi)', 'zh-CN': '海里 (nmi)', 'zh-TW': '海浬 (nmi)', ko: '해리 (nmi)' },

  mg: { ja: 'ミリグラム (mg)', en: 'Milligrams (mg)', 'zh-CN': '毫克 (mg)', 'zh-TW': '毫克 (mg)', ko: '밀리그램 (mg)' },
  g: { ja: 'グラム (g)', en: 'Grams (g)', 'zh-CN': '克 (g)', 'zh-TW': '公克 (g)', ko: '그램 (g)' },
  kg: { ja: 'キログラム (kg)', en: 'Kilograms (kg)', 'zh-CN': '千克 (kg)', 'zh-TW': '公斤 (kg)', ko: '킬로그램 (kg)' },
  tonne: { ja: 'トン (t)', en: 'Metric tons (t)', 'zh-CN': '公吨 (t)', 'zh-TW': '公噸 (t)', ko: '톤 (t)' },
  oz: { ja: 'オンス (oz)', en: 'Ounces (oz)', 'zh-CN': '盎司 (oz)', 'zh-TW': '盎司 (oz)', ko: '온스 (oz)' },
  lb: { ja: 'ポンド (lb)', en: 'Pounds (lb)', 'zh-CN': '磅 (lb)', 'zh-TW': '磅 (lb)', ko: '파운드 (lb)' },

  degC: { ja: '摂氏 (°C)', en: 'Celsius (°C)', 'zh-CN': '摄氏度 (°C)', 'zh-TW': '攝氏 (°C)', ko: '섭씨 (°C)' },
  degF: { ja: '華氏 (°F)', en: 'Fahrenheit (°F)', 'zh-CN': '华氏度 (°F)', 'zh-TW': '華氏 (°F)', ko: '화씨 (°F)' },
  K: { ja: 'ケルビン (K)', en: 'Kelvin (K)', 'zh-CN': '开尔文 (K)', 'zh-TW': '克爾文 (K)', ko: '켈빈 (K)' },

  J: { ja: 'ジュール (J)', en: 'Joules (J)', 'zh-CN': '焦耳 (J)', 'zh-TW': '焦耳 (J)', ko: '줄 (J)' },
  kJ: { ja: 'キロジュール (kJ)', en: 'Kilojoules (kJ)', 'zh-CN': '千焦 (kJ)', 'zh-TW': '千焦 (kJ)', ko: '킬로줄 (kJ)' },
  cal: { ja: 'カロリー (cal)', en: 'Calories (cal)', 'zh-CN': '卡路里 (cal)', 'zh-TW': '卡路里 (cal)', ko: '칼로리 (cal)' },
  kcal: { ja: 'キロカロリー (kcal)', en: 'Kilocalories (kcal)', 'zh-CN': '千卡 (kcal)', 'zh-TW': '大卡 (kcal)', ko: '킬로칼로리 (kcal)' },
  Wh: { ja: 'ワット時 (Wh)', en: 'Watt-hours (Wh)', 'zh-CN': '瓦时 (Wh)', 'zh-TW': '瓦時 (Wh)', ko: '와트시 (Wh)' },
  kWh: { ja: 'キロワット時 (kWh)', en: 'Kilowatt-hours (kWh)', 'zh-CN': '千瓦时 (kWh)', 'zh-TW': '千瓦時 (kWh)', ko: '킬로와트시 (kWh)' },
  BTU: { ja: '英熱量 (BTU)', en: 'British thermal units (BTU)', 'zh-CN': '英热单位 (BTU)', 'zh-TW': '英熱單位 (BTU)', ko: 'BTU' },
  eV: { ja: '電子ボルト (eV)', en: 'Electron-volts (eV)', 'zh-CN': '电子伏特 (eV)', 'zh-TW': '電子伏特 (eV)', ko: '전자볼트 (eV)' },

  mm2: { ja: '平方ミリメートル (mm²)', en: 'Square millimeters (mm²)', 'zh-CN': '平方毫米 (mm²)', 'zh-TW': '平方公釐 (mm²)', ko: '제곱밀리미터 (mm²)' },
  cm2: { ja: '平方センチメートル (cm²)', en: 'Square centimeters (cm²)', 'zh-CN': '平方厘米 (cm²)', 'zh-TW': '平方公分 (cm²)', ko: '제곱센티미터 (cm²)' },
  m2: { ja: '平方メートル (m²)', en: 'Square meters (m²)', 'zh-CN': '平方米 (m²)', 'zh-TW': '平方公尺 (m²)', ko: '제곱미터 (m²)' },
  hectare: { ja: 'ヘクタール (ha)', en: 'Hectares (ha)', 'zh-CN': '公顷 (ha)', 'zh-TW': '公頃 (ha)', ko: '헥타르 (ha)' },
  km2: { ja: '平方キロメートル (km²)', en: 'Square kilometers (km²)', 'zh-CN': '平方公里 (km²)', 'zh-TW': '平方公里 (km²)', ko: '제곱킬로미터 (km²)' },
  in2: { ja: '平方インチ (in²)', en: 'Square inches (in²)', 'zh-CN': '平方英寸 (in²)', 'zh-TW': '平方英吋 (in²)', ko: '제곱인치 (in²)' },
  ft2: { ja: '平方フィート (ft²)', en: 'Square feet (ft²)', 'zh-CN': '平方英尺 (ft²)', 'zh-TW': '平方英呎 (ft²)', ko: '제곱피트 (ft²)' },
  yd2: { ja: '平方ヤード (yd²)', en: 'Square yards (yd²)', 'zh-CN': '平方码 (yd²)', 'zh-TW': '平方碼 (yd²)', ko: '제곱야드 (yd²)' },
  acre: { ja: 'エーカー (acre)', en: 'Acres (acre)', 'zh-CN': '英亩 (acre)', 'zh-TW': '英畝 (acre)', ko: '에이커 (acre)' },
  mi2: { ja: '平方マイル (mi²)', en: 'Square miles (mi²)', 'zh-CN': '平方英里 (mi²)', 'zh-TW': '平方英哩 (mi²)', ko: '제곱마일 (mi²)' },

  'm/s': { ja: 'メートル毎秒 (m/s)', en: 'Meters per second (m/s)', 'zh-CN': '米/秒 (m/s)', 'zh-TW': '公尺/秒 (m/s)', ko: '초속 미터 (m/s)' },
  'km/h': { ja: 'キロメートル毎時 (km/h)', en: 'Kilometers per hour (km/h)', 'zh-CN': '千米/时 (km/h)', 'zh-TW': '公里/時 (km/h)', ko: '시속 킬로미터 (km/h)' },
  'mi/h': { ja: 'マイル毎時 (mph)', en: 'Miles per hour (mph)', 'zh-CN': '英里/时 (mph)', 'zh-TW': '英哩/時 (mph)', ko: '시속 마일 (mph)' },
  'ft/s': { ja: 'フィート毎秒 (ft/s)', en: 'Feet per second (ft/s)', 'zh-CN': '英尺/秒 (ft/s)', 'zh-TW': '英呎/秒 (ft/s)', ko: '초속 피트 (ft/s)' },
  knot: { ja: 'ノット (kt)', en: 'Knots (kt)', 'zh-CN': '节 (kt)', 'zh-TW': '節 (kt)', ko: '노트 (kt)' },

  ms: { ja: 'ミリ秒 (ms)', en: 'Milliseconds (ms)', 'zh-CN': '毫秒 (ms)', 'zh-TW': '毫秒 (ms)', ko: '밀리초 (ms)' },
  s: { ja: '秒 (s)', en: 'Seconds (s)', 'zh-CN': '秒 (s)', 'zh-TW': '秒 (s)', ko: '초 (s)' },
  min: { ja: '分 (min)', en: 'Minutes (min)', 'zh-CN': '分钟 (min)', 'zh-TW': '分鐘 (min)', ko: '분 (min)' },
  hour: { ja: '時間 (h)', en: 'Hours (h)', 'zh-CN': '小时 (h)', 'zh-TW': '小時 (h)', ko: '시간 (h)' },
  day: { ja: '日 (d)', en: 'Days (d)', 'zh-CN': '天 (d)', 'zh-TW': '天 (d)', ko: '일 (d)' },
  week: { ja: '週 (w)', en: 'Weeks (w)', 'zh-CN': '周 (w)', 'zh-TW': '週 (w)', ko: '주 (w)' },

  W: { ja: 'ワット (W)', en: 'Watts (W)', 'zh-CN': '瓦特 (W)', 'zh-TW': '瓦特 (W)', ko: '와트 (W)' },
  kW: { ja: 'キロワット (kW)', en: 'Kilowatts (kW)', 'zh-CN': '千瓦 (kW)', 'zh-TW': '千瓦 (kW)', ko: '킬로와트 (kW)' },
  MW: { ja: 'メガワット (MW)', en: 'Megawatts (MW)', 'zh-CN': '兆瓦 (MW)', 'zh-TW': '百萬瓦 (MW)', ko: '메가와트 (MW)' },
  hp: { ja: '馬力 (hp)', en: 'Horsepower (hp)', 'zh-CN': '马力 (hp)', 'zh-TW': '馬力 (hp)', ko: '마력 (hp)' },
  'BTU/hour': { ja: 'BTU/時 (BTU/h)', en: 'BTU per hour (BTU/h)', 'zh-CN': 'BTU/小时 (BTU/h)', 'zh-TW': 'BTU/小時 (BTU/h)', ko: 'BTU/시간 (BTU/h)' },

  B: { ja: 'バイト (B)', en: 'Bytes (B)', 'zh-CN': '字节 (B)', 'zh-TW': '位元組 (B)', ko: '바이트 (B)' },
  kB: { ja: 'キロバイト (kB, 1000進)', en: 'Kilobytes (kB, 1000)', 'zh-CN': '千字节 (kB, 1000)', 'zh-TW': '千位元組 (kB, 1000)', ko: '킬로바이트 (kB, 1000)' },
  MB: { ja: 'メガバイト (MB, 1000進)', en: 'Megabytes (MB, 1000)', 'zh-CN': '兆字节 (MB, 1000)', 'zh-TW': '百萬位元組 (MB, 1000)', ko: '메가바이트 (MB, 1000)' },
  GB: { ja: 'ギガバイト (GB, 1000進)', en: 'Gigabytes (GB, 1000)', 'zh-CN': '吉字节 (GB, 1000)', 'zh-TW': '十億位元組 (GB, 1000)', ko: '기가바이트 (GB, 1000)' },
  TB: { ja: 'テラバイト (TB, 1000進)', en: 'Terabytes (TB, 1000)', 'zh-CN': '太字节 (TB, 1000)', 'zh-TW': '兆位元組 (TB, 1000)', ko: '테라바이트 (TB, 1000)' },
  KiB: { ja: 'キビバイト (KiB, 1024進)', en: 'Kibibytes (KiB, 1024)', 'zh-CN': 'KiB (1024)', 'zh-TW': 'KiB (1024)', ko: '키비바이트 (KiB, 1024)' },
  MiB: { ja: 'メビバイト (MiB, 1024進)', en: 'Mebibytes (MiB, 1024)', 'zh-CN': 'MiB (1024)', 'zh-TW': 'MiB (1024)', ko: '메비바이트 (MiB, 1024)' },
  GiB: { ja: 'ギビバイト (GiB, 1024進)', en: 'Gibibytes (GiB, 1024)', 'zh-CN': 'GiB (1024)', 'zh-TW': 'GiB (1024)', ko: '기비바이트 (GiB, 1024)' },
  TiB: { ja: 'テビバイト (TiB, 1024進)', en: 'Tebibytes (TiB, 1024)', 'zh-CN': 'TiB (1024)', 'zh-TW': 'TiB (1024)', ko: '테비바이트 (TiB, 1024)' },
  b: { ja: 'ビット (b)', en: 'Bits (b)', 'zh-CN': '比特 (b)', 'zh-TW': '位元 (b)', ko: '비트 (b)' },
  kb: { ja: 'キロビット (kb)', en: 'Kilobits (kb)', 'zh-CN': '千比特 (kb)', 'zh-TW': '千位元 (kb)', ko: '킬로비트 (kb)' },
  Mb: { ja: 'メガビット (Mb)', en: 'Megabits (Mb)', 'zh-CN': '兆比特 (Mb)', 'zh-TW': '百萬位元 (Mb)', ko: '메가비트 (Mb)' },
  Gb: { ja: 'ギガビット (Gb)', en: 'Gigabits (Gb)', 'zh-CN': '吉比特 (Gb)', 'zh-TW': '十億位元 (Gb)', ko: '기가비트 (Gb)' },

  Pa: { ja: 'パスカル (Pa)', en: 'Pascals (Pa)', 'zh-CN': '帕斯卡 (Pa)', 'zh-TW': '帕斯卡 (Pa)', ko: '파스칼 (Pa)' },
  hPa: { ja: 'ヘクトパスカル (hPa)', en: 'Hectopascals (hPa)', 'zh-CN': '百帕 (hPa)', 'zh-TW': '百帕 (hPa)', ko: '헥토파스칼 (hPa)' },
  kPa: { ja: 'キロパスカル (kPa)', en: 'Kilopascals (kPa)', 'zh-CN': '千帕 (kPa)', 'zh-TW': '千帕 (kPa)', ko: '킬로파스칼 (kPa)' },
  bar: { ja: 'バール (bar)', en: 'Bars (bar)', 'zh-CN': '巴 (bar)', 'zh-TW': '巴 (bar)', ko: '바 (bar)' },
  atm: { ja: '気圧 (atm)', en: 'Atmospheres (atm)', 'zh-CN': '标准大气压 (atm)', 'zh-TW': '大氣壓 (atm)', ko: '기압 (atm)' },
  psi: { ja: 'PSI (psi)', en: 'PSI (psi)', 'zh-CN': 'PSI (psi)', 'zh-TW': 'PSI (psi)', ko: 'PSI (psi)' },
  mmHg: { ja: '水銀柱ミリメートル (mmHg)', en: 'mmHg', 'zh-CN': '毫米汞柱 (mmHg)', 'zh-TW': '毫米汞柱 (mmHg)', ko: 'mmHg' },

  deg: { ja: '度 (°)', en: 'Degrees (°)', 'zh-CN': '度 (°)', 'zh-TW': '度 (°)', ko: '도 (°)' },
  rad: { ja: 'ラジアン (rad)', en: 'Radians (rad)', 'zh-CN': '弧度 (rad)', 'zh-TW': '弳度 (rad)', ko: '라디안 (rad)' },
  grad: { ja: 'グラード (grad)', en: 'Gradians (grad)', 'zh-CN': '百分度 (grad)', 'zh-TW': '百分度 (grad)', ko: '그라디안 (grad)' }
};

export function getUnitLabel(unitValue, lang = 'ja') {
  const entry = UNIT_NAMES[unitValue];
  if (!entry) return unitValue;
  return entry[lang] || entry.en || unitValue;
}
