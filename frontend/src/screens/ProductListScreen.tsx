import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'wouter';

import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';
import { useAllCategories } from '@/services/CategoryServices';

import { CartFab } from '../components/CartFab/CartFab';
import { MarketeableList } from '../components/MarketeableList/MarketeableList';
import type { MarketeableFilters } from '../models/Marketeable';

export function ProductListScreen() {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<MarketeableFilters['sort']>('name');
  const [, navigate] = useLocation();
  const [page, setPage] = useState(1);
  const [categoryId, setCategoryId] = useState<number | undefined>(undefined);

  const { data: categories, isLoading: categoriesLoading } = useAllCategories();

  useEffect(() => setPage(1), [q, sort, categoryId]);

  const filters = useMemo<MarketeableFilters & { onPageChange: (p: number) => void }>(() => {
    return { q, sort, page, pageSize: 12, categoryId, onPageChange: setPage };
  }, [q, sort, page, categoryId]);

  const [cartCount] = useState(0);

  function openDetail(id: number) {
    navigate(`/products/${id}`);
  }

  function openCart() {
    console.log('open cart');
  }

  return (
    <CommonClientLayout title="Products">
      <section style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', height: '100%' }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search menu…"
          aria-label="Search"
          style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #ccc', minWidth: 240 }}
        />

        <select
          value={categoryId ?? ''}
          onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : undefined)}
          aria-label="Filter by category"
          style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #ccc' }}
        >
          <option value="">All categories</option>
          {!categoriesLoading &&
            categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.currentTarget.value as MarketeableFilters['sort'])}
          aria-label="Sort"
          style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid #ccc' }}
        >
          <option value="name">Name A→Z</option>
          <option value="-name">Name Z→A</option>
          <option value="price">Price low→high</option>
          <option value="-price">Price high→low</option>
        </select>
      </section>
      <MarketeableList endpoint="products" filters={filters} onOpenDetail={openDetail} />
      <CartFab count={cartCount} onClick={openCart} />
    </CommonClientLayout>
  );
}
