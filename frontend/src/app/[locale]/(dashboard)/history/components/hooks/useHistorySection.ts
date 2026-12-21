"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { type MouseEvent, useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { dailyEntriesService } from "@/app/[locale]/(dashboard)/today/services/dailyEntries";
import { getPaginationPages } from "@/lib/utils";

const useHistorySection = () => {
	const { getToken, isLoaded, isSignedIn } = useAuth();
	const t = useTranslations("dashboard");
	const today = moment().format("YYYY-MM-DD");
	const [page, setPage] = useState(1);

	const { data, isFetching, isLoading } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["dailyEntries", "history", page],
		queryFn: async () => {
			const token = await getToken();
			return dailyEntriesService.getHistory(page, today, token ?? undefined);
		},
	});

	const entries = data?.member ?? [];
	const totalItems = data?.totalItems ?? 0;
	const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

	const handlePageChange = useCallback((newPage: number) => {
		if (newPage >= 1 && newPage <= totalPages) {
			setPage(newPage);
		}
	}, [totalPages]);

	const handleNextPage = useCallback(() => {
		handlePageChange(page + 1);
	}, [handlePageChange, page]);

	const handlePageButtonClick = useCallback((e: MouseEvent<HTMLButtonElement>) => {
		const p = Number(e.currentTarget.dataset.page);
		if (!isNaN(p)) {
			handlePageChange(p);
		}
	}, [handlePageChange]);

	const handlePreviousPage = useCallback(() => {
		handlePageChange(page - 1);
	}, [handlePageChange, page]);

	const pageNumbers = getPaginationPages(page, totalPages);

	return {
		entries,
		isFetchingPage: isFetching && !isLoading,
		isLoading: !isLoaded || isLoading,
		page,
		pageNumbers,
		totalPages,
		handleNextPage,
		handlePageButtonClick,
		handlePreviousPage,
		t,
	};
};

const ITEMS_PER_PAGE = 50;

export default useHistorySection;
