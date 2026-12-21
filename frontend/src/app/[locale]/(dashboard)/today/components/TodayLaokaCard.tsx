"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, ChefHat, Minus, Pencil, Plus, Save, Shuffle } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "@/lib/i18n";
import useTodayLaokaCard from "./hooks/useTodayLaokaCard";
import type { TDailyEntry } from "@/types/dailyEntry";
import type { TIngredient } from "@/types/ingredient";

const TodayLaokaCard: React.FC<TTodayLaokaCardProps> = ({ ingredients, todayEntry, onSave }) => {
	const {
		canSave,
		isEmptyIngredients,
		isSaved,
		isSavedAndLocked,
		maxSlots,
		minSlots,
		saveError,
		slotCount,
		slots,
		handleDecrement,
		handleEdit,
		handleIncrement,
		handleSave,
		handleShuffle,
		t,
	} = useTodayLaokaCard({ ingredients, todayEntry, onSave });

	return (
		<Card className="rounded-lg border bg-card">
			<CardHeader>
				<div className="flex items-center gap-2 text-accent-primary">
					<ChefHat className="h-5 w-5 " />
					<CardTitle className="text-lg font-semibold">{t("todayTitle")}</CardTitle>
				</div>
				<p className="text-sm text-muted-foreground">{t("todaySubtitle")}</p>
			</CardHeader>
			<CardContent className="space-y-4">
				{/* Slot count selector - hidden when saved and not editing */}
				{!isSavedAndLocked && (
					<div className="flex items-center gap-4">
						<span className="text-sm font-medium">{t("slotCountLabel")}</span>
						<div className="flex items-center gap-2">
							<button
								onClick={handleDecrement}
								disabled={slotCount <= minSlots}
								className={`flex items-center justify-center w-8 h-8 rounded-md border transition-colors ${
									slotCount <= minSlots ? "opacity-40 pointer-events-none" : "hover:bg-accent cursor-pointer"
								}`}
							>
								<Minus size={14} />
							</button>
							<span className="w-6 text-center text-sm font-semibold">{slotCount}</span>
							<button
								onClick={handleIncrement}
								disabled={slotCount >= maxSlots}
								className={`flex items-center justify-center w-8 h-8 rounded-md border transition-colors ${
									slotCount >= maxSlots ? "opacity-40 pointer-events-none" : "hover:bg-accent cursor-pointer"
								}`}
							>
								<Plus size={14} />
							</button>
						</div>
					</div>
				)}

				{/* Ingredient slots */}
				<div className="flex flex-wrap gap-3 items-center perspective-[1000px]">
					{slots.map((slot, index) => (
						<React.Fragment key={`slot-${index}-${slot?.id ?? "placeholder"}`}>
							{index > 0 && <span className="text-sm text-muted-foreground">+</span>}
							<motion.div
								initial={{ opacity: 0, rotateY: -90, scale: 0.8 }}
								animate={{ opacity: 1, rotateY: 0, scale: 1 }}
								transition={{ duration: 0.35, delay: index * 0.08 }}
								className="flex items-center justify-center rounded-lg border bg-background p-4 min-h-20 min-w-25"
							>
								{slot ? (
									<span className="text-sm font-medium text-center">{slot.name}</span>
								) : (
									<span className="text-2xl text-muted-foreground">?</span>
								)}
							</motion.div>
						</React.Fragment>
					))}
				</div>

				{/* Empty ingredients prompt */}
				{isEmptyIngredients && (
					<p className="text-sm text-muted-foreground">
						{t("emptyIngredientsPrompt")}{" "}
						<Link href="/ingredients" className="text-accent-primary underline cursor-pointer">
							{t("addIngredientsLink")}
						</Link>
					</p>
				)}

				{/* Actions */}
				<div className="flex items-center gap-3">
					{isSavedAndLocked ? (
						<Button onClick={handleEdit} variant="outline" className="cursor-pointer gap-2">
							<Pencil size={16} />
							{t("edit")}
						</Button>
					) : (
						<>
							<Button onClick={handleShuffle} disabled={isEmptyIngredients} variant="outline" className="cursor-pointer gap-2">
								<Shuffle size={16} />
								{t("shuffle")}
							</Button>
							<Button onClick={handleSave} disabled={!canSave} className="cursor-pointer gap-2">
								{isSaved ? (
									<>
										<Check size={16} />
										{t("saved")}
									</>
								) : (
									<>
										<Save size={16} />
										{t("save")}
									</>
								)}
							</Button>
						</>
					)}
				</div>

				{saveError && <p className="-mt-1 text-sm text-destructive">{saveError}</p>}
			</CardContent>
		</Card>
	);
};

type TTodayLaokaCardProps = {
	ingredients: TIngredient[];
	todayEntry: TDailyEntry | null;
	onSave: (entry: TDailyEntry | null, ingredientIds: string[]) => Promise<void>;
};

export default TodayLaokaCard;
