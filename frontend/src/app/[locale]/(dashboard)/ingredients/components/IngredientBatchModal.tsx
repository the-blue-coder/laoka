"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import useIngredientBatchModal from "./hooks/useIngredientBatchModal";

const IngredientBatchModal: React.FC<TIngredientBatchModalProps> = ({ isOpen, onClose, onSubmit }) => {
	const {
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
	} = useIngredientBatchModal(onSubmit, onClose);

	return (
		<Dialog open={isOpen} onOpenChange={handleOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{addBatchTitle}</DialogTitle>
				</DialogHeader>
				<form onSubmit={handleFormSubmit} className="space-y-4">
					<div className="space-y-1.5">
						<Textarea
							rows={5}
							placeholder={namesPlaceholder}
							autoFocus
							{...register("names")}
						/>
						{errors.names && <p className="text-sm text-destructive">{errors.names.message}</p>}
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

type TIngredientBatchModalProps = {
	isOpen: boolean;
	onClose: () => void;
	onSubmit: (names: string[]) => Promise<void>;
};

export default IngredientBatchModal;
