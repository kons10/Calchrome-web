import { formatNumber } from '../core/math.js';

export function renderPanel({
  container,
  activeTab,
  history,
  memory,
  onSelectHistory,
  onSelectMemory,
  onDeleteMemory
}) {
  container.innerHTML = '';

  if (activeTab === 'history') {
    if (history.length === 0) {
      container.innerHTML = '<div class="panel-empty">まだ履歴がありません。</div>';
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
    container.innerHTML = '<div class="panel-empty">メモリには何も保存されていません。</div>';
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
