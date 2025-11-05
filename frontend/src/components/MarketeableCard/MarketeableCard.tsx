import { Button, Card, CardActions, CardContent, CardMedia, Chip, Typography } from '@mui/material';
import { useEffect, useState } from 'react';

import { useCart } from '@/contexts/CartContext';

import type { Marketeable } from '../../models/Marketeable';
import { QuantityStepper } from '../QuantityStepper/QuantityStepper';

type Props = {
  marketeable: Marketeable;
  onClick?: (id: number) => void;
};

export function MarketeableCard({ marketeable, onClick }: Props) {
  const [showQty, setShowQty] = useState(false);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();

  const out = (marketeable.stock ?? 0) <= 0;

  const handleAdd = () => {
    if (!showQty) setShowQty(true);
    addToCart({
      id: marketeable.id,
      name: marketeable.name,
      price: marketeable.price,
      // discount: marketeable?.discount ?? 0,
      quantity: qty,
      urlImage: marketeable.urlImage,
      typeItem: 'PRODUCT',
    });
  };

  const handleQty = (next: number) => {
    setQty(next);
    if (next === 0) {
      setShowQty(false);
      setQty(1);
    }
  };

  useEffect(() => {
    if (typeof marketeable.stock === 'number') {
      setQty((q) => Math.min(q, Math.max(0, marketeable.stock)));
    }
  }, [marketeable.stock]);

  return (
    <Card
      onClick={() => !out && onClick?.(marketeable.id)}
      sx={{
        // Fill grid cell and stabilize internal layout
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        cursor: out ? 'default' : 'pointer',
        position: 'relative',
        '&:hover': { transform: !out ? 'translateY(-2px)' : 'none', boxShadow: !out ? 3 : 1 },
        transition: 'transform 120ms ease, box-shadow 120ms ease',
      }}
    >
      <CardMedia
        component="img"
        image={marketeable.urlImage}
        alt={marketeable.name}
        sx={{
          aspectRatio: '4/3',
          objectFit: 'cover',
          filter: out ? 'grayscale(100%) brightness(0.85) contrast(0.95)' : 'none',
        }}
      />

      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" noWrap>
          {marketeable.name}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 0.5,
            display: '-webkit-box',
            WebkitLineClamp: 2, // clamp to 2 lines
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {marketeable.description ?? '—'}
        </Typography>

        <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1 }}>
          {new Intl.NumberFormat(undefined, { style: 'currency', currency: 'ARS' }).format(marketeable.price)}
        </Typography>
      </CardContent>

      <CardActions
        sx={{
          mt: 'auto',
          alignItems: 'center',
          // normalize the row height regardless of control used
          minHeight: 52, // tweak 52–60 to your taste
          px: 2,
          py: 1,
        }}
      >
        {out ? (
          <Chip label="Currently Unavailable" color="error" size="medium" />
        ) : !showQty ? (
          <Button variant="contained" color="success" onClick={handleAdd}>
            Add to cart
          </Button>
        ) : (
          <QuantityStepper value={qty} onChange={handleQty} min={0} max={marketeable.stock} size={32} />
        )}
      </CardActions>
    </Card>
  );
}
