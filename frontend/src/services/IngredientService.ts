import {
  Ingredient,
  IngredientSchema,
} from "@/models/Ingredients.ts";
import { useQuery } from "@tanstack/react-query";
import { useAccessTokenGetter, useHandleResponse } from "./TokenContext";
import { BASE_API_URL } from "@/config/app-query-client";

export function ingredientList() {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery({
    queryKey: ["ingredients"],
    queryFn: async (): Promise<Ingredient[]> => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/ingredients`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      return handleResponse(response, (json) =>
        IngredientSchema.array().parse(json)
      );
    },
  });
}