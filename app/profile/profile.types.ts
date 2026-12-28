import type { UserPersonalInfo } from "@/types/dto";

export interface ProfileFormState {
  profile: UserPersonalInfo;
  error?: string;
  success?: string;
}

export interface AvatarUploadState {
  avatarUrl: string;
  error?: string;
  success?: string;
}
