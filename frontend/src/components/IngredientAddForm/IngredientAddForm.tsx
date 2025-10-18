// components/IngredientAddForm/IngredientAddForm.tsx
import { Alert, Box, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import * as React from "react";

import type { IngredientInput } from "../../models/Ingredient";

export type IngredientFormProps = {
  initialValues?: IngredientInput;
  errors?: Partial<Record<keyof IngredientInput, string>>;
  submitting?: boolean;
  serverError?: string;
  onSubmit: (values: IngredientInput) => void;
  onCancel?: () => void;
};

// Adjust to your real DB limits:
const NAME_MAX = 100;
const DESC_MAX = 500;

export default function IngredientAddForm({
  initialValues = { name: "", description: "", stock: 0 },
  errors = {},
  submitting = false,
  serverError,
  onSubmit,
  onCancel,
}: IngredientFormProps) {
  const [values, setValues] = React.useState<IngredientInput>(initialValues);

  const handleChange =
    (field: keyof IngredientInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = e.target;
      setValues((v) => {
        if (field === "stock") {
          // Allow clearing the number field without forcing 0
          const next = value === "" ? Number.NaN : Number(value);
          return { ...v, stock: next };
        }
        return { ...v, [field]: value };
      });
    };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: String(values.name ?? "").trim(),
      description: String(values.description ?? "").trim(),
      stock: Number(values.stock ?? 0),
    });
  };

  return (
    <Paper elevation={2} sx={{ p: 3, maxWidth: 720, mx: "auto" }}>
      <Typography variant="h5" sx={{ mb: 2 }}>
        Add ingredient
      </Typography>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <Stack spacing={2}>
          <TextField
            name="name"
            label="Name"
            value={values.name}
            onChange={handleChange("name")}
            error={Boolean(errors.name)}
            helperText={errors.name ?? `Max ${NAME_MAX} characters`}
            inputProps={{ maxLength: NAME_MAX }}
            required
            fullWidth
            autoComplete="off"
          />

          <TextField
            name="description"
            label="Description"
            value={values.description}
            onChange={handleChange("description")}
            error={Boolean(errors.description)}
            helperText={errors.description ?? `Max ${DESC_MAX} characters`}
            inputProps={{ maxLength: DESC_MAX }}
            required
            fullWidth
            multiline
            minRows={3}
            autoComplete="off"
          />

          <TextField
            name="stock"
            label="Stock"
            type="number"
            value={Number.isNaN(values.stock) ? "" : values.stock}
            onChange={handleChange("stock")}
            error={Boolean(errors.stock)}
            helperText={errors.stock ?? "Must be an integer ≥ 0"}
            inputProps={{ min: 0, step: 1 }}
            required
            fullWidth
            autoComplete="off"
          />

          {serverError && <Alert severity="error">{serverError}</Alert>}

          <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ pt: 1 }}>
            {onCancel && (
              <Button variant="text" onClick={onCancel} disabled={submitting}>
                Cancel
              </Button>
            )}
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? "Saving..." : "Save"}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Paper>
  );
}
