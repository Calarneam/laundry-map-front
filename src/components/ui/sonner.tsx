import { useTheme } from "next-themes"
import { Toaster as Sonner, toast as sonnerToast, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"
import { BannerWarning, type BannerVariant } from "./banner-warning"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-right"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

interface BannerToastOptions {
  description?: string;
  duration?: number;
}

const showBannerToast = (variant: BannerVariant, title: string, options?: BannerToastOptions) => {
  sonnerToast.custom(
    (t) => (
      <div className="w-full sm:w-[356px] rounded-2xl bg-background shadow-lg">
        <BannerWarning
          variant={variant}
          title={title}
          description={options?.description}
          onClose={() => sonnerToast.dismiss(t)}
          className="w-full"
        />
      </div>
    ),
    { duration: options?.duration || 4000 }
  )
}


const toast = {
  ...sonnerToast,
  banner: {
    success: (title: string, options?: BannerToastOptions) => showBannerToast("success", title, options),
    error:   (title: string, options?: BannerToastOptions) => showBannerToast("error", title, options),
    warning: (title: string, options?: BannerToastOptions) => showBannerToast("warning", title, options),
    info:    (title: string, options?: BannerToastOptions) => showBannerToast("info", title, options),
  }
}

export { Toaster, toast }

