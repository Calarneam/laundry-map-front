import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "react-router-dom"
import { User, Mail, Building2, LockKeyhole } from "lucide-react"
import { TopAppBar } from "@/components/ui/top-app-bar"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { ProfileInfoBlock, type ProfileInfoItem } from "@/components/ui/profile-info-block"
import { ButtonLogout } from "@/components/ui/button-logout"
import { ButtonDangerDelete } from "@/components/ui/button-danger-delete"
import { hasRole } from "@/lib/utils"
import type { IUser } from "@/types/user"
import { authService } from "@/services/auth.service"
import { toast } from "@/components/ui/sonner"
import { ROUTES } from "@/routes"

export default function Profile() {
  const { t } = useTranslation()
  const isPro = hasRole("ROLE_PROFESSIONAL")
  const navigate = useNavigate()
  const [user, setUser] = useState<IUser | null>(null)

  useEffect(() => {
    authService.me().then(setUser)
  }, [])

  const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim()

  const personalInfoItems: ProfileInfoItem[] = [
    {
      icon: <User className="size-5" />,
      label: t("profile.fullName"),
      value: fullName || "—",
      editable: true,
      onEdit: () => {},
    },
    {
      icon: <Mail className="size-5" />,
      label: t("profile.email"),
      value: user?.email || "—",
    },
    ...(isPro
      ? [
          {
            icon: <Building2 className="size-5" />,
            label: t("profile.siret"),
            value: user?.siren || "—",
          },
        ]
      : []),
    {
      icon: <LockKeyhole className="size-5" />,
      label: t("profile.password"),
      value: "password",
      secret: true,
      editable: true,
      onEdit: () => {},
    },
  ]

  const handleLogout = async () => {
    try {
      const data = await authService.logout()
      toast.banner.success(t("profile.logoutSuccess"), {
        description: t(data.message),
      })
      navigate(ROUTES.LOGIN)
    } catch {
      toast.banner.error(t("profile.logoutError"))
    }
  }

  return (
    <div className="flex flex-col min-h-screen pb-20">
      <TopAppBar title={t("profile.title")} />

      <main className="flex flex-col items-center gap-6 pt-6 px-4">
        <AvatarUpload
          src={user?.avatarUrl || undefined}
          name={fullName}
          size="lg"
        />

        <ProfileInfoBlock
          title={t("profile.personalInfo")}
          items={personalInfoItems}
          className="w-full"
        />

        <div className="flex flex-col gap-1 w-full mt-2">
          <h2 className="mb-2 text-sm font-semibold text-foreground">
            {t("profile.securitySection")}
          </h2>
          <div className="flex flex-col gap-3">
            <ButtonLogout label={t("profile.logout")} onClick={handleLogout} />
            <ButtonDangerDelete
              label={t("profile.deleteAccount")}
              onClick={() => {}}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
