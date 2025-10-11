import { useEffect, useMemo, useState } from "react";
import { useLocation, useRoute } from "wouter";

import { CartFab } from "../components/CartFab/CartFab";
import { CommonLayout } from "../components/CommonLayout/CommonLayout";
import { ProductList } from "../components/ProductList/ProductList";
import type { FoodCategory, ProductFilters } from "../models/Product";

type Diet = NonNullable<ProductFilters["diet"]>;
type Sort = NonNullable<ProductFilters["sort"]>;
type Spice = 0 | 1 | 2 | 3;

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

// Accept singular/plural/aliases
const CATEGORY_ALIASES: Record<string, FoodCategory> = {
  burger: "burger",
  burgers: "burger",
  pizza: "pizza",
  pizzas: "pizza",
  coffee: "coffee",
  coffees: "coffee",
  drink: "drink",
  drinks: "drink",
  salad: "salad",
  salads: "salad",
  dessert: "dessert",
  desserts: "dessert",
  side: "side",
  sides: "side",
};
function normalizeCategory(s: string | null | undefined): FoodCategory | undefined {
  if (!s) return undefined;
  return CATEGORY_ALIASES[s.toLowerCase()];
}

export function ProductListScreen() {
  // Current location and a setter to navigate
  const [location, setLocation] = useLocation();

  // Match /products/:category and extract the param
  const [match, params] = useRoute("/products/:category");
  const categoryFromPath = match ? params.category : undefined;

  // Also support ?category=... (parse from current location)
  const categoryFromQuery = useMemo(() => {
    const qs = location.split("?")[1] ?? "";
    return new URLSearchParams(qs).get("category") ?? undefined;
  }, [location]);

  const category = useMemo<FoodCategory | undefined>(
    () => normalizeCategory(categoryFromPath ?? categoryFromQuery),
    [categoryFromPath, categoryFromQuery],
  );

  const [q, setQ] = useState("");
  const [diet, setDiet] = useState<ProductFilters["diet"]>(undefined);
  const [spicyMax, setSpicyMax] = useState<0 | 1 | 2 | 3 | undefined>(undefined);
  const [sort, setSort] = useState<ProductFilters["sort"]>("name");
  const [page, setPage] = useState(1);

  // Reset pagination when URL-driven category changes
  useEffect(() => {
    setPage(1);
  }, [category]);

  const filters = useMemo<ProductFilters & { onPageChange: (p: number) => void }>(
    () => ({ q, category, diet, spicyMax, sort, page, pageSize: 12, onPageChange: setPage }),
    [q, category, diet, spicyMax, sort, page],
  );

  const [cartCount] = useState(0);

  function openDetail(id: number) {
    console.log("open menu item", id);
  }
  function openCart() {
    console.log("open cart");
  }

  // Update the URL (wouter) when the user changes the category select
  function handleCategoryChange(next: string) {
    if (!next) {
      setLocation("/products"); // clear filter
    } else {
      const normalized = normalizeCategory(next) ?? (next as FoodCategory);
      setLocation(`/products/${normalized}`);
    }
    setPage(1);
  }

  return (
    <CommonLayout>
      <section style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", height: "100%" }}>
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search menu… (e.g., pizza, burger, coffee)"
          aria-label="Search"
          style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ccc", minWidth: 240 }}
        />

        <select
          value={category ?? ""}
          onChange={(e) => handleCategoryChange(e.target.value)}
          aria-label="Filter by category"
          style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ccc" }}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={diet ?? ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
            const v = e.currentTarget.value;
            setDiet(v === "" ? undefined : (v as Diet));
            setPage(1);
          }}
          aria-label="Filter by diet"
          style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ccc" }}
        >
          <option value="">Any diet</option>
          {DIETS.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={spicyMax ?? ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
            const v = e.currentTarget.value;
            const next = v === "" ? undefined : (Number(v) as Spice);
            setSpicyMax(next);
            setPage(1);
          }}
          aria-label="Max spicy"
          style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ccc" }}
        >
          <option value="">Any spice</option>
          <option value={0}>No spice</option>
          <option value={1}>Mild (≤1)</option>
          <option value={2}>Medium (≤2)</option>
          <option value={3}>Hot (≤3)</option>
        </select>

        <select
          value={sort}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
            setSort(e.currentTarget.value as Sort);
            setPage(1);
          }}
          aria-label="Sort"
          style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ccc" }}
        >
          <option value="name">Sort: Name (A→Z)</option>
          <option value="-name">Sort: Name (Z→A)</option>
          <option value="price">Sort: Price (low→high)</option>
          <option value="-price">Sort: Price (high→low)</option>
        </select>
      </section>

      <ProductList filters={filters} onOpenDetail={openDetail} />
      <CartFab count={cartCount} onClick={openCart} />
    </CommonLayout>
  );
}
