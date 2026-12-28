// Numbers the way a Turkish reader expects them.

const write = (value, low, high) =>
  value.toLocaleString('tr', { minimumFractionDigits: low, maximumFractionDigits: high });

export const seconds = (value, digits = 0) => write(value, digits, Math.max(digits, 2));
export const degrees = value => `${write(Math.round(value) || 0, 0, 0)}°`;
export const percent = value => `%${write(value * 100, 0, 0)}`;
export const metres = millimetres => `${write(millimetres / 1000, 2, 2)} m`;
export const count = value => write(value, 0, 0);
export const megabytes = bytes => (bytes < 1e6 ? `${write(bytes / 1e3, 0, 0)} KB` : `${write(bytes / 1e6, 1, 1)} MB`);
