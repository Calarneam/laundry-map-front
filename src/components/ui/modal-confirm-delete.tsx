import * as React from "react";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

export type DeleteTarget = "comment" | "account" | (string & {});

const defaults: Record<
  string,
  { title: string; description: React.ReactNode }
> = {
  comment: {
    title: "Supprimer votre\ncommentaire ?",
    description: (
      <>
        Êtes-vous sûr de vouloir supprimer votre commentaire ? Cette action est{" "}
        <strong className="font-semibold text-destructive">irréversible</strong>{" "}
        et toutes les données associées seront perdues.
      </>
    ),
  },
  account: {
    title: "Supprimer\nle compte ?",
    description: (
      <>
        Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est{" "}
        <strong className="font-semibold text-destructive">irréversible</strong>{" "}
        et toutes les données associées seront perdues.
      </>
    ),
  },
};

export interface ModalConfirmDeleteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** "comment" | "account" ou texte libre */
  target?: DeleteTarget;
  /** Surcharge le titre */
  title?: string;
  /** Surcharge la description */
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
}

export function ModalConfirmDelete({
  open,
  onOpenChange,
  target = "comment",
  title,
  description,
  confirmLabel = "Supprimer",
  cancelLabel = "Annuler",
  onConfirm,
}: ModalConfirmDeleteProps) {
  const preset = defaults[target] ?? defaults.comment;
  const resolvedTitle = title ?? preset.title;
  const resolvedDescription = description ?? preset.description;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="flex w-[92vw] max-w-sm flex-col gap-5 p-6">
        {/* Header : icône gauche + titre droite */}
        <div className="flex flex-col items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-destructive/10">
            <Trash2 className="size-7 text-destructive" />
          </span>
          <h2 className="text-xl leading-tight font-extrabold whitespace-pre-line">
            {resolvedTitle}
          </h2>
        </div>

        {/* Description */}
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          {resolvedDescription}
        </p>

        {/* Boutons */}
        <div className="flex flex-col gap-2">
          <AlertDialogAction
            className="h-12 w-full rounded-xl bg-destructive font-semibold text-white hover:bg-destructive/90"
            onClick={onConfirm}
          >
            {confirmLabel}
          </AlertDialogAction>
          <AlertDialogCancel className="h-12 w-full rounded-xl font-semibold">
            {cancelLabel}
          </AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
