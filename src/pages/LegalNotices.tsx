import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { FileText, ShieldCheck, Accessibility } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { TopAppBar } from "@/components/ui/top-app-bar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/routes"

type LegalModalKey = "terms" | "rgpd" | "accessibility"

type LegalSection = {
  title: string
  content: string
}

type LegalModalContent = {
  title: string
  description: string
  sections: LegalSection[]
}

export default function LegalNotices() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [openModal, setOpenModal] = useState<LegalModalKey | null>(null)

  const modalContent = useMemo<Record<LegalModalKey, LegalModalContent>>(
    () => ({
      terms: {
        title: t("terms.title"),
        description: t("legalNotices.terms.description"),
        sections: [
          "acceptance",
          "service",
          "accounts",
          "obligations",
          "intellectualProperty",
          "data",
          "cookies",
          "availability",
          "liability",
          "modifications",
          "termination",
          "law",
          "contact",
        ].map((key) => ({
          title: t(`terms.${key}.title`),
          content: t(`terms.${key}.content`),
        })),
      },
      rgpd: {
        title: t("legalNotices.rgpd.title"),
        description: t("legalNotices.rgpd.description"),
        sections: [
          "dataCollected",
          "purposes",
          "legalBasis",
          "retention",
          "rights",
          "contact",
        ].map((key) => ({
          title: t(`legalNotices.rgpd.sections.${key}.title`),
          content: t(`legalNotices.rgpd.sections.${key}.content`),
        })),
      },
      accessibility: {
        title: t("legalNotices.accessibility.title"),
        description: t("legalNotices.accessibility.description"),
        sections: [
          "commitment",
          "features",
          "testing",
          "contact",
        ].map((key) => ({
          title: t(`legalNotices.accessibility.sections.${key}.title`),
          content: t(`legalNotices.accessibility.sections.${key}.content`),
        })),
      },
    }),
    [t]
  )

  const cards: Array<{
    key: LegalModalKey
    icon: typeof FileText
    title: string
    description: string
    buttonLabel: string
  }> = [
    {
      key: "terms",
      icon: FileText,
      title: t("terms.title"),
      description: t("legalNotices.terms.cardDescription"),
      buttonLabel: t("legalNotices.buttons.terms"),
    },
    {
      key: "rgpd",
      icon: ShieldCheck,
      title: t("legalNotices.rgpd.title"),
      description: t("legalNotices.rgpd.cardDescription"),
      buttonLabel: t("legalNotices.buttons.rgpd"),
    },
    {
      key: "accessibility",
      icon: Accessibility,
      title: t("legalNotices.accessibility.title"),
      description: t("legalNotices.accessibility.cardDescription"),
      buttonLabel: t("legalNotices.buttons.accessibility"),
    },
  ]

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
      return
    }

    navigate(ROUTES.HOME)
  }

  return (
    <>
      <TopAppBar showBack onBack={handleBack} title={t("legalNotices.pageTitle")} />

      <main className="flex flex-col gap-4">
        <section className="rounded-3xl border border-border bg-card px-5 py-6 shadow-sm">
          <h1 className="text-xl font-semibold text-foreground">{t("legalNotices.pageTitle")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("legalNotices.pageDescription")}</p>
        </section>

        <section className="grid gap-4">
          {cards.map(({ key, icon: Icon, title, description, buttonLabel }) => (
            <article
              key={key}
              className="rounded-3xl border border-border bg-card px-5 py-5 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold text-foreground">{title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{description}</p>
                  <Button className="mt-4" variant="outline" onClick={() => setOpenModal(key)}>
                    {buttonLabel}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>

      {(Object.keys(modalContent) as LegalModalKey[]).map((key) => {
        const content = modalContent[key]

        return (
          <Dialog key={key} open={openModal === key} onOpenChange={(open) => setOpenModal(open ? key : null)}>
            <DialogContent className="lg:max-w-2xl">
              <DialogHeader>
                <DialogTitle>{content.title}</DialogTitle>
                <p className="text-sm text-muted-foreground">{content.description}</p>
              </DialogHeader>

              <div className="flex flex-col gap-4 px-1 pb-2">
                {content.sections.map((section) => (
                  <section key={section.title} className="rounded-2xl border border-border/70 bg-muted/20 px-4 py-4">
                    <h3 className="text-sm font-semibold text-foreground">{section.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{section.content}</p>
                  </section>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        )
      })}
    </>
  )
}
