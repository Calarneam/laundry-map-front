import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { User, Mail, Building2, LockKeyhole } from "lucide-react"
import { TopAppBar } from "@/components/ui/top-app-bar"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { ProfileInfoBlock, type ProfileInfoItem } from "@/components/ui/profile-info-block"
import { ButtonLogout } from "@/components/ui/button-logout"
import { ButtonDangerDelete } from "@/components/ui/button-danger-delete"
import { hasRole } from "@/lib/utils"
import type { IUserProfile } from "@/types/user"
import { authService } from "@/services/auth.service"
import { useNavigate } from "react-router-dom"
import { toast } from "@/components/ui/sonner"


export default function Profile() {
  const { t } = useTranslation()
  const isPro = hasRole("ROLE_PROFESSIONAL")
  const navigate = useNavigate()
  const [user, setUser] = useState<IUserProfile | null>(null)
  const isAdmin = hasRole("ROLE_ADMIN") && user?.type === "admin"
  
  useEffect(() => {
    authService.me().then((setUser))
  }, [])

  const fullName = isAdmin
    ? (user?.email ?? "")
    : `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim() || (user?.email ?? "")


  const personalInfoItems: ProfileInfoItem[] = [
    ...(!isAdmin 
      ? [
        {
          icon: <User className="size-5" />,
          label: t("profile.fullName"),
          value: fullName,
          editable: true,
          onEdit: () => {},
        },
      ]: []),
    {
      icon: <Mail className="size-5" />,
      label: t("profile.email"),
      value: user?.email || "",
    },
    ...(isPro
      ? [
          {
            icon: <Building2 className="size-5" />,
            label: t("profile.siret"),
            value: user?.siren || "",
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

  return (
    <div className="flex flex-col min-h-screen">
      <TopAppBar title={t("profile.title")} />

      <main className="flex flex-col items-center gap-6 pt-6">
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
            <h2 className="mb-2 text-sm font-semibold text-foreground">Sécurité et confidentialité</h2>
            <div className="flex flex-col gap-3">
                <ButtonLogout label={t("profile.logout")} onClick={() => authService.logout().then((data) => {
                    toast.banner.success(t("profile.logoutSuccess"), {
                      description: t(data.message),
                    })
                    navigate("/login")
                })} />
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
