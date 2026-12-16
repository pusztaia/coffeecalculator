export const dependentValue = (source: 'coffee' | 'water', val: string, ratio: number) => {
  const num = parseFloat(val);
  if (isNaN(num) || num <= 0) return '0';
  if (source === 'coffee') return Math.round(num * ratio).toString();
  return (num / ratio).toFixed(1).replace(/\.0$/, '');
};
