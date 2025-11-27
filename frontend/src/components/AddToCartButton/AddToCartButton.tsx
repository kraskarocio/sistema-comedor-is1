import { IconButton, Tooltip } from '@mui/material';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useCart } from '@/contexts/CartContext';
import { Marketeable } from '@/models/Marketeable';

import { QuantityStepper } from '../QuantityStepper/QuantityStepper';

type Props = {
  marketeable: Marketeable;
};

export function AddToCartButton({ marketeable }: Props) {
  const [showQty, setShowQty] = useState(false);
  const { addToCart, cartItems, updateQuantity } = useCart();

  const existingItem = cartItems.find((item) => item.id === marketeable.id);
  const quantity = existingItem?.quantity ?? 1;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!showQty) setShowQty(true);

    addToCart({
      id: marketeable.id,
      name: marketeable.name,
      price: marketeable.price,
      quantity: 1,
      urlImage: marketeable.urlImage,
      typeItem: marketeable.kind,
    });
  };

  const handleQty = (next: number) => {
    if (next === 0) {
      setShowQty(false);
      updateQuantity(marketeable.id, 0);
      return;
    }
    updateQuantity(marketeable.id, next);
  };

  useEffect(() => {
    setShowQty(!!existingItem);
  }, [existingItem]);

  return (
    <>
      {!showQty ? (
        <Tooltip title="Add to cart">
          <IconButton
            data-testid="add-to-cart-button"
            onClick={handleAdd}
            sx={{
              backgroundColor: 'success.main',
              color: 'white',
              '&:hover': {
                backgroundColor: 'success.dark',
              },
              width: 48,
              height: 48,
            }}
          >
            <Plus size={24} />
          </IconButton>
        </Tooltip>
      ) : (
        <QuantityStepper value={quantity} onChange={handleQty} min={0} max={marketeable.stock} size={32} />
      )}
    </>
  );
}
