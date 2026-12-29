export { ApiClient, apiClient } from "./api-client";
export type {
  ApiClientOptions,
  ApiRequestContext,
  ApiRequestInterceptor,
  ApiRequestOptions,
  ApiResponseInterceptor,
} from "./api-client";
export { ApiError } from "./api-error";
export { getUserFacingApiError } from "./user-facing-error";
export { getUserBookingHistory } from "./bookings";
export {
  createLocation,
  deleteLocation,
  getLocations,
  updateLocation,
} from "./locations";
export {
  createAdminUser,
  deleteAdminUser,
  getAdminUsers,
  getUserRole,
  updateAdminUser,
} from "./users";
export {
  getAuthToken,
  getSession,
  logout,
  persistToken,
} from "./auth-session";
export type { AuthSession } from "./auth-session";
export {
  getUserPersonalInfo,
  updateUserPersonalInfo,
  uploadUserAvatar,
} from "./users";
