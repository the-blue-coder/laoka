"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useIngredientFormModal from "./hooks/useIngredientFormModal";
import type { TIngredientFormData } from "@/schemas/ingredient";
import { useEffect } from "react";

const IngredientFormModal: React.FC<TIngredientFormModalProps> = ({ defaultName, isOpen, title, onClose, onSubmit }) => {
	const {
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
	} = useIngredientFormModal(onSubmit, onClose, defaultName);

	// sync form value when the selected ingredient changes
	useEffect(() => {
		syncName(defaultName ?? "");
	}, [defaultName, syncName]);

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
				</DialogHeader>
				<form onSubmit={handleFormSubmit} className="space-y-4">
					<div className="space-y-1.5">
						<Label htmlFor="ingredient-name">{nameLabel}</Label>
						<Input
							id="ingredient-name"
							placeholder={namePlaceholder}
							autoFocus
							{...register("name")}
						/>
						{errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
					</div>
					<DialogFooter>
						<Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting} className="cursor-pointer">
							{cancelLabel}
						</Button>
						<Button type="submit" disabled={isSubmitting} className="cursor-pointer disabled:cursor-not-allowed disabled:pointer-events-auto">
							{saveLabel}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};

type TIngredientFormModalProps = {
	defaultName?: string;
	isOpen: boolean;
	title: string;
	onClose: () => void;
	onSubmit: (data: TIngredientFormData) => Promise<void>;
};

export default IngredientFormModal;
