import React, { useMemo, useState } from "react";

import { CommonLayout } from "../components/CommonLayout/CommonLayout";
import { ProductList } from "../components/ProductList/ProductList";
import type { FoodCategory, ProductFilters } from "../models/Product";

const CATEGORIES: Array<{ id: FoodCategory; name: string }> = [
  { id: "burger", name: "Burgers" },
  { id: "pizza", name: "Pizza" },
  { id: "coffee", name: "Coffee" },
  { id: "drink", name: "Drinks" },
  { id: "salad", name: "Salads" },
  { id: "dessert", name: "Desserts" },
  { id: "side", name: "Sides" },
];

const DIETS: Array<{ id: NonNullable<ProductFilters["diet"]>; name: string }> = [
  { id: "vegan", name: "Vegan" },
  { id: "vegetarian", name: "Vegetarian" },
  { id: "gluten-free", name: "Gluten-free" },
];

