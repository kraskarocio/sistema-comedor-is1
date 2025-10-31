import { SignCurrency } from '@/common/constants';

export const convertStringToFloat = (value: string) => {
  const normalized = value.replace(/\./g, '').replace(',', '.');
  return parseFloat(normalized);
};

export const formatPrice = (price: number) => {
  return `${SignCurrency.Pesos} ${price.toLocaleString('es-AR')}`;
};

export const formatPriceInput = (value: string): string => {
  // Allow only digits and a single comma
  const cleaned = value.replace(/[^\d,]/g, '');

  // If there's more than one comma, discard the extras
  const parts = cleaned.split(',');
  const integerPart = parts[0];
  const decimalPart = parts[1] ?? '';

  // Format thousands using dot separators
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const formatted =
    decimalPart !== ''
      ? `${formattedInteger},${decimalPart}`
      : cleaned.includes(',')
        ? `${formattedInteger},`
        : formattedInteger;

  return formatted;
};

export const formatTime = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' hs';
};
