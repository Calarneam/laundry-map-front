import { proService } from "@/services/pro.service";
import { profileService } from "@/services/profile.service";

export async function dashboardProLoader() {
    const laundries = await proService.listLaundries();
    const user = await profileService.getProfile();
    console.log(laundries);
    return { laundries, user };
}