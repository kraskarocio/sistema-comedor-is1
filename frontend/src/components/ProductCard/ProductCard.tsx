import { useEffect, useState } from "react";
import { Card, CardMedia, CardContent, CardActions, Typography, Button, Chip } from "@mui/material";

import type { Product } from "../../models/Product"; // actualizar tipo si quieres
import { QuantityStepper } from "../QuantityStepper/QuantityStepper"; // mantenemos tu stepper actual

type Props = {
  product: Product;
  onClick?: (id: number) => void;
  onAddToCart?: (id: number, qty: number) => void;
  onQuantityChange?: (id: number, qty: number) => void;
};

export function ProductCard({ product, onClick, onAddToCart, onQuantityChange }: Props) {
  const [showQty, setShowQty] = useState(false);
  const [qty, setQty] = useState(1);

  const out = (product.maxStockPossible ?? 0) <= 0;

  const handleAdd = () => {
    if (!showQty) setShowQty(true);
    onAddToCart?.(product.id, qty);
  };

  const handleQty = (next: number) => {
    setQty(next);
    onQuantityChange?.(product.id, next);
    if (next === 0) {
      setShowQty(false);
      setQty(1);
    }
  };

  useEffect(() => {
    if (typeof product.maxStockPossible === "number") {
      setQty((q) => Math.min(q, Math.max(0, product.maxStockPossible)));
    }
  }, [product.maxStockPossible]);

  return (
    <Card
      onClick={() => !out && onClick?.(product.id)}
      sx={{
        maxWidth: 345,
        cursor: out ? "default" : "pointer",
        position: "relative",
        "&:hover": { transform: !out ? "translateY(-2px)" : "none", boxShadow: !out ? 3 : 1 },
        transition: "all 0.12s ease",
      }}
    >
      <CardMedia
        component="img"
        image={product.urlImage}
        alt={product.name}
        sx={{
          aspectRatio: "4/3",
          objectFit: "cover",
          filter: out ? "grayscale(100%) brightness(0.85) contrast(0.95)" : "none",
        }}
      />

      <CardContent>
        <Typography variant="h6">{product.name}</Typography>
        <Typography variant="body2" color="text.secondary">
          {product.description ?? "—"}
        </Typography>
        <Typography variant="subtitle1" fontWeight="bold">
          {new Intl.NumberFormat(undefined, { style: "currency", currency: "ARS" }).format(product.price)}
        </Typography>
      </CardContent>

      <CardActions sx={{ justifyContent: "space-between" }}>
        {out ? (
          <Chip label="Currently Unavailable" color="error" />
        ) : !showQty ? (
          <Button variant="contained" color="success" onClick={handleAdd}>
            Add to cart
          </Button>
        ) : (
          <QuantityStepper value={qty} onChange={handleQty} min={0} max={product.maxStockPossible} size={32} />
        )}
      </CardActions>
    </Card>
  );
}
