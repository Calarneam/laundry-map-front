import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

export interface ReviewPayload {
  rating: number
  text: string
}

export interface ReviewModalProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onSubmit?: (payload: ReviewPayload) => void
}

const MAX_CHARS = 512

export function ReviewModal({ open, onOpenChange, onSubmit }: ReviewModalProps) {
  const { t } = useTranslation()
  const [internalOpen, setInternalOpen] = useState<boolean>(false)
  const [rating, setRating] = useState<number>(0)
  const [text, setText] = useState("")
  const isControlled = open !== undefined
  const isOpen = isControlled ? open : internalOpen

  // Keep controlled/uncontrolled in sync
  const handleOpenChange = (v: boolean) => {
    if (!isControlled) {
      setInternalOpen(v)
    }
    onOpenChange?.(v)
    if (!v) {
      // reset on close
      setRating(0)
      setText("")
    }
  }

  const handleSubmit = () => {
    onSubmit?.({ rating, text })
    handleOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md w-[92vw]">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-foreground">{t("reviewModal.title")}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3 py-3">
          <div className="flex items-center gap-3">
            {Array.from({ length: 5 }, (_, i) => {
              const n = i + 1
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={t("reviewModal.starAriaLabel", { count: n })}
                  className={cn(
                    "-m-1 p-1",
                    rating >= n ? "cursor-pointer" : "cursor-pointer"
                  )}
                >
                  <Star
                    className={cn("size-8 [&>*]:fill-current transition-colors", rating >= n ? "text-amber-400" : "text-muted-foreground/25")}
                    strokeWidth={0}
                  />
                </button>
              )
            })}
          </div>

          <div className="text-sm text-muted-foreground">{t("reviewModal.ratingSummary", { rating })}</div>
        </div>

        <div className="mt-4">
          <label htmlFor="review-text" className="mb-2 block text-sm font-medium text-foreground">{t("reviewModal.commentLabel")}</label>
          <div className="relative">
            <Textarea
              id="review-text"
              placeholder={t("reviewModal.commentPlaceholder")}
              value={text}
              onChange={(e) => setText((e.target as HTMLTextAreaElement).value)}
              maxLength={MAX_CHARS}
              className="h-36 pb-6"
            />
            <span className={cn(
              "absolute bottom-2 right-3 text-xs pointer-events-none",
              text.length > MAX_CHARS ? "text-destructive" : "text-muted-foreground"
            )}>
              {text.length}/{MAX_CHARS}
            </span>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button
            variant="default"
            size="lg"
            className="w-full"
            disabled={rating === 0 || text.length > MAX_CHARS}
            onClick={handleSubmit}
          >
            {t("reviewModal.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
