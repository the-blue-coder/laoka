"use client";

import { ingredientSchema, type TIngredientFormData } from "@/schemas/ingredient";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { useForm } from "react-hook-form";

const useIngredientFormModal = (
	onSubmit: (data: TIngredientFormData) => Promise<void>,
	onClose: () => void,
	defaultName?: string,
) => {
	const t = useTranslations("ingredients");

	const {
		formState: { errors, isSubmitting },
		handleSubmit,
		register,
		reset,
		setError,
	} = useForm<TIngredientFormData>({
		defaultValues: { name: defaultName ?? "" },
		resolver: zodResolver(ingredientSchema),
	});

	const cancelLabel = t("cancel");
	const namePlaceholder = t("namePlaceholder");
	const nameLabel = t("nameLabel");
	const saveLabel = t("save");

	const syncName = useCallback((name: string) => {
		reset({ name });
	}, [reset]);

	const handleClose = useCallback(() => {
		reset({ name: defaultName ?? "" });
		onClose();
	}, [defaultName, onClose, reset]);

	const handleOpenChange = useCallback((open: boolean) => {
		if (!open) {
			handleClose();
		}
	}, [handleClose]);

	const handleFormSubmit = handleSubmit(async (data) => {
		try {
			await onSubmit(data);
			reset({ name: "" });
		} catch (err) {
			setError("name", { message: err instanceof Error ? err.message : "An unexpected error occurred." });
		}
	});

	return {
		cancelLabel,
		errors,
		isSubmitting,
		nameLabel,
		namePlaceholder,
		saveLabel,
		handleClose,
		handleFormSubmit,
		handleOpenChange,
		register,
		syncName,
	};
};

export default useIngredientFormModal;
