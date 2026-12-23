import { formatNumber } from '../core/math.js';
import { t } from '../core/i18n.js';

export function renderPanel({
  container,
  activeTab,
  history,
  memory,
  lang = 'ja',
  onSelectHistory,
  onSelectMemory,
  onDeleteMemory
}) {
  container.innerHTML = '';

  if (activeTab === 'history') {
    if (history.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'panel-empty';
      empty.textContent = t('historyEmpty', lang);
      container.appendChild(empty);
      return;
    }
    history.forEach((entry) => {
      const div = document.createElement('div');
      div.className = 'history-item';

      const expr = document.createElement('div');
      expr.className = 'history-expr';
      expr.textContent = entry.expression;

      const val = document.createElement('div');
      val.className = 'history-val';
      val.textContent = formatNumber(entry.result);

      div.append(expr, val);
      div.addEventListener('click', () => onSelectHistory(entry));
      container.appendChild(div);
    });
    return;
  }

  if (memory.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'panel-empty';
    empty.textContent = t('memoryEmpty', lang);
    container.appendChild(empty);
    return;
  }
  memory.forEach((value, idx) => {
    const div = document.createElement('div');
    div.className = 'memory-item';

    const val = document.createElement('div');
    val.className = 'memory-val';
    val.textContent = formatNumber(value);
    div.appendChild(val);
    div.addEventListener('click', () => onSelectMemory(value));

    const actions = document.createElement('div');
    actions.className = 'memory-item-actions';

    const mcBtn = document.createElement('md-text-button');
    mcBtn.textContent = 'MC';
    mcBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      onDeleteMemory(idx);
    });

    actions.appendChild(mcBtn);
    div.appendChild(actions);
    container.appendChild(div);
  });
}
