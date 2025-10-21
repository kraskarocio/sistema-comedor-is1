export const convertStringToFloat = (value: string) => {
  const normalized = value.replace(/\./g, '').replace(',', '.');
  return parseFloat(normalized);
};
