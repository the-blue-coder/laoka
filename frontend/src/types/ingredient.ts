export type TIngredient = {
	id: string;
	name: string;
	createdAt: string;
	updatedAt: string;
};

export type TIngredientsResponse = {
	member: TIngredient[];
	totalItems: number;
};
