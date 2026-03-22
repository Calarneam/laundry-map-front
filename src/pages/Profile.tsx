import { useTranslation } from "react-i18next"
import { User, Mail, Building2, LockKeyhole } from "lucide-react"
import { TopAppBar } from "@/components/ui/top-app-bar"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { ProfileInfoBlock, type ProfileInfoItem } from "@/components/ui/profile-info-block"
import { ButtonLogout } from "@/components/ui/button-logout"
import { ButtonDangerDelete } from "@/components/ui/button-danger-delete"
import { hasRole } from "@/lib/utils"

// TODO: remplacer par les données du back
const MOCK_USER = {
  firstName: "James",
  lastName: "Johnson",
  email: "james.johnson@example.com",
  avatarUrl: "",
  siret: "443 061 841 00047",
}

export default function Profile() {
  const { t } = useTranslation()
  const isPro = hasRole("ROLE_PROFESSIONAL")

  const fullName = `${MOCK_USER.firstName} ${MOCK_USER.lastName}`

  const personalInfoItems: ProfileInfoItem[] = [
    {
      icon: <User className="size-5" />,
      label: t("profile.fullName"),
      value: fullName,
      editable: true,
      onEdit: () => {},
    },
    {
      icon: <Mail className="size-5" />,
      label: t("profile.email"),
      value: MOCK_USER.email,
    },
    ...(isPro
      ? [
          {
            icon: <Building2 className="size-5" />,
            label: t("profile.siret"),
            value: MOCK_USER.siret,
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
          src={MOCK_USER.avatarUrl || undefined}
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
                <ButtonLogout label={t("profile.logout")} onClick={() => {}} />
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
