import { math, formatResultNumber } from './core/math.js';
import { STORAGE_KEYS, loadArray, saveArray } from './core/storage.js';
import { resolveLang, t, getUnitLabel } from './core/i18n.js';
import { fetchFrankfurterRates } from './core/currency.js';
import { syncOfflineOnBoot } from './core/offline.js';
import { StandardCalculator } from './modes/standard.js';
import { CONVERTER_CATEGORIES, UnitConverter } from './modes/converter.js';
import { SettingsView } from './modes/settings.js';
import { renderPanel } from './ui/history-panel.js';

function resolveParentOrigin() {
  if (document.referrer) {
    try {
      const origin = new URL(document.referrer).origin;
      if (origin && origin !== 'null') return origin;
    } catch {
      // 無効な referrer は無視
    }
  }
  return window.location.origin && window.location.origin !== 'null'
    ? window.location.origin
    : null;
}

class CalculatorApp {
  constructor() {
    this.mode = 'standard';
    this.lastMode = 'standard';
    this.activePanelTab = 'history';
    this.lang = resolveLang();
    this.history = loadArray(STORAGE_KEYS.history);
    this.memory = loadArray(STORAGE_KEYS.memory);
    this.parentOrigin = resolveParentOrigin();

    // DOM 参照
    this.workspace = document.getElementById('workspace');
    this.modeTitle = document.getElementById('mode-title');
    this.expressionEl = document.getElementById('expression');
    this.resultEl = document.getElementById('result');
    this.drawer = document.getElementById('drawer');
    this.menuToggle = document.getElementById('menu-toggle');
    this.drawerBackdrop = document.getElementById('drawer-backdrop');
    this.drawerItems = this.drawer.querySelectorAll('md-list-item[data-mode]');
    this.sidePanel = document.getElementById('side-panel');
    this.panelBackdrop = document.getElementById('panel-backdrop');
    this.panelTabs = document.getElementById('panel-tabs');
    this.panelBody = document.getElementById('panel-body');
    this.panelClear = document.getElementById('panel-clear');
    this.historyToggle = document.getElementById('history-toggle');
    this.btnMc = document.getElementById('btn-mc');
    this.btnMr = document.getElementById('btn-mr');
    this.btnMview = document.getElementById('btn-mview');
    this.convFromEl = document.getElementById('conv-from-value');
    this.convToEl = document.getElementById('conv-to-value');
    this.convFromUnit = document.getElementById('conv-from-unit');
    this.convToUnit = document.getElementById('conv-to-unit');
    this.convHint = document.getElementById('conv-hint');
    this.convSwap = document.getElementById('conv-swap');
    this.convNegate = document.getElementById('conv-negate');

    this.calc = new StandardCalculator({
      onChange: (state) => this.updateDisplay(state),
      onHistoryPush: (expression, result) => this.pushHistory(expression, result)
    });
    this.converter = new UnitConverter('data');
    this.settings = new SettingsView({
      onLangChange: (resolvedLang) => {
        this.lang = resolvedLang;
        this.applyLanguage();
      }
    });

    this.bindEvents();
    this.applyLanguage();
    this.updateDisplay(this.calc.getDisplayState());
    this.updateMemoryButtons();
    syncOfflineOnBoot();
  }

  isConverterMode(mode = this.mode) {
    return Object.prototype.hasOwnProperty.call(CONVERTER_CATEGORIES, mode);
  }

  async ensureCurrencyRates(force = false) {
    this.converter.setCurrencyState({ loading: true, error: false });
    this.updateConverter();
    try {
      const data = await fetchFrankfurterRates({ base: 'USD', force });
      this.converter.setCurrencyState({ data, loading: false, error: false });
      if (this.mode === 'currency') {
        this.populateConverterUnits();
      }
    } catch {
      this.converter.setCurrencyState({ loading: false, error: true });
    }
    this.updateConverter();
  }

