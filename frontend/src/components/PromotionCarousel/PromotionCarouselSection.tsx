import { Container } from '@mui/material';

import { PromotionCarousel } from './PromotionCarousel';

export function PromotionCarouselSection() {
  return (
    <Container maxWidth="lg" sx={{ py: 3, position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <PromotionCarousel />
    </Container>
  );
}
