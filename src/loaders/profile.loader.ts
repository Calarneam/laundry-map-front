import { profileService } from "@/services/profile.service"

export async function profileLoader() {
  try {
    return await profileService.getProfile()
  } catch {
    return null
  }
}