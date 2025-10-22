import { ProductCard } from "../ProductCard/ProductCard";
import { useComboList } from "@/services/MenuService";
import type { Combo, ComboFilters} from "@/models/Combo";
import { Grid } from "@mui/material";
import styles from "./ComboList.module.css";

type Props = {
  filters: ComboFilters & { onPageChange: (page: number) => void };
  onOpenDetail?: (id: number) => void;
};

export function ComboList ({ filters, onOpenDetail }: Props) {
  const { data, isLoading, isError, error } = useComboList(filters);

  if (isLoading) return <p className={styles.state}>Loading menu…</p>;
  if (isError) return <p className={styles.state}>Error: {(error as Error).message}</p>;
  if (!data || data.items.length === 0) return <p className={styles.state}>No items match your filters.</p>;

  return (
    <>
      <Grid container spacing={2}>
        {data.items.map((c: Combo) => (
          <Grid size={{ xs: 6, md:6}}  key={c.id}>
            <ProductCard product={c} onClick={onOpenDetail} />
          </Grid>
        ))}
      </Grid>

      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        total={data.total}
        onChange={filters.onPageChange}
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
