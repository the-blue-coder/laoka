import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatAmount = (value: number | undefined, locale: string = "fr-FR"): string => {
	if (value === undefined || isNaN(value)) {
		return "";
	}

	return value.toLocaleString(locale, { maximumFractionDigits: 0, minimumFractionDigits: 0 });
};

export const getPaginationPages = (currentPage: number, totalPages: number): (number | "...")[] => {
	if (totalPages <= 7) {
		return Array.from({ length: totalPages }, (_, i) => i + 1);
	}

	const pages: (number | "...")[] = [1];

	if (currentPage > 3) {
		pages.push("...");
	}

	const start = Math.max(2, currentPage - 1);
	const end = Math.min(totalPages - 1, currentPage + 1);

	for (let i = start; i <= end; i++) {
		pages.push(i);
	}

	if (currentPage < totalPages - 2) {
		pages.push("...");
	}

	pages.push(totalPages);

	return pages;
};
