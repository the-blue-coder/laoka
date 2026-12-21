"use client";

import DeleteModal from "@/components/ui/DeleteModal";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Pencil, Plus, Trash2 } from "lucide-react";
import IngredientBatchModal from "./IngredientBatchModal";
import IngredientFormModal from "./IngredientFormModal";
import useIngredientsContent from "./hooks/useIngredientsContent";

const IngredientsContent: React.FC = () => {
	const {
		addLabel,
		deleteError,
		deleteMessage,
		deleteTitle,
		deletingIngredient,
		editingIngredient,
		editTitle,
		emptyStateMessage,
		error,
		ingredients,
		isAddModalOpen,
		isDeleting,
		isLoading,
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
	} = useIngredientsContent();

	if (isLoading) {
		return (
			<div className="flex items-center justify-center py-20">
				<LoadingSpinner size="lg" />
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-semibold">
					{title} ({ingredients.length})
				</h1>
				<Button onClick={handleOpenAddModal} className="cursor-pointer gap-2">
					<Plus size={16} />
					{addLabel}
				</Button>
			</div>

			{error && <p className="text-sm text-destructive">{error}</p>}

			{ingredients.length === 0 ? (
				<div className="flex flex-col items-center justify-center py-20 text-center">
					<p className="text-muted-foreground">{emptyStateMessage}</p>
					<Button onClick={handleOpenAddModal} variant="outline" className="mt-4 cursor-pointer gap-2">
						<Plus size={16} />
						{addLabel}
					</Button>
				</div>
			) : (
				<ul className="divide-y divide-border rounded-lg border">
					{ingredients.map((ingredient) => (
						<li
							key={ingredient.id}
							className={`flex items-center justify-between px-4 py-3 transition-opacity ${
								pendingIds.has(ingredient.id) ? "opacity-40 pointer-events-none" : ""
							}`}
						>
							<span className="text-sm font-medium">{ingredient.name}</span>
							<div className="flex items-center gap-2">
								<button
									onClick={handleOpenEditModal(ingredient)}
									className="flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer transition-colors"
									title="Edit"
								>
									<Pencil size={14} />
								</button>
								<button
									onClick={handleOpenDeleteModal(ingredient)}
									className="flex items-center justify-center w-8 h-8 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors"
									title="Delete"
								>
									<Trash2 size={14} />
								</button>
							</div>
						</li>
					))}
				</ul>
			)}

			<IngredientBatchModal isOpen={isAddModalOpen} onClose={handleCloseAddModal} onSubmit={handleAddBatch} />

			<IngredientFormModal
				isOpen={editingIngredient !== null}
				title={editTitle}
				defaultName={editingIngredient?.name}
				onClose={handleCloseEditModal}
				onSubmit={handleEdit}
			/>

			<DeleteModal
				error={deleteError}
				isDeleting={isDeleting}
				isOpen={deletingIngredient !== null}
				message={deleteMessage}
				title={deleteTitle}
				onClose={handleCloseDeleteModal}
				onConfirm={handleDelete}
			/>
		</div>
	);
};

export default IngredientsContent;
