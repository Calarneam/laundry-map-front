export interface IUserProfile {
  type?: "user" | "pro" | "admin"
  email: string
  firstName?: string
  lastName?: string
  siren?: string
  avatarUrl?: string
}