import { ApiError } from "./api-error";

interface ApiErrorMessages {
  fallback: string;
  badRequest?: string;
  unauthorized?: string;
  forbidden?: string;
  notFound?: string;
  conflict?: string;
}

export function getUserFacingApiError(
  error: unknown,
  messages: ApiErrorMessages,
): string {
  if (error instanceof TypeError) {
    return messages.fallback;
  }
  if (!(error instanceof ApiError)) {
    throw error;
  }

  switch (error.status) {
    case 400:
      return messages.badRequest ?? "Thông tin chưa hợp lệ. Vui lòng kiểm tra lại.";
    case 401:
      return messages.unauthorized ?? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
    case 403:
      return messages.forbidden ?? "Bạn không có quyền thực hiện thao tác này.";
    case 404:
      return messages.notFound ?? "Không tìm thấy dữ liệu yêu cầu.";
    case 409:
      return messages.conflict ?? "Dữ liệu đã thay đổi. Vui lòng tải lại và thử lại.";
    default:
      return messages.fallback;
  }
}
