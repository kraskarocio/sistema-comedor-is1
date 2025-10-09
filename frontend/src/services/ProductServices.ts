import type { PagedResult, Product, ProductFilters } from "../models/Product";

const NOW = new Date().toISOString();

const P: Product[] = [
  // Burgers
  {
    id: 1,
    name: "Cheeseburger Classic",
    category: "burger",
    price: 7.99,
    imageUrl: "https://picsum.photos/seed/cheeseburger/640/480",
    vendorName: "Grill House",
    calories: 650,
    spicyLevel: 0,
    diets: ["gluten-free"],
    createdAt: NOW,
  },
  {
    id: 2,
    name: "Veggie Burger",
    category: "burger",
    price: 7.49,
    imageUrl: "https://picsum.photos/seed/veggie-burger/640/480",
    vendorName: "Green Bite",
    calories: 520,
    spicyLevel: 0,
    diets: ["vegetarian"],
    createdAt: NOW,
  },
  {
    id: 3,
    name: "Spicy Chicken Burger",
    category: "burger",
    price: 8.49,
    imageUrl: "https://picsum.photos/seed/spicy-chicken/640/480",
    vendorName: "Grill House",
    calories: 590,
    spicyLevel: 3,
    createdAt: NOW,
  },

  // Pizza
  {
    id: 10,
    name: "Margherita Pizza",
    category: "pizza",
    price: 11.5,
    imageUrl: "https://picsum.photos/seed/margherita/640/480",
    vendorName: "Pizzaiolo",
    calories: 780,
    diets: ["vegetarian"],
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 11,
    name: "Pepperoni Pizza",
    category: "pizza",
    price: 12.5,
    imageUrl: "https://picsum.photos/seed/pepperoni/640/480",
    vendorName: "Pizzaiolo",
    calories: 830,
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 12,
    name: "Arrabbiata Pizza",
    category: "pizza",
    price: 12.9,
    imageUrl: "https://picsum.photos/seed/arrabbiata/640/480",
    vendorName: "Pizzaiolo",
    calories: 800,
    spicyLevel: 2,
    createdAt: NOW,
  },

  // Coffee
  {
    id: 20,
    name: "Espresso",
    category: "coffee",
    price: 2.5,
    imageUrl: "https://picsum.photos/seed/espresso/640/480",
    vendorName: "Daily Roast",
    calories: 5,
    diets: ["vegan"],
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 21,
    name: "Cappuccino",
    category: "coffee",
    price: 3.5,
    imageUrl: "https://picsum.photos/seed/cappuccino/640/480",
    vendorName: "Daily Roast",
    calories: 120,
    diets: ["vegetarian"],
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 22,
    name: "Iced Coffee",
    category: "coffee",
    price: 3.0,
    imageUrl: "https://picsum.photos/seed/iced-coffee/640/480",
    vendorName: "Daily Roast",
    calories: 25,
    diets: ["vegan"],
    spicyLevel: 0,
    createdAt: NOW,
  },

  // Drinks
  {
    id: 30,
    name: "Orange Juice",
    category: "drink",
    price: 2.2,
    imageUrl: "https://picsum.photos/seed/orange-juice/640/480",
    vendorName: "Fresh Bar",
    calories: 110,
    diets: ["vegan", "gluten-free"],
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 31,
    name: "Berry Smoothie",
    category: "drink",
    price: 3.8,
    imageUrl: "https://picsum.photos/seed/smoothie/640/480",
    vendorName: "Fresh Bar",
    calories: 180,
    diets: ["vegan", "gluten-free"],
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 32,
    name: "Hot Chocolate",
    category: "drink",
    price: 3.2,
    imageUrl: "https://picsum.photos/seed/hot-choco/640/480",
    vendorName: "Daily Roast",
    calories: 210,
    diets: ["vegetarian"],
    spicyLevel: 0,
    createdAt: NOW,
  },

  // Salads & Sides
  {
    id: 40,
    name: "Caesar Salad",
    category: "salad",
    price: 8.9,
    imageUrl: "https://picsum.photos/seed/caesar/640/480",
    vendorName: "Green Bite",
    calories: 430,
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 41,
    name: "Greek Salad",
    category: "salad",
    price: 8.5,
    imageUrl: "https://picsum.photos/seed/greek-salad/640/480",
    vendorName: "Green Bite",
    calories: 380,
    diets: ["vegetarian", "gluten-free"],
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 42,
    name: "French Fries",
    category: "side",
    price: 3.0,
    imageUrl: "https://picsum.photos/seed/fries/640/480",
    vendorName: "Grill House",
    calories: 340,
    diets: ["vegan", "gluten-free"],
    spicyLevel: 0,
    createdAt: NOW,
  },

  // Desserts
  {
    id: 50,
    name: "Chocolate Brownie",
    category: "dessert",
    price: 4.0,
    imageUrl: "https://picsum.photos/seed/brownie/640/480",
    vendorName: "Sweet Lab",
    calories: 420,
    diets: ["vegetarian"],
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 51,
    name: "New York Cheesecake",
    category: "dessert",
    price: 4.8,
    imageUrl: "https://picsum.photos/seed/cheesecake/640/480",
    vendorName: "Sweet Lab",
    calories: 480,
    diets: ["vegetarian"],
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 52,
    name: "Fruit Salad",
    category: "dessert",
    price: 4.2,
    imageUrl: "https://picsum.photos/seed/fruit-salad/640/480",
    vendorName: "Sweet Lab",
    calories: 160,
    diets: ["vegan", "gluten-free"],
    spicyLevel: 0,
    createdAt: NOW,
  },

  // A few fillers for pagination
  ...Array.from({ length: 12 }).map((_, i) => ({
    id: 200 + i,
    name: `Sample Menu Item ${i + 1}`,
    category: (["burger", "pizza", "coffee", "drink", "salad", "dessert", "side"] as const)[i % 7],
    price: Math.round((2 + (i % 10) * 0.9) * 100) / 100,
    imageUrl: `https://picsum.photos/seed/menu-${i}/640/480`,
    vendorName: ["Grill House", "Pizzaiolo", "Daily Roast", "Green Bite", "Sweet Lab"][i % 5],
    calories: 100 + (i % 8) * 50,
    spicyLevel: (i % 4) as 0 | 1 | 2 | 3,
    diets: i % 3 === 0 ? ["vegan"] : i % 3 === 1 ? ["vegetarian"] : ["gluten-free"],
    createdAt: NOW,
  })),
];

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
