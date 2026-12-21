"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { ingredientsService } from "@/app/[locale]/(dashboard)/ingredients/services/ingredients";
import { dailyEntriesService } from "../../services/dailyEntries";
import type { TDailyEntry } from "@/types/dailyEntry";

const useDashboardContent = () => {
	const { getToken, isLoaded, isSignedIn } = useAuth();
	const queryClient = useQueryClient();
	const t = useTranslations("dashboard");
	const today = moment().format("YYYY-MM-DD");

	const greetings = t.raw("greetings") as string[];
	const greeting = greetings[moment().dayOfYear() % greetings.length];

	const { data: ingredientsData, isLoading: isLoadingIngredients } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["ingredients"],
		queryFn: async () => {
			const token = await getToken();
			return ingredientsService.getAll(token ?? undefined);
		},
	});

	const ingredients = ingredientsData?.member ?? [];

	const { data: todayData, isLoading: isLoadingToday } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["dailyEntries", "today", today],
		queryFn: async () => {
			const token = await getToken();
			return dailyEntriesService.getAll(today, token ?? undefined);
		},
	});

	const todayEntry = todayData?.member?.[0] ?? null;

	const saveMutation = useMutation({
		mutationFn: async ({ id, date, ingredientIds }: { id?: string; date: string; ingredientIds: string[] }) => {
			const token = await getToken();
			if (id) {
				return dailyEntriesService.update(id, ingredientIds, token ?? undefined);
			}
			return dailyEntriesService.create(date, ingredientIds, token ?? undefined);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["dailyEntries", "today", today] });
			queryClient.invalidateQueries({ queryKey: ["dailyEntries", "history"] });
		},
	});

	const handleSave = useCallback(
		async (entry: TDailyEntry | null, ingredientIds: string[]) => {
			await saveMutation.mutateAsync({
				id: entry?.id,
				date: today,
				ingredientIds,
			});
		},
		[saveMutation, today]
	);

	const isLoading = !isLoaded || isLoadingIngredients || isLoadingToday;

	return {
		greeting,
		ingredients,
		isLoading,
		todayEntry,
		handleSave,
		t,
	};
};

export default useDashboardContent;
