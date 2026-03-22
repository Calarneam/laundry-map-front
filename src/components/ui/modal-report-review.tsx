import { useState } from "react"
import { TriangleAlert } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ReportTagSelector, DEFAULT_REPORT_TAGS, type ReportTag } from "@/components/ui/report-tag-selector"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

export interface ReportPayload {
  tags: string[]
  comment: string
}

export interface ModalReportReviewProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  tags?: ReportTag[]
  onSubmit?: (payload: ReportPayload) => void
}

export function ModalReportReview({
  open,
  onOpenChange,
  tags = DEFAULT_REPORT_TAGS,
  onSubmit,
}: ModalReportReviewProps) {
  const [selected, setSelected] = useState<string[]>([])
  const [comment, setComment] = useState("")

  const handleSubmit = () => {
    onSubmit?.({ tags: selected, comment })
    onOpenChange?.(false)
    // reset
    setSelected([])
    setComment("")
  }

  const handleOpenChange = (v: boolean) => {
    if (!v) {
      setSelected([])
      setComment("")
    }
    onOpenChange?.(v)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-sm w-[92vw]">
        <DialogHeader>
          {/* Icône */}
          <div className="flex items-center justify-center mb-1">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
              <TriangleAlert className="size-7 text-destructive" />
            </span>
          </div>

          <DialogTitle className="text-center text-xl font-extrabold">
            Signaler ce commentaire ?
          </DialogTitle>

          <p className="text-center text-sm text-muted-foreground leading-relaxed">
            Pourquoi souhaitez-vous signaler ce commentaire ? Votre signalement sera
            examiné par notre équipe de modération.
          </p>
        </DialogHeader>

        {/* Tags */}
        <ReportTagSelector
          tags={tags}
          selected={selected}
          mode="multi"
          onChange={setSelected}
          className="justify-center"
        />

        {/* Champ libre */}
        <Textarea
          placeholder="Précisions supplémentaires (optionnel)..."
          value={comment}
          onChange={(e) => setComment((e.target as HTMLTextAreaElement).value)}
          className="h-24 resize-none"
        />

        <div className="flex flex-col gap-2 mt-1">
          <Button
            variant="destructive"
            size="lg"
            className="w-full bg-destructive text-white hover:bg-destructive/90 h-12 rounded-xl font-semibold"
            onClick={handleSubmit}
          >
            Signaler
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full h-12 rounded-xl font-semibold"
            onClick={() => handleOpenChange(false)}
          >
            Annuler
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
