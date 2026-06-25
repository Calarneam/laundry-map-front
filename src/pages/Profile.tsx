import { useState } from "react"
import { useTranslation } from "react-i18next"
import { User as UserIcon, Mail, Building2, LockKeyhole, Store, Star, ChevronRight, Heart } from "lucide-react"
import { TopAppBar } from "@/components/ui/top-app-bar"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { ProfileInfoBlock, type ProfileInfoItem } from "@/components/ui/profile-info-block"
import { ButtonLogout } from "@/components/ui/button-logout"
import { ButtonDangerDelete } from "@/components/ui/button-danger-delete"
import { Button } from "@/components/ui/button"
import type { User } from "@/types/user"
import { authService } from "@/services/auth.service"
import { profileService } from "@/services/profile.service"
import { Link, useLoaderData, useNavigate, useRevalidator } from "react-router-dom"
import { toast } from "@/components/ui/sonner"
import { EditProfileModal } from "@/components/profile/EditProfileModal"
import { EditPasswordModal } from "@/components/profile/EditPasswordModal"
import { ModalConfirmDelete } from "@/components/ui/modal-confirm-delete"
import { ROUTES } from "@/routes"
import LanguageSwitcher from "@/components/LanguageSwitcher"
import { Globe, Palette } from "lucide-react"
import { AppearanceToggle, type AppearanceMode } from "@/components/ui/appearance-toggle"
import { useTheme } from "next-themes"


