"use client";

import LoadingSpinner from "@/components/ui/LoadingSpinner";
import TodayLaokaCard from "./TodayLaokaCard";
import useDashboardContent from "./hooks/useDashboardContent";

const DashboardContent: React.FC = () => {
	const { greeting, ingredients, isLoading, t, todayEntry, handleSave } = useDashboardContent();

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-20">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	return (
		<div className="space-y-4">
			<div>
				<h1 className="text-2xl font-semibold">{greeting}</h1>
				<p className="text-muted-foreground text-sm">{t("subtitle")}</p>
			</div>

			<TodayLaokaCard ingredients={ingredients} todayEntry={todayEntry} onSave={handleSave} />
		</div>
	);
};

export default DashboardContent;
