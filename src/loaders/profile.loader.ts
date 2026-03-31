import { profileService } from "@/services/profile.service";

export async function profileLoader() {
  return await profileService.getProfile();
}
