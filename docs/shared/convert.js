// Keep the user's original string as the source; never round-trip displayed output.
export function convert(tool, side, text, options = {}) {
  if (options.error) return { value: '', error: options.error };
  const raw = text.trim().replace(',', '.').replace('−', '-');
  if (!raw) return { value: '', error: '' };
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)) {
    return { value: '', error: 'Enter a number.' };
  }
  const number = Number(raw);
  if (!tool.allowNegative && number < 0) {
    return { value: '', error: 'Concentration cannot be negative.' };
  }
  const result = side === 0 ? tool.forward(number, options) : tool.reverse(number, options);
  if (!Number.isFinite(result)) return { value: '', error: 'Value is too large.' };
  const digits = tool.decimals[1 - side];
  const rounded = result.toFixed(digits);
  if (result !== 0 && Number(rounded) === 0) {
    const limit = (10 ** -digits).toFixed(digits);
    return { value: result > 0 ? '<' + limit : '>−' + limit, number: result, error: '' };
  }
  return { value: rounded, number: result, error: '' };
}
