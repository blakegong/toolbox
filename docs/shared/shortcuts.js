const steps = [1, 5, 10, 50];

export function adjustedValue(text, delta) {
  const raw = text.trim().replace(',', '.').replace('−', '-');
  const value = Number(raw);
  if (!Number.isFinite(value)) return null;
  return String(Number((value + delta).toFixed(10)));
}

export function bindShortcuts(fields, tool, update) {
  const presets = [...document.querySelectorAll('[data-ppb]')];
  for (const button of presets) {
    button.onclick = () => {
      fields[0].value = button.dataset.ppb;
      update(0);
    };
  }

  for (const group of document.querySelectorAll('[data-adjust]')) {
    const side = fields.findIndex(field => field.id === group.dataset.adjust);
    const input = fields[side];
    const direction = group.classList.contains('decrease') ? -1 : 1;
    for (const step of steps) {
      const button = document.createElement('button');
      button.textContent = (direction < 0 ? '−' : '+') + step;
      const action = direction < 0 ? 'Decrease' : 'Increase';
      button.setAttribute('aria-label', action + ' ' + tool.labels[side] + ' by ' + step);
      button.onclick = () => {
        const next = adjustedValue(input.value, direction * step);
        if (next === null) return input.focus();
        input.value = next;
        update(side);
      };
      group.append(button);
    }
  }

  return function highlightPresets() {
    const ppb = Number(fields[0].value.replace(',', '.'));
    for (const button of presets) {
      button.setAttribute('aria-pressed', String(ppb === Number(button.dataset.ppb)));
    }
  };
}
