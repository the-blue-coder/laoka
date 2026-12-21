import { z } from "zod";

export const ingredientSchema = z.object({
	name: z.string().min(1, "Name is required").max(100, "Name must be 100 characters or fewer"),
});

export const createIngredientBatchSchema = (emptyError: string) => z.object({
	names: z.string().superRefine((val, ctx) => {
		const lines = val.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
		if (lines.length === 0) {
			ctx.addIssue({ code: z.ZodIssueCode.custom, message: emptyError });
		}
	}),
});

export type TIngredientFormData = z.infer<typeof ingredientSchema>;
export type TIngredientBatchFormData = { names: string };
