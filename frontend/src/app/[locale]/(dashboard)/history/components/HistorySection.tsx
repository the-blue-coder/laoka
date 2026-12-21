"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import moment from "moment";
import useHistorySection from "./hooks/useHistorySection";

const HistorySection: React.FC = () => {
	const { entries, isFetchingPage, isLoading, page, pageNumbers, totalPages, handleNextPage, handlePageButtonClick, handlePreviousPage, t } = useHistorySection();

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-12">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	if (entries.length === 0) {
		return (
			<div className="py-8 text-center">
				<p className="text-muted-foreground text-sm">{t("historyEmpty")}</p>
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<h2 className="text-xl font-semibold">{t("historyTitle")}</h2>

			<div className={`transition-opacity duration-150 ${isFetchingPage ? "opacity-50 pointer-events-none" : "opacity-100"}`}>
				<table className="w-full text-sm">
					<thead>
						<tr className="border-b">
							<th className="py-2 pr-6 text-left font-medium text-muted-foreground w-48">{t("historyDate")}</th>
							<th className="py-2 text-left font-medium text-muted-foreground">{t("historyIngredients")}</th>
						</tr>
					</thead>
					<tbody>
						{entries.map((entry) => (
							<tr key={entry.id} className="border-b last:border-0">
								<td className="py-3 pr-6 font-medium align-top whitespace-nowrap">
									{moment(entry.date).format("ddd, MMM D")}
								</td>
								<td className="py-3">
									{entry.ingredients.length === 0 ? (
										<span className="text-muted-foreground">{t("historyNoIngredients")}</span>
									) : (
										<div className="flex flex-wrap gap-2">
											{entry.ingredients.map((ingredient, index) => (
												<React.Fragment key={ingredient.id}>
													{index > 0 && (
														<span className="text-xs text-muted-foreground self-center">+</span>
													)}
													<span className="inline-flex items-center rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
														{ingredient.name}
													</span>
												</React.Fragment>
											))}
										</div>
									)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{totalPages > 1 && (
				<div className="flex items-center justify-center gap-1 pt-2">
					<Button
						onClick={handlePreviousPage}
						disabled={page === 1}
						variant="outline"
						size="sm"
						className="cursor-pointer"
					>
						{t("previousPage")}
					</Button>

					{pageNumbers.map((p, index) =>
						p === "..." ? (
							<span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">…</span>
						) : (
							<Button
								key={p}
								data-page={p}
								onClick={handlePageButtonClick}
								variant={p === page ? "default" : "outline"}
								size="sm"
								className="cursor-pointer w-9"
							>
								{p}
							</Button>
						)
					)}

					<Button
						onClick={handleNextPage}
						disabled={page === totalPages}
						variant="outline"
						size="sm"
						className="cursor-pointer"
					>
						{t("nextPage")}
					</Button>
				</div>
			)}
		</div>
	);
};

export default HistorySection;
