type ProductsOfCombo = {
  productId: number;
  productName: string;
  quantity: number;
};

export interface ComboDTO {
  id: number;
  name: string;
  description: string;
  urlImage?: string;
  price: number;
  products: ProductsOfCombo[];
  maxStockPossible: number;
}

export const isComboDTO = (x: unknown): x is ComboDTO =>
  !!x &&
  typeof x === "object" &&
  "products" in x &&
  Array.isArray(x.products);