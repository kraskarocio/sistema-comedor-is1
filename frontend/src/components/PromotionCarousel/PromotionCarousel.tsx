import { ArrowBackIosNew, ArrowForwardIos } from '@mui/icons-material';
import { Alert, Box, CardMedia, Container, IconButton, Skeleton, Typography } from '@mui/material';
import MobileStepper from '@mui/material/MobileStepper';
import { useEffect, useMemo, useState } from 'react';

//import mockData from '@/mocks/promotions.json';
import { usePromotionsListQuery } from '@/services/usePromotionsQueries';

// o donde lo tengas

//type Props = {
//  //onOpenDetail?: (id: number) => void;
//};
//

const isHttpUrl = (s: unknown): s is string => typeof s === 'string' && /^https?:\/\//i.test(s);

export function PromotionCarousel() {
  const { data, isLoading, isError, error } = usePromotionsListQuery();
  //
  //const theme = useTheme();
  // const data = { items: mockData };
  // const isLoading = false;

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
  const slides = useMemo(
    () =>
      (data ?? []).filter((p) => isHttpUrl(p.urlImage)).map((p) => ({ id: p.id, name: p.name, urlImage: p.urlImage! })),
    [data],
  );
  const itemsPerPage = 1;

  const [pageIndex, setPageIndex] = useState(0);
  useEffect(() => {
    if (slides.length === 0) return;
    const next = Math.min(pageIndex + 1, slides.length - 1);
    const img = new Image();
    img.src = slides[next].urlImage;
  }, [pageIndex, slides]);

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
        <Alert severity="error">{error instanceof Error ? error.message : 'Oops, something went wrong'}</Alert>
      </Container>
    );
  }

  if (slides.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>
            No promotions with images to show.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Add a promotion image to feature it here.
          </Typography>
        </Box>
      </Container>
    );
  }
  const maxSteps = Math.ceil(slides.length / itemsPerPage);
  const canPrev = pageIndex > 0;
  const canNext = pageIndex < maxSteps - 1;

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
        <IconButton onClick={() => setPageIndex((i) => Math.max(i - 1, 0))} disabled={!canPrev}>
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
            key={slides[pageIndex].id}
            sx={{
              flex: `1 1 calc(${100 / itemsPerPage}% - 16px)`,
              maxWidth: `${100 / itemsPerPage}%`,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <CardMedia
              component="img"
              image={slides[pageIndex].urlImage}
              alt={slides[pageIndex].name}
              sx={{ objectFit: 'cover' }}
            />
          </Box>
        </Box>

        <IconButton onClick={() => setPageIndex((i) => Math.min(i + 1, maxSteps - 1))} disabled={!canNext}>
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
