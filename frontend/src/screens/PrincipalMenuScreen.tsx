import { Container } from '@mui/material';
import Divider from '@mui/material/Divider';
import { useMemo, useState } from 'react';
import { useLocation } from 'wouter';

import { PromotionCarouselSection } from '@/components/PromotionCarousel/PromotionCarouselSection';
import { CommonClientLayout } from '@/layouts/CommonClientLayout/CommonClientLayout';

//import { MarketeableCarousel} from '../components/MarketeableCarousel/MarketeableCarrousel';
import { MarketeableCarouselSection } from '../components/MarketeableCarousel/MarketeableCarouselSection';
import type { MarketeableFilters } from '../models/Marketeable';

export function PrincipalMenuScreen() {
  const q = '';
  const [, navigate] = useLocation();
  const [page, setPage] = useState(1);

  const filters = useMemo<MarketeableFilters & { onPageChange: (p: number) => void }>(() => {
    return { q, page, pageSize: 6, onPageChange: setPage };
  }, [q, page]);

  function openDetailProducts(id: number) {
    navigate(`/products/${id}`);
  }

  function openDetailCombos(id: number) {
    navigate(`/combos/${id}`);
  }

  function moreProducts() {
    navigate(`/products`);
  }

  function moreCombos() {
    navigate(`/combos`);
  }

  return (
    <CommonClientLayout title="Menu">
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <PromotionCarouselSection />
        <Divider />
        <MarketeableCarouselSection
          endpoint="products"
          filters={filters}
          onOpenDetail={openDetailProducts}
          title="Products"
          onMore={moreProducts}
        />
        <Divider />
        <MarketeableCarouselSection
          endpoint="combos"
          filters={filters}
          onOpenDetail={openDetailCombos}
          title="Combos"
          onMore={moreCombos}
        />
      </Container>
    </CommonClientLayout>
  );
}
