import { SignCurrency } from '@/common/constants';

export const convertStringToFloat = (value: string) => {
  const normalized = value.replace(/\./g, '').replace(',', '.');
  return parseFloat(normalized);
};

export const formatPrice = (price: number) => {
  return `${SignCurrency.Pesos} ${price.toLocaleString('es-AR')}`;
};

export const formatPriceInput = (value: string): string => {
  const cleaned = value.replace(/[^\d,]/g, '');

  const parts = cleaned.split(',');
  const integerPart = parts[0];
  const decimalPart = parts[1] ?? '';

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

export const formatDate = (isoString: string | Date): string => {
  const date = isoString instanceof Date ? isoString : new Date(isoString);
  if (isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('es-AR');
};

export const formatDateTime = (value: string | Date): string => {
  // Soporta ambos casos: Date o string
  const date = value instanceof Date ? value : new Date(value);

  // Manejo de fecha inválida
  if (isNaN(date.getTime())) return '-';

  const day = date.toLocaleDateString('es-AR');
  const time = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${day} ${time} hs`;
};
