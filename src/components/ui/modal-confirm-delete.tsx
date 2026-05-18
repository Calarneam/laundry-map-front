import * as React from "react"
import { Trash2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

export type DeleteTarget = "comment" | "account" | (string & {})

const defaults: Record<string, { title: string; description: React.ReactNode }> = {
  comment: {
    title: "Supprimer votre\ncommentaire ?",
    description: (
      <>
        Êtes-vous sûr de vouloir supprimer votre commentaire ? Cette action est{" "}
        <strong className="font-semibold text-destructive">irréversible</strong> et toutes
        les données associées seront perdues.
      </>
    ),
  },
  account: {
    title: "Supprimer\nle compte ?",
    description: (
      <>
        Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est{" "}
        <strong className="font-semibold text-destructive">irréversible</strong> et toutes
        les données associées seront perdues.
      </>
    ),
  },
}

export interface ModalConfirmDeleteProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** "comment" | "account" ou texte libre */
  target?: DeleteTarget
  /** Surcharge le titre */
  title?: string
  /** Surcharge la description */
  description?: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  onConfirm?: () => void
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
  const preset = defaults[target] ?? defaults.comment
  const resolvedTitle = title ?? preset.title
  const resolvedDescription = description ?? preset.description

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm w-[92vw] p-6 flex flex-col gap-5" showDragHandle={false} showCloseButton={false}>
        {/* Header : icône gauche + titre droite */}
        <div className="flex flex-col items-center gap-4">
          <span className="shrink-0 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
            <Trash2 className="size-7 text-destructive" />
          </span>
          <h2 className="text-xl font-extrabold leading-tight whitespace-pre-line">
            {resolvedTitle}
          </h2>
        </div>

        {/* Description */}
        <p className="text-center text-sm text-muted-foreground leading-relaxed">
          {resolvedDescription}
        </p>

        {/* Boutons */}
        <div className="flex flex-col gap-2">
          <Button
            className="w-full bg-destructive text-white hover:bg-destructive/90 h-12 rounded-xl font-semibold"
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
          <Button
            variant="outline"
            className="w-full h-12 rounded-xl font-semibold"
            onClick={() => onOpenChange?.(false)}
          >
            {cancelLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
