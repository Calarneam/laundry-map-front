interface IBaseUser {
  id: string;
  email: string;
  createdAt: string;
  avatarUrl?: string;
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

export type IUser = IUserProfile | IProfessionalProfile | IAdminProfile;

export type UpdateUserProfileDTO = Pick<IUserProfile, "firstName" | "lastName">;