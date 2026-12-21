import api from "@/lib/api";
import type { TDailyEntriesResponse, TDailyEntry } from "@/types/dailyEntry";

export const dailyEntriesService = {
	getAll: (date?: string, token?: string) =>
		api.get<TDailyEntriesResponse>(
			`/api/daily-entries${date ? `?date=${date}` : ""}`,
			token
		),

	getHistory: (page: number, today: string, token?: string) =>
		api.get<TDailyEntriesResponse>(
			`/api/daily-entries?date[strictly_before]=${today}&itemsPerPage=50&page=${page}`,
			token
		),

	create: (date: string, ingredientIds: string[], token?: string) =>
		api.post<TDailyEntry>("/api/daily-entries", { date, ingredientIds }, token),

	update: (id: string, ingredientIds: string[], token?: string) =>
		api.patch<TDailyEntry>(`/api/daily-entries/${id}`, { ingredientIds }, token),
};
