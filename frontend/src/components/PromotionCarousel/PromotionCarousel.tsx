import { Box, Container, Skeleton, Typography, IconButton, CardMedia, Alert } from "@mui/material";
import { ArrowBackIosNew, ArrowForwardIos } from '@mui/icons-material';
import { useEffect, useState } from "react";

import MobileStepper from '@mui/material/MobileStepper';
import { usePromotionsListQuery } from "@/services/usePromotionsQueries";

//import mockData from "@/mocks/promotions.json"; // o donde lo tengas

//type Props = {
//  //onOpenDetail?: (id: number) => void;
//};

export function PromotionCarousel() {
  const { data, isLoading, isError, error } = usePromotionsListQuery();
	
  const itemsPerPage = 1;

  const [pageIndex, setPageIndex] = useState(0);

	useEffect(() => {
		if (!data) return;
		const preloadNext = () => {
			const nextIndex = Math.min(pageIndex + 1, data.length - 1);
			const nextItem = data[nextIndex];
			if (nextItem?.urlImage) {
				const img = new Image();
				img.src = nextItem.urlImage;
			}
		};
		preloadNext();
	}, [pageIndex, data]);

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

  if (!data || data.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" gutterBottom>No promotions for now.</Typography>
        </Box>
      </Container>
    );
  }

  const startIndex = pageIndex * itemsPerPage;
  const visibleItems = data
  const maxSteps = Math.ceil(data.length / itemsPerPage);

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
        <IconButton
          onClick={() => setPageIndex(Math.max(pageIndex - 1, 0))}
          disabled={pageIndex === 0}
        >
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
						< CardMedia
							component="img"
							image={visibleItems[pageIndex].urlImage ?? undefined}
							alt={visibleItems[pageIndex].name ?? 'Promotion Image'}
							sx={{
								objectFit: "cover",
							}}
						/>
					</Box>
        </Box>

        <IconButton
          onClick={() => setPageIndex(Math.min(pageIndex + 1, maxSteps - 1))}
          disabled={startIndex + itemsPerPage >= data.length}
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
