import { NextResponse, type NextRequest } from "next/server";
import { ApiError, getUserRole } from "@/services/api";
import {
  AUTH_TOKEN_COOKIE,
  AUTH_USER_ID_COOKIE,
  AUTH_USER_ID_SIGNATURE_COOKIE,
  getVerifiedUserId,
} from "@/services/api/auth-cookie";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(AUTH_TOKEN_COOKIE)?.value;
  const userId = getVerifiedUserId(
    request.cookies.get(AUTH_USER_ID_COOKIE)?.value,
    request.cookies.get(AUTH_USER_ID_SIGNATURE_COOKIE)?.value,
  );

  if (!token || !userId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const role = await getUserRole(userId, token);
    if (role.toUpperCase() === "ADMIN") {
      return NextResponse.next();
    }

    return NextResponse.redirect(new URL("/", request.url));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (error instanceof ApiError && error.status === 403) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    throw error;
  }
}

export const config = {
  matcher: ["/admin/:path*"],
};
