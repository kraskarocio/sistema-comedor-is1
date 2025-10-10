import { P } from "../mocks/Products.ts";
import type { PagedResult, Product, ProductFilters } from "../models/Product";

const NOW = new Date().toISOString();

function delay(ms = 300) {
  return new Promise((res) => setTimeout(res, ms));
}

export async function listProducts(filters: ProductFilters = {}): Promise<PagedResult<Product>> {
  await delay();

  const { q, category, diet, spicyMax, sort = "name", page = 1, pageSize = 12 } = filters;

  let data = [...P];

  if (q?.trim()) {
    const needle = q.trim().toLowerCase();
    data = data.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.vendorName?.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle),
    );
  }

  if (category) data = data.filter((p) => p.category === category);

  if (diet) data = data.filter((p) => p.diets?.includes(diet));

  if (spicyMax != null) data = data.filter((p) => (p.spicyLevel ?? 0) <= spicyMax);

  // sort
  data.sort((a, b) => {
    switch (sort) {
      case "price":
        return a.price - b.price;
      case "-price":
        return b.price - a.price;
      case "-name":
        return b.name.localeCompare(a.name);
      case "name":
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const total = data.length;
  const start = (page - 1) * pageSize;
  const items = data.slice(start, start + pageSize);
  return { items, total, page, pageSize };
}

export async function getProduct(id: number) {
  await delay();
  return P.find((p) => p.id === id);
}
