import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { TopAppBar } from "@/components/ui/top-app-bar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ProfileInfoBlock, type ProfileInfoItem } from "@/components/ui/profile-info-block";
import { PreferenceRow } from "@/components/ui/preference-row";
import { AppearanceToggle, type AppearanceMode } from "@/components/ui/appearance-toggle";
import { ButtonLogout } from "@/components/ui/button-logout";
import { ButtonDangerDelete } from "@/components/ui/button-danger-delete";
import { BottomNavBar } from "@/components/ui/bottom-nav-bar";
import { Spinner } from "@/components/ui/spinner";
import { ModalConfirmDelete } from "@/components/ui/modal-confirm-delete";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/contexts/AuthContext";
import { ROUTES } from "@/routes";
import {
  profileService,
  type UserProfile,
} from "@/services/profile.service";
import { UserRound, Mail, Lock, MessageSquare, Globe } from "lucide-react";

function Profile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [appearance, setAppearance] = useState<AppearanceMode>("auto");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await profileService.getProfile();
        setProfile(data);
      } catch (error) {
        if (error instanceof Error) {
          toast.banner.error(t("profile.fetchError"), {
            description: error.message,
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [t]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate(ROUTES.LOGIN);
    } catch (error) {
      if (error instanceof Error) {
        toast.banner.error("Erreur", { description: error.message });
      }
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await profileService.deleteAccount();
      await logout();
      navigate(ROUTES.LOGIN);
      toast.banner.success(t("profile.deleteSuccess"));
    } catch (error) {
      if (error instanceof Error) {
        toast.banner.error(t("profile.deleteError"), {
          description: error.message,
        });
      }
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleNavChange = (tab: string) => {
    if (tab === "explore") navigate(ROUTES.HOME);
  };

  const fullName = profile
    ? `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim()
    : "";

  const personalInfoItems: ProfileInfoItem[] = [
    {
      icon: <UserRound className="size-5" strokeWidth={1.5} />,
      label: t("profile.nameLabel", "Nom et Prenom"),
      value: fullName || "—",
      editable: true,
      onEdit: () => {
        // TODO: navigate to edit name
      },
    },
    {
      icon: <Mail className="size-5" strokeWidth={1.5} />,
      label: t("auth.form.emailLabel"),
      value: profile?.email ?? "—",
    },
    {
      icon: <Lock className="size-5" strokeWidth={1.5} />,
      label: t("profile.passwordLabel", "Mot de passe"),
      value: "",
      secret: true,
      editable: true,
      onEdit: () => {
        // TODO: navigate to change password
      },
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Spinner className="size-10 text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {isDeleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <Spinner className="size-10 text-primary" />
        </div>
      )}

      {/* Header */}
      <TopAppBar title={t("profile.title")} />

      {/* Scrollable content */}
      <div className="flex-1 overflow-auto">
        <div className="flex flex-col gap-6 px-4 py-6">
          {/* Avatar + Name */}
          <div className="flex flex-col items-center gap-3">
            <Avatar className="size-24">
              <AvatarImage src="" />
              <AvatarFallback className="text-2xl">
                {(profile?.firstName?.[0] ?? "") + (profile?.lastName?.[0] ?? "")}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-bold text-foreground">
              {fullName || "—"}
            </h2>
          </div>

          {/* Infos Personnelles */}
          <ProfileInfoBlock
            title={t("profile.personalInfo", "Infos Personnelles")}
            items={personalInfoItems}
          />

          {/* Mon Activite */}
          <div className="flex flex-col gap-1">
            <h2 className="mb-2 text-sm font-semibold text-foreground">
              {t("profile.activity", "Mon Activite")}
            </h2>
            <div className="rounded-2xl bg-card shadow-sm">
              <PreferenceRow
                icon={<MessageSquare className="size-5" strokeWidth={1.5} />}
                iconBg="bg-secondary"
                iconColor="text-primary"
                label={t("profile.reviewsAndComments", "Mes avis et commentaires")}
                onClick={() => {
                  // TODO: navigate to reviews
                }}
              />
            </div>
          </div>

          {/* Preferences */}
          <div className="flex flex-col gap-1">
            <h2 className="mb-2 text-sm font-semibold text-foreground">
              {t("profile.preferences", "Preferences")}
            </h2>
            <div className="rounded-2xl bg-card shadow-sm divide-y divide-gray-200">
              <PreferenceRow
                icon={<Globe className="size-5" strokeWidth={1.5} />}
                iconBg="bg-secondary"
                iconColor="text-primary"
                label={t("profile.language", "Langage")}
                value="Francais (FR)"
                onClick={() => {
                  // TODO: language picker
                }}
              />
              <PreferenceRow
                icon={
                  <span className="text-lg" aria-hidden>
                    🌙
                  </span>
                }
                iconBg="bg-secondary"
                iconColor="text-primary"
                label={t("profile.appearance", "Apparence")}
              >
                <AppearanceToggle
                  value={appearance}
                  onChange={setAppearance}
                />
              </PreferenceRow>
            </div>
          </div>

          {/* Securite et confidentialite */}
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-foreground">
              {t("profile.securitySection", "Securite et confidentialite")}
            </h2>
            <ButtonLogout
              label={t("profile.logout", "Se deconnecter")}
              onClick={handleLogout}
            />
            <ButtonDangerDelete
              label={t("profile.deleteAccount")}
              onClick={() => setDeleteDialogOpen(true)}
            />
          </div>
        </div>
      </div>

      {/* Delete confirmation modal */}
      <ModalConfirmDelete
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        target="account"
        onConfirm={handleDeleteAccount}
      />

      {/* Bottom Nav */}
      <BottomNavBar
        active="profile"
        onTabChange={handleNavChange}
      />
    </div>
  );
}

export default Profile;
