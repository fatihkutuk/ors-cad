// Small helpers to build the page of a mode. No framework: every panel is a function that returns an element.

export function element(tag, properties = {}, ...children) {
  const node = document.createElement(tag);
  const { dataset, style, attributes, ...rest } = properties;
  Object.assign(node, rest);
  if (dataset) Object.assign(node.dataset, dataset);
  if (style) Object.assign(node.style, style);
  for (const [name, value] of Object.entries(attributes ?? {})) node.setAttribute(name, value);
  node.append(...children.flat().filter(child => child !== null && child !== undefined && child !== false));
  return node;
}

export function button(text, onclick, properties = {}) {
  return element('button', { type: 'button', textContent: text, onclick, ...properties });
}

/** A labelled number box. onChange gets a number, or null when the box is empty. */
export function numberField({ label, unit, value, min, max, step = 'any', placeholder = '', onChange, hint }) {
  const input = element('input', {
    type: 'number',
    inputMode: 'decimal',
    value: value ?? '',
    min: min ?? '',
    max: max ?? '',
    step,
    placeholder,
    onchange: () => {
      if (input.value === '') return onChange(null);
      const number = Number(input.value.replace(',', '.'));
      if (!Number.isFinite(number)) return undefined;
      const limited = Math.min(max ?? Infinity, Math.max(min ?? -Infinity, number));
      if (limited !== number) input.value = limited;
      return onChange(limited);
    },
  });
  const box = element('span', { className: 'mode-number' }, input, unit ? element('i', { textContent: unit }) : null);
  return field(label, box, hint);
}

export function selectField({ label, value, options, onChange, hint }) {
  const select = element('select', { onchange: () => onChange(select.value) });
  for (const [id, text, disabled] of options) {
    select.append(
      element('option', { value: id, textContent: text, selected: id === value, disabled: Boolean(disabled) }),
    );
  }
  return field(label, select, hint);
}

/** onInput runs while the slider moves, onChange once at the end. */
export function sliderField({ label, value, min, max, step = 1, format = String, onInput, onChange, hint }) {
  const output = element('output', { textContent: format(value) });
  const input = element('input', {
    type: 'range',
    min,
    max,
    step,
    value,
    oninput: () => {
      output.textContent = format(Number(input.value));
      onInput?.(Number(input.value));
    },
    onchange: () => onChange?.(Number(input.value)),
  });
  return field(label, element('span', { className: 'mode-slider' }, input, output), hint);
}

export function checkField({ label, checked, onChange, hint }) {
  const input = element('input', { type: 'checkbox', checked, onchange: () => onChange(input.checked) });
  return element(
    'label',
    { className: 'mode-check' },
    input,
    element('span', { textContent: label }),
    hint ? element('small', { textContent: hint }) : null,
  );
}

function field(label, control, hint) {
  return element(
    'label',
    { className: 'mode-field' },
    element('span', { textContent: label }),
    control,
    hint ? element('small', { textContent: hint }) : null,
  );
}

/** rows: [name, value, tone?]. tone: 'good' | 'warning' | 'error' */
export function rows(list) {
  return element(
    'dl',
    { className: 'mode-rows' },
    list
      .filter(Boolean)
      .flatMap(([name, value, tone]) => [
        element('dt', { textContent: name }),
        element('dd', { textContent: value, className: tone ? `is-${tone}` : '' }),
      ]),
  );
}

/** tone: 'info' | 'warning' | 'error' */
export function note(text, tone = 'info') {
  return element('p', { className: `mode-note is-${tone}`, textContent: text });
}

export function section(title, ...children) {
  return element('section', { className: 'mode-section' }, element('h3', { textContent: title }), ...children);
}

/** data: text, Uint8Array or Blob */
export function download(name, data, type = 'text/plain') {
  const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  element('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
