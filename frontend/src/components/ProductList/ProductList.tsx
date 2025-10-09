import { useQuery } from "@tanstack/react-query";
import React from "react";

import type { ProductFilters } from "../../models/Product";
import { listProducts } from "../../services/ProductServices";
import ProductCard from "../ProductCard/ProductCard";
import styles from "./ProductList.module.css";

type Props = {
  filters: ProductFilters;
  onOpenDetail?: (id: number) => void;
};

export function ProductList({ filters, onOpenDetail }: Props) {
  // strip the callback from the key
  const { onPageChange, ...keyFilters } = filters;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["products", keyFilters], // ← only serializable fields
    queryFn: () => listProducts(filters),
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });

  if (isLoading) return <p className={styles.state}>Loading menu…</p>;
  if (isError) return <p className={styles.state}>Error: {(error as Error).message}</p>;
  if (!data || data.items.length === 0) return <p className={styles.state}>No items match your filters.</p>;

  return (
    <>
      <div className={styles.grid}>
        {data.items.map((p) => (
          <ProductCard key={p.id} product={p} onClick={onOpenDetail} />
        ))}
      </div>
      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        onChange={(page) => filters.onPageChange?.(page)}
      />
    </>
  );
}

// --- Pagination local ---
function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (p: number) => void;
}) {
  const pages = Math.ceil(total / pageSize) || 1;
  if (pages <= 1) return null;
  return (
    <nav className={styles.pagination} aria-label="pagination">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Prev
      </button>
      <span>
        Page {page} / {pages}
      </span>
      <button disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
