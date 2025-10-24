import { Button, Card, CardActions, CardContent, CardMedia, Chip, Typography } from "@mui/material";
import { useEffect, useState } from "react";

import type { Product } from "../../models/Product";
import { QuantityStepper } from "../QuantityStepper/QuantityStepper";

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
        // Fill grid cell and stabilize internal layout
        height: "100%",
        display: "flex",
        flexDirection: "column",
        width: "100%", // don’t constrain with maxWidth inside a grid
        cursor: out ? "default" : "pointer",
        position: "relative",
        "&:hover": { transform: !out ? "translateY(-2px)" : "none", boxShadow: !out ? 3 : 1 },
        transition: "transform 120ms ease, box-shadow 120ms ease",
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

      <CardContent sx={{ flexGrow: 1 }}>
        <Typography variant="h6" noWrap>
          {product.name}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 0.5,
            display: "-webkit-box",
            WebkitLineClamp: 2, // clamp to 2 lines
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {product.description ?? "—"}
        </Typography>

        <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1 }}>
          {new Intl.NumberFormat(undefined, { style: "currency", currency: "ARS" }).format(product.price)}
        </Typography>
      </CardContent>

      <CardActions
        sx={{
          mt: "auto",
          alignItems: "center",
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
          <QuantityStepper value={qty} onChange={handleQty} min={0} max={product.maxStockPossible} size={32} />
        )}
      </CardActions>
    </Card>
  );
}
