import { useState } from "react"
import { TriangleAlert } from "lucide-react"
import { useTranslation } from "react-i18next"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import type { ReportReason, ReportReviewPayload } from "@/types/review"

export interface ModalReportReviewProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onSubmit?: (payload: ReportReviewPayload) => void
}

const REASONS: ReportReason[] = [
  "spam",
  "hate_speech",
  "abusive_language",
  "illegal_content",
  "other",
]

export function ModalReportReview({
  open,
  onOpenChange,
  onSubmit,
}: ModalReportReviewProps) {
  const { t } = useTranslation()
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null)
  const [description, setDescription] = useState("")

  const handleSubmit = () => {
    if (!selectedReason) return
    onSubmit?.({ reason: selectedReason, description: description || undefined })
    onOpenChange?.(false)
    setSelectedReason(null)
    setDescription("")
  }

  const handleOpenChange = (v: boolean) => {
    if (!v) {
      setSelectedReason(null)
      setDescription("")
    }
    onOpenChange?.(v)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-sm w-[92vw]">
        <DialogHeader>
          <div className="flex items-center justify-center mb-1">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
              <TriangleAlert className="size-7 text-destructive" />
            </span>
          </div>

          <DialogTitle className="text-center text-xl font-extrabold">
            {t("report.title")}
          </DialogTitle>

          <p className="text-center text-sm text-muted-foreground leading-relaxed">
            {t("report.description")}
          </p>
        </DialogHeader>

        {/* Reason selector */}
        <div role="group" aria-label={t("report.reasonLabel")} className="flex flex-wrap gap-2 justify-center">
          {REASONS.map((reason) => {
            const active = selectedReason === reason
            return (
              <button
                key={reason}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedReason(active ? null : reason)}
                className={[
                  "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors outline-none",
                  active
                    ? "border-destructive bg-destructive/10 text-destructive"
                    : "border-border bg-background text-foreground hover:bg-muted",
                ].join(" ")}
              >
                {t(`report.reasons.${reason}`)}
              </button>
            )
          })}
        </div>

        {/* Optional description */}
        <Textarea
          placeholder={t("report.descriptionPlaceholder")}
          value={description}
          onChange={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
          className="h-24 resize-none"
        />

        <div className="flex flex-col gap-2 mt-1">
          <Button
            variant="destructive"
            size="lg"
            disabled={!selectedReason}
            className="w-full bg-destructive text-white hover:bg-destructive/90 h-12 rounded-xl font-semibold disabled:opacity-50"
            onClick={handleSubmit}
          >
            {t("report.submit")}
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full h-12 rounded-xl font-semibold"
            onClick={() => handleOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
