import { Box, Chip } from '@mui/material';

import { CategoryDTO } from '@/models/CategoryDTO';

type Props = {
  categories: CategoryDTO[];
  maxHeight?: number;
};

export function CategoryScrollableSectionVertical({ categories, maxHeight = 70 }: Props) {
  return (
    <Box
      sx={{
        mt: 0.5,
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        whiteSpace: 'nowrap',
        maxHeight: maxHeight,
        gap: 0.5,
        pb: 0.5,
        WebkitOverflowScrolling: 'touch',
        scrollbarWidth: 'none', // Firefox
        '&::-webkit-scrollbar': { display: 'none' }, // Chrome/Safari
      }}
    >
      {categories.map((cat) => (
        <Chip
          key={cat.id}
          label={cat.name}
          size="small"
          color="primary"
          variant="outlined"
          sx={{
            flexShrink: 0,
            fontSize: '0.75rem',
            height: 24,
          }}
        />
      ))}
    </Box>
  );
}
