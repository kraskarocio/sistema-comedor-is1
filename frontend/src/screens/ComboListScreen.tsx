import { useEffect, useMemo, useState } from "react";
//import { useLocation } from "wouter";

import { CartFab } from "../components/CartFab/CartFab";
import { CommonLayout } from "../components/CommonLayout/CommonLayout";
import { ComboList } from "../components/ComboList/ComboList";
import type { ComboFilters } from "../models/Combo";

export function ComboListScreen() {
  //const [location] = useLocation();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<ComboFilters["sort"]>("name");
  const [page, setPage] = useState(1);

  useEffect(() => setPage(1), [q, sort]);

  const filters = useMemo<ComboFilters & { onPageChange: (p: number) => void }>(() => {
    return { q, sort, page, pageSize: 12, onPageChange: setPage };
  }, [q, sort, page]);

  const [cartCount] = useState(0);

  function openDetail(id: number) {
    console.log("open menu item", id);
  }

  function openCart() {
    console.log("open cart");
  }

  return (
    <CommonLayout>
      <section style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", height: "100%" }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search menu…"
          aria-label="Search"
          style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ccc", minWidth: 240 }}
        />

        <select
          value={sort}
          onChange={(e) => setSort(e.currentTarget.value as ComboFilters["sort"])}
          aria-label="Sort"
          style={{ padding: "10px 12px", borderRadius: 10, border: "1px solid #ccc" }}
        >
          <option value="name">Name A→Z</option>
          <option value="-name">Name Z→A</option>
          <option value="price">Price low→high</option>
          <option value="-price">Price high→low</option>
        </select>
      </section>

      <ComboList filters={filters} onOpenDetail={openDetail} />
      <CartFab count={cartCount} onClick={openCart} />
    </CommonLayout>
  );
}
