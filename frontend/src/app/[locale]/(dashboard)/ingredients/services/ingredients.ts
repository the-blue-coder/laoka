import api from "@/lib/api";
import type { TIngredient, TIngredientsResponse } from "@/types/ingredient";

export const ingredientsService = {
	getAll: (token?: string) =>
		api.get<TIngredientsResponse>("/api/ingredients?pagination=false", token),

	create: (name: string, token?: string) =>
		api.post<TIngredient>("/api/ingredients", { name }, token),

	update: (id: string, name: string, token?: string) =>
		api.patch<TIngredient>(`/api/ingredients/${id}`, { name }, token),

	delete: (id: string, token?: string) =>
		api.delete<void>(`/api/ingredients/${id}`, token),
};
