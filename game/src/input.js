export function connectControls(dispatch, phase) {
  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return;
    dispatch(button.dataset.action, Number(button.dataset.index));
  });

  window.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.isComposing || event.repeat) return;
    const { key } = event;
    const current = phase();
    const activeButton = event.target.closest?.('button');
    let action;
    let value;
    if (key === 'Enter') {
      if (activeButton && activeButton.dataset.action !== 'tile' && activeButton.dataset.action !== 'remove' && activeButton.dataset.action !== 'pair') return;
      action = current === 'start' || current === 'end' ? 'start' : current === 'result' ? 'next' : 'weld';
    } else if (current === 'forward' && /^[a-z]$/i.test(key)) {
      action = 'letter';
      value = key.toUpperCase();
    } else if (current === 'forward' && key === 'Backspace') {
      action = 'remove';
    } else if (current === 'reverse' && /^[123]$/.test(key)) {
      action = 'pair';
      value = Number(key) - 1;
    } else {
      return;
    }
    event.preventDefault();
    dispatch(action, value);
  });
}
