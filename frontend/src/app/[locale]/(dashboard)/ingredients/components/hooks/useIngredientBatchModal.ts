"use client";

import { createIngredientBatchSchema, type TIngredientBatchFormData } from "@/schemas/ingredient";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";

const useIngredientBatchModal = (
	onSubmit: (names: string[]) => Promise<void>,
	onClose: () => void,
) => {
	const t = useTranslations("ingredients");
	const schema = useMemo(() => createIngredientBatchSchema(t("batchEmptyError")), [t]);

	const {
		formState: { errors, isSubmitting },
		handleSubmit,
		register,
		reset,
		setError,
	} = useForm<TIngredientBatchFormData>({
		defaultValues: { names: "" },
		resolver: zodResolver(schema),
	});

	const addBatchTitle = t("addBatchTitle");
	const cancelLabel = t("cancel");
	const namesPlaceholder = t("batchPlaceholder");
	const saveLabel = t("save");

	const handleClose = useCallback(() => {
		reset({ names: "" });
		onClose();
	}, [onClose, reset]);

	const handleOpenChange = useCallback((open: boolean) => {
		if (!open) {
			handleClose();
		}
	}, [handleClose]);

	const handleFormSubmit = handleSubmit(async (data) => {
		const lines = data.names.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
		try {
			await onSubmit(lines);
			reset({ names: "" });
		} catch (err) {
			setError("names", { message: err instanceof Error ? err.message : "An unexpected error occurred." });
		}
	});

	return {
		addBatchTitle,
		cancelLabel,
		errors,
		isSubmitting,
		namesPlaceholder,
		saveLabel,
		handleClose,
		handleFormSubmit,
		handleOpenChange,
		register,
	};
};

export default useIngredientBatchModal;