export default function Profile() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false)
  const [isEditPasswordModalOpen, setIsEditPasswordModalOpen] = useState(false)
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false)
  
  const profile = useLoaderData() as User;

  const revalidator = useRevalidator();

  const handleDeleteAccount = () => {
    profileService.deleteAccount().then((data) => {
      toast.banner.success(t("profile.accountDeleted"), {
        description: data.message ? t(data.message) : undefined,
      })
      navigate(ROUTES.LOGIN)
    })
  }

  const isPro = profile?.type === "pro"
  const isAdmin = profile?.type === "admin"
  const profileHasPassword = profile && 'hasPassword' in profile ? profile.hasPassword !== false : true

  const fullName = !profile
  ? ""
  : isAdmin
    ? profile.email
    : `${profile.firstName } ${profile.lastName }`.trim()


  const personalInfoItems: ProfileInfoItem[] = [
    ...(!isAdmin 
      ? [
        {
          icon: <UserIcon className="size-5" />,
          label: t("profile.fullName"),
          value: fullName,
          editable: true,
          onEdit: () => setIsEditProfileModalOpen(true),
        },
      ]: []),
    {
      icon: <Mail className="size-5" />,
      label: t("profile.email"),
      value: profile?.email || "",
    },
    ...(isPro
      ? [
          {
            icon: <Building2 className="size-5" />,
            label: t("profile.siret"),
            value: profile?.siren || "",
          },
        ]
      : []),
    {
      icon: <LockKeyhole className="size-5" />,
      label: t("profile.password"),
      value: profileHasPassword ? "password" : t("profile.noPasswordSet"),
      secret: profileHasPassword,
      editable: true,
      onEdit: () => setIsEditPasswordModalOpen(true),
    },
  ]

  return (
    <>
      <TopAppBar title={t("profile.title")} />

      <main className="flex flex-col items-center gap-6">
        {!isAdmin && (
          <AvatarUpload
            src={profile?.avatarUrl ? `${import.meta.env.VITE_API_BASE_URL?.replace('/api', '')}${profile.avatarUrl}` : undefined}
            name={fullName}
            size="lg"
            onFileChange={async (file) => {
              try {
                await profileService.uploadAvatar(file);
                revalidator.revalidate();
              } catch (error) {
                if (error instanceof Error) {
                  toast.banner.error(t("profile.avatarUploadError"), {
                    description: error.message,
                  });
                }
              }
            }}
          />
        )}

        <ProfileInfoBlock
          title={t("profile.personalInfo")}
          items={personalInfoItems}
          className="w-full"
        />

        {!isPro && !isAdmin && (
          <div className="flex flex-col gap-1 w-full my-2">
            <h2 className="mb-2 text-sm font-semibold text-foreground">{t("profile.professional")}</h2>
            <Button
              variant="outline"
              className="w-full justify-start gap-3 h-12 rounded-2xl"
              onClick={() => navigate(ROUTES.PROFESSIONAL_ONBOARDING)}
            >
              <Store className="size-5 text-primary" />
              {t("profile.becomeProButton")}
            </Button>
          </div>
        )}

        {/* ── Mon activité ── */}
        {!isAdmin && (
          <div className="flex flex-col gap-1 w-full my-2">
            <h2 className="mb-2 text-sm font-semibold text-foreground">{t("profile.myActivity")}</h2>
            <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
              <button
                type="button"
                onClick={() => navigate(ROUTES.PROFILE_REVIEWS)}
                className="flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-muted-hover text-muted-foreground">
                    <Star className="size-5" />
                  </span>
                  <span className="text-sm font-medium text-foreground">{t("profile.myReviews")}</span>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.FAVORITES)}
                className="flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-9 items-center justify-center rounded-full bg-muted-hover text-muted-foreground">
                    <Heart className="size-5" />
                  </span>
                  <span className="text-sm font-medium text-foreground">{t("profile.myFavorites")}</span>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1 w-full my-2">
            <h2 className="mb-2 text-sm font-semibold text-foreground">{t("profile.preferences")}</h2>
            <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex size-9 items-center justify-center rounded-full bg-muted-hover text-muted-foreground">
                            <Globe className="size-5" />
                        </span>
                        <span className="text-sm font-medium text-foreground">{t("profile.language")}</span>
                    </div>
                    <LanguageSwitcher />
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex items-center gap-3">
                        <span className="inline-flex size-9 items-center justify-center rounded-full bg-muted-hover text-muted-foreground">
                            <Palette className="size-5" />
                        </span>
                        <span className="text-sm font-medium text-foreground">{t("profile.appearance")}</span>
                    </div>
                    <AppearanceToggle
                        value={(theme as AppearanceMode | undefined) ?? "system"}
                        onChange={setTheme}
                    />
                </div>
            </div>
        </div>

        <div className="flex flex-col gap-1 w-full my-2">
            <h2 className="mb-2 text-sm font-semibold text-foreground">{t("profile.securityAndPrivacy")}</h2>
            <div className="flex flex-col gap-3">
                <ButtonLogout label={t("profile.logout")} onClick={() => authService.logout().then(() => {
                    navigate(ROUTES.LOGIN)
                })} />
                <ButtonDangerDelete
                    label={t("profile.deleteAccount")}
                    onClick={() => setIsDeleteAccountModalOpen(true)}
                />
                <Link
                  to={ROUTES.LEGAL_NOTICES}
                  className="text-sm text-muted-foreground underline text-center w-full py-1"
                >
                  {t("profile.legalNotices")}
                </Link>
            </div>
        </div>
      </main>

      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
        user={profile}
        onSuccess={() => {
          revalidator.revalidate()
          setIsEditProfileModalOpen(false)
        }}
      />
      <EditPasswordModal
        isOpen={isEditPasswordModalOpen}
        onClose={() => setIsEditPasswordModalOpen(false)}
        onSuccess={() => {
          revalidator.revalidate()
          setIsEditPasswordModalOpen(false)
        }}
        hasPassword={profile && 'hasPassword' in profile ? profile.hasPassword : true}
      />
      <ModalConfirmDelete
        open={isDeleteAccountModalOpen}
        onOpenChange={setIsDeleteAccountModalOpen}
        target="account"
        title={t("profile.deleteAccountTitle")}
        description={t("profile.deleteAccountDescription")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={handleDeleteAccount}
      />
    </>
  )
}
