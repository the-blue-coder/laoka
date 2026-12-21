import type { TIngredient } from "./ingredient";

export type TDailyEntry = {
	id: string;
	date: string;
	ingredients: TIngredient[];
	createdAt: string;
	updatedAt: string;
};

export type TDailyEntriesResponse = {
	member: TDailyEntry[];
	totalItems: number;
};
