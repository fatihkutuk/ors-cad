// Small helpers to build the page. No framework: every step is a function that returns an element.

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
  const box = element('span', { className: 'drone-number' }, input, unit ? element('i', { textContent: unit }) : null);
  return element(
    'label',
    { className: 'drone-field' },
    element('span', { textContent: label }),
    box,
    hint ? element('small', { textContent: hint }) : null,
  );
}

export function selectField({ label, value, options, onChange, hint }) {
  const select = element('select', { onchange: () => onChange(select.value) });
  for (const [id, text, disabled] of options) {
    select.append(
      element('option', { value: id, textContent: text, selected: id === value, disabled: Boolean(disabled) }),
    );
  }
  return element(
    'label',
    { className: 'drone-field' },
    element('span', { textContent: label }),
    select,
    hint ? element('small', { textContent: hint }) : null,
  );
}

export function rows(list) {
  return element(
    'dl',
    { className: 'drone-rows' },
    list
      .filter(Boolean)
      .flatMap(([name, value, tone]) => [
        element('dt', { textContent: name }),
        element('dd', { textContent: value, className: tone ? `is-${tone}` : '' }),
      ]),
  );
}

export function note(text, tone = 'info') {
  return element('p', { className: `drone-note is-${tone}`, textContent: text });
}

export function download(name, text, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  element('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
