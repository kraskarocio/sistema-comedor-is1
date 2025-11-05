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
  const [quantity, setQuantity] = useState(1);
  const { addToCart, cartItems, updateQuantity } = useCart();

  const out = (marketeable.stock ?? 0) <= 0;

  const syncCart = (qty: number) => {
    addToCart({
      id: marketeable.id,
      name: marketeable.name,
      price: marketeable.price,
      quantity: qty,
      urlImage: marketeable.urlImage,
      typeItem: marketeable.kind,
    });
  };

  const handleAdd = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!showQty) setShowQty(true);
    syncCart(quantity);
  };

  const handleQty = (next: number) => {
    setQuantity(next);

    if (next === 0) {
      setShowQty(false);
      setQuantity(1);
      return;
    }

    updateQuantity(marketeable.id, next);
  };

  useEffect(() => {
    if (typeof marketeable.stock === 'number') {
      setQuantity((q) => Math.min(q, Math.max(0, marketeable.stock)));
    }
  }, [marketeable.stock]);

  useEffect(() => {
    const existingItem = cartItems.find((item) => item.id === marketeable.id);
    if (existingItem) {
      setQuantity(existingItem.quantity);
      setShowQty(true);
    } else {
      setShowQty(false);
      setQuantity(1);
    }
  }, [cartItems, marketeable.id]);

  const existingItem = cartItems.find((item) => item.id === marketeable.id);

  return (
    <Card
      onClick={() => !out && onClick?.(marketeable.id)}
      sx={{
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
            WebkitLineClamp: 2,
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
          minHeight: 52,
          px: 2,
          py: 1,
        }}
      >
        {out ? (
          <Chip label="Currently Unavailable" color="error" size="medium" />
        ) : !existingItem ? (
          <Button variant="contained" color="success" onClick={handleAdd}>
            Add to cart
          </Button>
        ) : (
          <QuantityStepper value={quantity} onChange={handleQty} min={0} max={marketeable.stock} size={32} />
        )}
      </CardActions>
    </Card>
  );
}