  applyLanguage() {
    document.documentElement.lang = this.lang;
    document.title = t('appTitle', this.lang);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = t(key, this.lang);
      }
    });

    this.settings.updateLanguage(this.lang);
    this.convFromUnit.label = t('convFromLabel', this.lang);
    this.convToUnit.label = t('convToLabel', this.lang);
    this.historyToggle.setAttribute('aria-label', t('ariaHistory', this.lang));
    this.convSwap.setAttribute('aria-label', t('ariaSwap', this.lang));
    this.panelClear.setAttribute('aria-label', t('ariaClear', this.lang));

    if (this.mode === 'settings') {
      this.menuToggle.setAttribute('aria-label', t('ariaBack', this.lang));
    } else {
      const isOpen = this.drawer.hasAttribute('open');
      this.menuToggle.setAttribute('aria-label', t(isOpen ? 'ariaMenuClose' : 'ariaMenuOpen', this.lang));
    }

    this.modeTitle.textContent = t(`mode_${this.mode}`, this.lang);
    this.populateConverterUnits();
    this.refreshPanel();
    this.updateConverter();
  }

  populateConverterUnits() {
    const meta = this.converter.getCategoryMeta();
    const units = this.converter.getAvailableUnits();
    const fill = (selectEl, selectedValue) => {
      selectEl.innerHTML = '';
      for (const unitValue of units) {
        const option = document.createElement('md-select-option');
        option.value = unitValue;
        if (unitValue === selectedValue) {
          option.setAttribute('selected', '');
        }
        const headline = document.createElement('div');
        headline.setAttribute('slot', 'headline');
        headline.textContent = getUnitLabel(unitValue, this.lang);
        option.appendChild(headline);
        selectEl.appendChild(option);
      }
      selectEl.value = selectedValue;
    };

    fill(this.convFromUnit, this.converter.fromUnit);
    fill(this.convToUnit, this.converter.toUnit);
    if (this.convNegate) {
      this.convNegate.disabled = !meta.allowNegative;
    }
  }

  bindEvents() {
    this.menuToggle.addEventListener('click', () => {
      if (this.mode === 'settings') {
        this.switchMode(this.lastMode);
        return;
      }
      this.setDrawerOpen(!this.drawer.hasAttribute('open'));
    });
    this.drawerBackdrop.addEventListener('click', () => this.setDrawerOpen(false));

    this.drawerItems.forEach((item) => {
      item.addEventListener('click', () => {
        this.switchMode(item.getAttribute('data-mode'));
        this.setDrawerOpen(false);
      });
    });

    this.historyToggle.addEventListener('click', () => {
      this.activePanelTab = 'history';
      this.panelTabs.activeTabIndex = 0;
      this.refreshPanel();
      this.setPanelOpen(true);
    });
    this.panelBackdrop.addEventListener('click', () => this.setPanelOpen(false));

    this.panelTabs.addEventListener('change', () => {
      this.activePanelTab = this.panelTabs.activeTabIndex === 0 ? 'history' : 'memory';
      this.refreshPanel();
    });

    this.panelClear.addEventListener('click', () => {
      if (this.activePanelTab === 'history') {
        this.history = [];
        saveArray(STORAGE_KEYS.history, this.history);
      } else {
        this.memory = [];
        saveArray(STORAGE_KEYS.memory, this.memory);
        this.updateMemoryButtons();
      }
      this.refreshPanel();
    });

    document.querySelectorAll('[data-mem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handleMemory(btn.getAttribute('data-mem'));
      });
    });

    document.querySelectorAll('#view-standard [data-action], #view-standard [data-value]').forEach((button) => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const action = button.getAttribute('data-action');
        const value = button.getAttribute('data-value');
        if (action) {
          this.calc.handleAction(action, value);
        } else if (value !== null) {
          this.calc.inputNumber(value);
        }
      });
    });

    document.querySelectorAll('#view-converter [data-conv-action], #view-converter [data-conv-value]').forEach((button) => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const action = button.getAttribute('data-conv-action');
        const value = button.getAttribute('data-conv-value');
        if (action) {
          this.converter.handleAction(action);
        } else if (value !== null) {
          this.converter.inputDigit(value);
        }
        this.updateConverter();
      });
    });

    this.convFromUnit.addEventListener('change', () => {
      this.converter.setUnits(this.convFromUnit.value || this.converter.fromUnit, this.converter.toUnit);
      this.updateConverter();
    });
    this.convToUnit.addEventListener('change', () => {
      this.converter.setUnits(this.converter.fromUnit, this.convToUnit.value || this.converter.toUnit);
      this.updateConverter();
    });
    this.convSwap.addEventListener('click', () => {
      this.converter.swap();
      this.convFromUnit.value = this.converter.fromUnit;
      this.convToUnit.value = this.converter.toUnit;
      this.updateConverter();
    });

    document.addEventListener('keydown', (e) => this.handleKeyPress(e));

    window.addEventListener('message', (event) => {
      if (this.parentOrigin && event.origin !== this.parentOrigin) return;
      if (event.data && event.data.type === 'calculator') {
        console.log('Received message:', event.data);
      }
    });
  }

  setDrawerOpen(isOpen) {
    if (isOpen) {
      this.drawer.setAttribute('open', '');
    } else {
      this.drawer.removeAttribute('open');
    }
    if (this.mode === 'settings') return;
    const icon = this.menuToggle.querySelector('md-icon');
    if (icon) icon.textContent = isOpen ? 'menu_open' : 'menu';
    this.menuToggle.setAttribute('aria-label', t(isOpen ? 'ariaMenuClose' : 'ariaMenuOpen', this.lang));
  }

  setPanelOpen(isOpen) {
    this.sidePanel.classList.toggle('open', isOpen);
    this.panelBackdrop.classList.toggle('open', isOpen);
  }

  switchMode(mode) {
    const isConv = this.isConverterMode(mode);
    const nextMode = mode === 'settings' || isConv ? mode : 'standard';
    if (nextMode === 'settings' && this.mode !== 'settings') {
      this.lastMode = this.mode;
    }
    this.mode = nextMode;

    if (this.isConverterMode(this.mode)) {
      this.converter.setCategory(this.mode);
      this.populateConverterUnits();
      if (this.mode === 'currency') {
        this.ensureCurrencyRates();
      }
    }
    this.modeTitle.textContent = t(`mode_${this.mode}`, this.lang);

    const convActive = this.isConverterMode(this.mode);
    document.getElementById('view-standard').classList.toggle('active', this.mode === 'standard');
    document.getElementById('view-converter').classList.toggle('active', convActive);
    document.getElementById('view-settings').classList.toggle('active', this.mode === 'settings');
    this.workspace.classList.toggle('converter-active', convActive);
    this.workspace.classList.toggle('settings-active', this.mode === 'settings');
    this.historyToggle.style.visibility = this.mode === 'standard' ? 'visible' : 'hidden';

    const icon = this.menuToggle.querySelector('md-icon');
    if (this.mode === 'settings') {
      if (icon) icon.textContent = 'arrow_back';
      this.menuToggle.setAttribute('aria-label', t('ariaBack', this.lang));
    } else {
      if (icon) icon.textContent = 'menu';
      this.menuToggle.setAttribute('aria-label', t('ariaMenuOpen', this.lang));
    }

    this.drawerItems.forEach((el) => {
      if (el.getAttribute('data-mode') === this.mode) {
        el.setAttribute('selected', '');
      } else {
        el.removeAttribute('selected');
      }
    });

    this.setPanelOpen(false);
    if (convActive) {
      this.updateConverter();
    }
  }

  handleKeyPress(e) {
    const key = e.key;
    if (key === 'Escape') {
      if (this.drawer.hasAttribute('open')) {
        this.setDrawerOpen(false);
        return;
      }
      if (this.sidePanel.classList.contains('open')) {
        this.setPanelOpen(false);
        return;
      }
      if (this.mode === 'settings') {
        this.switchMode(this.lastMode);
        return;
      }
      if (!e.repeat) {
        if (this.isConverterMode()) {
          this.converter.handleAction('ce');
          this.updateConverter();
        } else {
          this.calc.clear();
        }
      }
      return;
    }

    if (this.mode === 'settings') {
      return;
    }

    if (this.isConverterMode()) {
      if (/^[0-9]$/.test(key)) {
        this.converter.inputDigit(key);
        this.updateConverter();
      } else if (key === '.') {
        this.converter.handleAction('decimal');
        this.updateConverter();
      } else if (key === 'Backspace') {
        e.preventDefault();
        this.converter.handleAction('backspace');
        this.updateConverter();
      } else if (key === '-' && this.converter.getCategoryMeta().allowNegative) {
        this.converter.handleAction('negate');
        this.updateConverter();
      }
      return;
    }

    if (/^[0-9]$/.test(key)) {
      this.calc.inputNumber(key);
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      e.preventDefault();
      if (!e.repeat) this.calc.setOperator(key);
    } else if (key === 'x' || key === 'X') {
      e.preventDefault();
      if (!e.repeat) this.calc.setOperator('*');
    } else if (key === '.') {
      this.calc.inputDecimal();
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      if (!e.repeat) this.calc.calculate();
    } else if (key === 'Backspace') {
      e.preventDefault();
      this.calc.backspace();
    } else if (key === 'c' || key === 'C') {
      if (!e.repeat) this.calc.clear();
    } else if (key === '%') {
      e.preventDefault();
      if (!e.repeat) this.calc.percent();
    }
  }

  handleMemory(action) {
    if (action === 'mc') {
      this.memory = [];
      saveArray(STORAGE_KEYS.memory, this.memory);
      this.updateMemoryButtons();
      this.refreshPanel();
      return;
    }
    if (action === 'mr') {
      if (this.memory.length === 0) return;
      this.calc.restore(this.memory[0]);
      return;
    }
    if (action === 'mview') {
      this.activePanelTab = 'memory';
      this.panelTabs.activeTabIndex = 1;
      this.refreshPanel();
      this.setPanelOpen(true);
      return;
    }
    if (this.calc.currentValue === 'Error') return;
    try {
      const val = math.bignumber(this.calc.currentValue);
      if (action === 'ms') {
        this.memory.unshift(formatResultNumber(val));
        this.calc.shouldResetScreen = true;
      } else if (action === 'mplus' || action === 'mminus') {
        const cur = this.memory.length > 0 ? math.bignumber(this.memory[0]) : math.bignumber(0);
        const next = action === 'mplus' ? math.add(cur, val) : math.subtract(cur, val);
        const formatted = formatResultNumber(next);
        if (this.memory.length > 0) {
          this.memory[0] = formatted;
        } else {
          this.memory.unshift(formatted);
        }
        this.calc.shouldResetScreen = true;
      }
      saveArray(STORAGE_KEYS.memory, this.memory);
      this.updateMemoryButtons();
      this.refreshPanel();
    } catch {
      // 無効値は無視
    }
  }

  updateMemoryButtons() {
    const empty = this.memory.length === 0;
    this.btnMc.disabled = empty;
    this.btnMr.disabled = empty;
    this.btnMview.disabled = empty;
  }

  pushHistory(expression, result) {
    this.history.unshift({ expression, result });
    if (this.history.length > 50) {
      this.history = this.history.slice(0, 50);
    }
    saveArray(STORAGE_KEYS.history, this.history);
    this.refreshPanel();
  }

  refreshPanel() {
    renderPanel({
      container: this.panelBody,
      activeTab: this.activePanelTab,
      history: this.history,
      memory: this.memory,
      lang: this.lang,
      onSelectHistory: (entry) => {
        this.calc.restore(entry.result, entry.expression);
        this.setPanelOpen(false);
      },
      onSelectMemory: (value) => {
        this.calc.restore(value);
        this.setPanelOpen(false);
      },
      onDeleteMemory: (idx) => {
        this.memory.splice(idx, 1);
        saveArray(STORAGE_KEYS.memory, this.memory);
        this.updateMemoryButtons();
        this.refreshPanel();
      }
    });
  }

  updateDisplay(state) {
    this.resultEl.textContent = state.formattedValue;
    this.expressionEl.textContent = state.expression;

    if (window.parent !== window && this.parentOrigin) {
      window.parent.postMessage({
        type: 'calculator',
        action: 'update',
        value: state.value,
        expression: state.expression
      }, this.parentOrigin);
    }
  }

  updateConverter() {
    const state = this.converter.getState(this.lang);
    this.convFromEl.textContent = state.fromFormatted;
    this.convToEl.textContent = state.toFormatted;
    this.convHint.textContent = state.hint;
  }
}

async function bootCalculator() {
  if (window.customElements && window.customElements.whenDefined) {
    await Promise.all([
      window.customElements.whenDefined('md-icon-button'),
      window.customElements.whenDefined('md-list-item'),
      window.customElements.whenDefined('md-outlined-button'),
      window.customElements.whenDefined('md-outlined-select'),
      window.customElements.whenDefined('md-radio'),
      window.customElements.whenDefined('md-switch')
    ]);
  }
  new CalculatorApp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootCalculator, { once: true });
} else {
  bootCalculator();
}
