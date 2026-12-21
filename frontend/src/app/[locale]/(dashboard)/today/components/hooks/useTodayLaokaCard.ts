"use client";

import type { TDailyEntry } from "@/types/dailyEntry";
import type { TIngredient } from "@/types/ingredient";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

const useTodayLaokaCard = ({
	ingredients,
	todayEntry,
	onSave,
}: {
	ingredients: TIngredient[];
	todayEntry: TDailyEntry | null;
	onSave: (entry: TDailyEntry | null, ingredientIds: string[]) => Promise<void>;
}) => {
	const t = useTranslations("dashboard");
	const [slotCount, setSlotCount] = useState(DEFAULT_SLOT_COUNT);
	const [slots, setSlots] = useState<(TIngredient | null)[]>([]);
	const [hasShuffled, setHasShuffled] = useState(false);
	const [isEditing, setIsEditing] = useState(false);
	const [isSaved, setIsSaved] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [saveError, setSaveError] = useState<string | null>(null);
	const initializedEntryId = useRef<string | undefined>(undefined);

	// Initialize slots from today's entry on first load - skip if same entry already initialized to avoid re-animation after save/refetch
	useEffect(() => {
		if (todayEntry) {
			if (initializedEntryId.current === todayEntry.id) {
				return;
			}
			initializedEntryId.current = todayEntry.id;
			const count = Math.min(todayEntry.ingredients.length, MAX_SLOTS);
			setSlotCount(count);
			setSlots(todayEntry.ingredients.slice(0, MAX_SLOTS));
			setIsSaved(true);
			setHasShuffled(true);
		} else {
			initializedEntryId.current = undefined;
			setSlotCount(DEFAULT_SLOT_COUNT);
			setSlots(new Array(DEFAULT_SLOT_COUNT).fill(null));
			setIsSaved(false);
			setHasShuffled(false);
		}
	}, [todayEntry]);

	const handleSlotCountChange = useCallback(
		(newCount: number) => {
			if (newCount < MIN_SLOTS || newCount > MAX_SLOTS) {
				return;
			}
			setSlotCount(newCount);
			setSlots((prev) => {
				if (newCount > prev.length) {
					return [...prev, ...new Array(newCount - prev.length).fill(null)];
				}
				return prev.slice(0, newCount);
			});
			setIsSaved(false);
		},
		[]
	);

	const handleShuffle = useCallback(() => {
		if (ingredients.length === 0) {
			return;
		}

		const shuffled = [...ingredients].sort(() => Math.random() - 0.5);
		const picked = shuffled.slice(0, slotCount);
		const result: (TIngredient | null)[] = [...picked];

		while (result.length < slotCount) {
			result.push(null);
		}

		setSlots(result);
		setHasShuffled(true);
		setIsSaved(false);
		setSaveError(null);
	}, [ingredients, slotCount]);

	const handleSave = useCallback(async () => {
		const ingredientIds = slots
			.filter((slot): slot is TIngredient => slot !== null)
			.map((slot) => slot.id);

		if (ingredientIds.length === 0) {
			setSaveError(t("saveErrorEmpty"));
			return;
		}

		setIsSaving(true);
		setSaveError(null);

		try {
			await onSave(todayEntry, ingredientIds);
			setIsEditing(false);
			setIsSaved(true);
		} catch (err) {
			setSaveError(err instanceof Error ? err.message : t("saveError"));
		} finally {
			setIsSaving(false);
		}
	}, [slots, todayEntry, onSave, t]);

	const handleDecrement = useCallback(() => {
		handleSlotCountChange(slotCount - 1);
	}, [handleSlotCountChange, slotCount]);

	const handleEdit = useCallback(() => {
		setIsEditing(true);
	}, []);

	const handleIncrement = useCallback(() => {
		handleSlotCountChange(slotCount + 1);
	}, [handleSlotCountChange, slotCount]);

	const canSave = hasShuffled && !isSaving;
	const isEmptyIngredients = ingredients.length === 0;
	const isSavedAndLocked = isSaved && !isEditing;

	return {
		canSave,
		hasShuffled,
		isEmptyIngredients,
		isSaved,
		isSavedAndLocked,
		isSaving,
		maxSlots: MAX_SLOTS,
		minSlots: MIN_SLOTS,
		saveError,
		slotCount,
		slots,
		handleDecrement,
		handleEdit,
		handleIncrement,
		handleSave,
		handleShuffle,
		handleSlotCountChange,
		t,
	};
};

const DEFAULT_SLOT_COUNT = 2;
const MAX_SLOTS = 6;
const MIN_SLOTS = 1;

export default useTodayLaokaCard;
