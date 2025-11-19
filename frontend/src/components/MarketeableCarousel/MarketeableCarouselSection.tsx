import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Box, Container, IconButton, Typography } from '@mui/material';

import type { MarketeableFilters } from '@/models/Marketeable';
import { Endpoint } from '@/services/MenuService';

import { MarketeableCarousel } from './MarketeableCarousel';

type Props = {
  endpoint: Endpoint;
  filters: MarketeableFilters & { onPageChange: (page: number) => void };
  onOpenDetail?: (id: number) => void;
  title: string;
  onMore?: () => void;
};

export function MarketeableCarouselSection({ endpoint, filters, onOpenDetail, title, onMore }: Props) {
  return (
    <Container maxWidth="lg" sx={{ py: 3, position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="h4" noWrap>
          {title}
        </Typography>
        <IconButton onClick={() => onMore?.()}>
          <ArrowForwardIcon />
        </IconButton>
      </Box>
      <MarketeableCarousel endpoint={endpoint} filters={filters} onOpenDetail={onOpenDetail} />
    </Container>
  );
}
