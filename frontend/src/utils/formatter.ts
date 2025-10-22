import { SignCurrency } from '@/common/constants';

export const convertStringToFloat = (value: string) => {
  const normalized = value.replace(/\./g, '').replace(',', '.');
  return parseFloat(normalized);
};

export const formatPrice = (price: number) => {
  return `${SignCurrency.Pesos} ${price.toLocaleString('es-AR')}`;
};
