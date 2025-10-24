export interface ProductDTO {
  id: number;
  name: string;
  description: string;
  urlImage?: string;
  price: number;
  ingredients: { ingredientId: number; quantity: number }[];
  maxStockPossible: number;
}

export const isProductDTO = (x: unknown): x is ProductDTO =>
  !!x && Array.isArray((x as any).ingredients);
