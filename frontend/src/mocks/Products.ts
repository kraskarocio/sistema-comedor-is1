/*import { Product } from "../models/Product.ts";

const NOW = new Date().toISOString();

// Keep this helper for fillers
const DIETS: Array<"vegan" | "vegetarian" | "gluten-free"> = ["vegan", "vegetarian", "gluten-free"];

export const P: Product[] = [
  // Burgers
  {
    id: 1,
    name: "Cheeseburger Classic",
    category: "burger",
    price: 7.99,
    imageUrl: "https://picsum.photos/seed/cheeseburger/640/480",
    description: "Classic beef burger with cheddar and pickles.",
    stock: 12,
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
    description: "Grilled veggie patty with lettuce and tomato.",
    stock: 0, // out of stock edge case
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
    description: "Crispy chicken with hot sauce and slaw.",
    stock: 1, // almost sold out edge case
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
    description: "Tomato, fresh mozzarella, basil, olive oil.",
    stock: 15,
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
    description: "Loaded with pepperoni and melted mozzarella.",
    stock: 0, // out of stock edge case
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 12,
    name: "Arrabbiata Pizza",
    category: "pizza",
    price: 12.9,
    imageUrl: "https://picsum.photos/seed/arrabbiata/640/480",
    description: "Spicy tomato sauce with chili flakes.",
    stock: 5,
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
    description: "Rich single shot espresso.",
    stock: 100,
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
    description: "Espresso with steamed milk and foam.",
    stock: 8,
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
    description: "Cold brewed coffee over ice.",
    stock: 0, // out of stock edge case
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
    description: "Freshly squeezed orange juice.",
    stock: 20,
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
    description: "Mixed berries blended with ice.",
    stock: 2,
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
    description: "Creamy cocoa with whipped topping.",
    stock: 0, // seasonal outage edge case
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
    description: "Romaine, parmesan, croutons, Caesar dressing.",
    stock: 7,
    spicyLevel: 0,
    createdAt: NOW,
  },
  {
    id: 41,
    name: "Greek Salad",
    category: "salad",
    price: 8.5,
    imageUrl: "https://picsum.photos/seed/greek-salad/640/480",
    description: "Tomato, cucumber, olives, feta, oregano.",
    stock: 6,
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
    description: "Crispy fries with sea salt.",
    stock: 0, // out of stock edge case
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
    description: "Fudgy brownie with chocolate chunks.",
    stock: 3,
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
    description: "Creamy cheesecake with biscuit crust.",
    stock: 1, // almost sold out edge case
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
    description: "Seasonal fruits, lightly sweetened.",
    stock: 9,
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
    description: "Sample menu item with simple description.",
    stock: i % 5 === 0 ? 0 : 10 + (i % 7), // inject some zeros
    spicyLevel: (i % 4) as 0 | 1 | 2 | 3,
    diets: [DIETS[i % 3]] as ("vegan" | "vegetarian" | "gluten-free")[],
    createdAt: NOW,
  })),
];*/
