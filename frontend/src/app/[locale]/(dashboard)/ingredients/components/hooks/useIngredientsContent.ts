"use client";

import { ingredientsService } from "@/app/[locale]/(dashboard)/ingredients/services/ingredients";
import { ApiError } from "@/lib/api";
import type { TIngredientFormData } from "@/schemas/ingredient";
import type { TIngredient } from "@/types/ingredient";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";

const useIngredientsContent = () => {
	const { getToken, isLoaded, isSignedIn } = useAuth();
	const queryClient = useQueryClient();
	const t = useTranslations("ingredients");

	const [isAddModalOpen, setIsAddModalOpen] = useState(false);
	const [editingIngredient, setEditingIngredient] = useState<TIngredient | null>(null);
	const [deletingIngredient, setDeletingIngredient] = useState<TIngredient | null>(null);
	const [deleteError, setDeleteError] = useState<string | null>(null);
	const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

	const { data, error, isLoading: isLoadingQuery } = useQuery({
		enabled: !!isSignedIn,
		queryKey: ["ingredients"],
		queryFn: async () => {
			const token = await getToken();
			return ingredientsService.getAll(token ?? undefined);
		},
	});

	const ingredients = data?.member ?? [];
	const title = t("title");
	const addLabel = t("add");
	const emptyStateMessage = t("emptyState");
	const deleteTitle = t("deleteTitle");
	const deleteMessage = t("deleteMessage");
	const editTitle = t("edit");

	const updateMutation = useMutation({
		mutationFn: async ({ id, formData }: { id: string; formData: TIngredientFormData }) => {
			const token = await getToken();
			return ingredientsService.update(id, formData.name, token ?? undefined);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["ingredients"] });
			setEditingIngredient(null);
		},
	});

	const deleteMutation = useMutation({
		mutationFn: async (id: string) => {
			const token = await getToken();
			return ingredientsService.delete(id, token ?? undefined);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["ingredients"] });
			setDeletingIngredient(null);
			setDeleteError(null);
		},
		onError: (err) => {
			setDeleteError(err instanceof Error ? err.message : "An unexpected error occurred.");
		},
	});

	const handleOpenAddModal = useCallback(() => {
		setIsAddModalOpen(true);
	}, []);

	const handleCloseAddModal = useCallback(() => {
		setIsAddModalOpen(false);
	}, []);

	const handleAddBatch = useCallback(async (names: string[]) => {
		const token = await getToken();
		const results = await Promise.allSettled(
			names.map((name) => ingredientsService.create(name, token ?? undefined)),
		);

		const nonConflictError = results
			.filter((r): r is PromiseRejectedResult => r.status === "rejected")
			.find((r) => !(r.reason instanceof ApiError && r.reason.status === 409));

		if (nonConflictError) {
			throw nonConflictError.reason;
		}

		queryClient.invalidateQueries({ queryKey: ["ingredients"] });
		setIsAddModalOpen(false);
	}, [getToken, queryClient]);

	const handleOpenEditModal = useCallback((ingredient: TIngredient) => () => {
		setEditingIngredient(ingredient);
	}, []);

	const handleCloseEditModal = useCallback(() => {
		setEditingIngredient(null);
	}, []);

	const handleEdit = useCallback(async (formData: TIngredientFormData) => {
		if (!editingIngredient) {
			return;
		}
		await updateMutation.mutateAsync({ id: editingIngredient.id, formData });
	}, [editingIngredient, updateMutation]);

	const handleOpenDeleteModal = useCallback((ingredient: TIngredient) => () => {
		setDeleteError(null);
		setDeletingIngredient(ingredient);
	}, []);

	const handleCloseDeleteModal = useCallback(() => {
		setDeletingIngredient(null);
		setDeleteError(null);
	}, []);

	const handleDelete = useCallback(async () => {
		if (!deletingIngredient) {
			return;
		}
		setPendingIds((prev) => new Set(prev).add(deletingIngredient.id));
		try {
			await deleteMutation.mutateAsync(deletingIngredient.id);
		} finally {
			setPendingIds((prev) => {
				const next = new Set(prev);
				next.delete(deletingIngredient.id);
				return next;
			});
		}
	}, [deletingIngredient, deleteMutation]);

	return {
		addLabel,
		deleteError,
		deleteMessage,
		deleteTitle,
		deletingIngredient,
		editingIngredient,
		editTitle,
		emptyStateMessage,
		error: error?.message ?? null,
		ingredients,
		isAddModalOpen,
		isDeleting: deleteMutation.isPending,
		isLoading: !isLoaded || isLoadingQuery,
		pendingIds,
		title,
		handleAddBatch,
		handleCloseAddModal,
		handleCloseDeleteModal,
		handleCloseEditModal,
		handleDelete,
		handleEdit,
		handleOpenAddModal,
		handleOpenDeleteModal,
		handleOpenEditModal,
	};
};

export default useIngredientsContent;
