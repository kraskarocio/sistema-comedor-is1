import { ArrowBackIosNew, ArrowForwardIos } from '@mui/icons-material';
import { Box, CardMedia, Container, IconButton, Skeleton, Typography } from '@mui/material';
import MobileStepper from '@mui/material/MobileStepper';
import { useEffect, useState } from 'react';

//import { usePromotionsListQuery } from "@/services/usePromotionsQueries";

import mockData from '@/mocks/promotions.json';

// o donde lo tengas

//type Props = {
//  //onOpenDetail?: (id: number) => void;
//};

export function PromotionCarousel() {
  //const { data, isLoading, isError, error } = usePromotionsListQuery();
  //
  //const theme = useTheme();
  const data = { items: mockData };
  const isLoading = false;

  // Breakpoints responsivos de MUI
  //const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  //const isSm = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  //const isMd = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  //const isLg = useMediaQuery(theme.breakpoints.up('lg'));

  // Ajustar cuántos items por página según el tamaño de pantalla

  //const itemsPerPage = useMemo(() => {
  //  if (isXs) return 1;
  //  if (isSm) return 2;
  //  if (isMd) return 3;
  //  if (isLg) return 4;
  //  return 4;
  //}, [isXs, isSm, isMd, isLg]);
  //

  const itemsPerPage = 1;

  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    const preloadNext = () => {
      const nextIndex = Math.min(pageIndex + 1, data.items.length - 1);
      const nextItem = data.items[nextIndex];
      if (nextItem) {
        const img = new Image();
        img.src = nextItem.urlImage;
      }
    };
    preloadNext();
  }, [pageIndex, data.items]);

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

  //if (isError) {
  //  return (
  //    <Container maxWidth="lg" sx={{ py: 4 }}>
  //      <Alert severity="error">
  //        {error instanceof Error ? error.message : 'Oops, something went wrong'}
  //      </Alert>
  //    </Container>
  //  );
  //}

  if (!data || data.items.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            No items match your filters.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting the filters or search.
          </Typography>
        </Box>
      </Container>
    );
  }

  const startIndex = pageIndex * itemsPerPage;
  const visibleItems = data.items;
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
        <IconButton onClick={() => setPageIndex(Math.max(pageIndex - 1, 0))} disabled={pageIndex === 0}>
          <ArrowBackIosNew />
        </IconButton>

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
          <Box
            key={visibleItems[pageIndex].id}
            sx={{
              flex: `1 1 calc(${100 / itemsPerPage}% - 16px)`,
              maxWidth: `${100 / itemsPerPage}%`,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <CardMedia
              component="img"
              image={visibleItems[pageIndex].urlImage}
              alt={visibleItems[pageIndex].name}
              sx={{
                objectFit: 'cover',
              }}
            />
          </Box>
        </Box>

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
