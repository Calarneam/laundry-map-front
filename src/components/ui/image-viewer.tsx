import { useEffect } from "react"
import { X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

interface ImageViewerProps {
  src: string
  alt?: string
  open: boolean
  onClose: () => void
}

export function ImageViewer({ src, alt = "", open, onClose }: ImageViewerProps) {
  const { t } = useTranslation()
  // Lock body scroll when open
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = prev }
  }, [open])

  // Close on Escape key
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt || t("imageViewer.defaultAlt")}
      className={cn(
        "fixed inset-0 z-[200]",
        "bg-black/85 backdrop-blur-sm",
        "animate-in fade-in-0 duration-200",
      )}
    >
      {/* Backdrop button — covers the whole screen, closes on click */}
      <button
        type="button"
        aria-label={t("imageViewer.closePreviewAriaLabel")}
        onClick={onClose}
        className="absolute inset-0 w-full h-full cursor-default"
      />

      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label={t("imageViewer.closeAriaLabel")}
        className={cn(
          "absolute right-4 top-4 z-10",
          "flex size-10 items-center justify-center rounded-full",
          "bg-black/50 text-white backdrop-blur-sm",
          "transition-colors hover:bg-black/70",
        )}
      >
        <X className="size-5" />
      </button>

      {/* Image — positioned on top of backdrop button, pointer-events prevents closing when clicking image */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="pointer-events-auto relative mx-4 max-h-[90dvh] max-w-[90dvw] animate-in zoom-in-90 fade-in-0 duration-200">
          <img
            src={src}
            alt={alt}
            className="max-h-[90dvh] max-w-[90dvw] rounded-2xl object-contain shadow-2xl"
            draggable={false}
          />
        </div>
      </div>
    </div>
  )
}
