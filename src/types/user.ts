export interface IUser {
  type?: "user" | "pro" | "admin"
  email: string
  firstName: string
  lastName: string
  siren?: string
  avatarUrl?: string
}