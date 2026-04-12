interface IBaseUser {
  id: string;
  email: string;
  createdAt: string;
  avatarUrl?: string;
  hasPassword?: boolean;
  hasOauth?: boolean;
}

export interface IUserProfile extends IBaseUser {
  type: "user";
  firstName: string;
  lastName: string;
}

export interface IProfessionalProfile extends IBaseUser {
  type: "pro";
  firstName: string;
  lastName: string;
  siren: string;
}

export interface IAdminProfile extends IBaseUser {
  type: "admin";
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export type User = IUserProfile | IProfessionalProfile | IAdminProfile;

export type UpdateUserProfilePayload = Pick<IUserProfile, "firstName" | "lastName">;

export type UserRole = "ROLE_USER" | "ROLE_PROFESSIONAL" | "ROLE_ADMIN"