import { Alert, Box, Container, Skeleton, Typography, IconButton, useMediaQuery, useTheme } from "@mui/material";
import { ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';
import { useState, useMemo } from "react";

import type { MarketeableFilters } from "@/models/Marketeable";
import { MarketeableCard } from "../MarketeableCard/MarketeableCard";
import { Endpoint, useMarketeableList } from "@/services/MenuService";

import MobileStepper from '@mui/material/MobileStepper';

type Props = {
  endpoint: Endpoint;
  filters: MarketeableFilters & { onPageChange: (page: number) => void };
  onOpenDetail?: (id: number) => void;
};

export function MarketeableCarousel({ endpoint, filters, onOpenDetail }: Props) {
  const { data, isLoading, isError, error } = useMarketeableList(endpoint, filters);
  const theme = useTheme();

  // Breakpoints responsivos de MUI
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const isSm = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isMd = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const isLg = useMediaQuery(theme.breakpoints.up('lg'));

  // Ajustar cuántos items por página según el tamaño de pantalla
  const itemsPerPage = useMemo(() => {
    if (isXs) return 1;
    if (isSm) return 2;
    if (isMd) return 3;
    if (isLg) return 4;
    return 4;
  }, [isXs, isSm, isMd, isLg]);

  const [pageIndex, setPageIndex] = useState(0);

  if (isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Box display="flex" gap={2} flexWrap="wrap" justifyContent="center">
          {Array.from({ length: itemsPerPage }).map((_, i) => (
            <Skeleton key={i} variant="rectangular" width={280} height={220} sx={{ borderRadius: 2 }} />
          ))}
        </Box>
      </Container>
    );
  }

  if (isError) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">
          {error instanceof Error ? error.message : 'Oops, something went wrong'}
        </Alert>
      </Container>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>No items match your filters.</Typography>
          <Typography variant="body2" color="text.secondary">Try adjusting the filters or search.</Typography>
        </Box>
      </Container>
    );
  }

  const startIndex = pageIndex * itemsPerPage;
  const visibleItems = data.items.slice(startIndex, startIndex + itemsPerPage);
  const maxSteps = Math.ceil(data.items.length / itemsPerPage);

  return (
    <Box sx={{ py: 3, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Box
        sx={{
          py: 2,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Botón izquierdo */}
        <IconButton
          onClick={() => setPageIndex(Math.max(pageIndex - 1, 0))}
          disabled={pageIndex === 0}
        >
          <ArrowBackIos />
        </IconButton>

        {/* Carrusel */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            flexGrow: 1,
            justifyContent: 'center',
            flexWrap: 'nowrap',
            overflow: 'visible',
          }}
        >
          {visibleItems.map(item => (
            <Box
              key={item.id}
              sx={{
                flex: `1 1 calc(${100 / itemsPerPage}% - 16px)`,
                maxWidth: `${100 / itemsPerPage}%`,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <MarketeableCard
                marketeable={item}
                onClick={() => onOpenDetail?.(item.id)}
              />
            </Box>
          ))}
        </Box>

        {/* Botón derecho */}
        <IconButton
          onClick={() => setPageIndex(Math.min(pageIndex + 1, maxSteps - 1))}
          disabled={startIndex + itemsPerPage >= data.items.length}
        >
          <ArrowForwardIos />
        </IconButton>
      </Box>

      <MobileStepper
        variant="dots"
        steps={maxSteps}
        position="static"
        activeStep={pageIndex}
        sx={{ maxWidth: 400, flexGrow: 1 }}
        nextButton={<></>}
        backButton={<></>}
      />
    </Box>
  );
}
