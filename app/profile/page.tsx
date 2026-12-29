import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  getSession,
  getUserFacingApiError,
  getUserBookingHistory,
  getUserPersonalInfo,
} from "@/services/api";
import BookingHistory from "./_components/BookingHistory";
import ProfileForm from "./_components/ProfileForm";
import styles from "./profile.module.scss";

export default function ProfilePage() {
  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>Your account</p>
        <h1>Profile</h1>
        <p>Manage your personal details and how others can reach you.</p>
      </header>
      <Suspense fallback={<div aria-hidden="true" className={styles.loading} />}>
        <ProfileDetails />
      </Suspense>
    </main>
  );
}

async function ProfileDetails() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  if (!session.userId) {
    return (
      <p className={styles.error} role="alert">
        Your session is missing profile details.{" "}
        <Link href="/login">Sign in again</Link> to continue.
      </p>
    );
  }

  const [profileResult, bookingsResult] = await Promise.allSettled([
    getUserPersonalInfo(session.userId),
    getUserBookingHistory(session.userId),
  ]);
  const profile =
    profileResult.status === "fulfilled"
      ? profileResult.value
      : undefined;
  const profileError =
    profileResult.status === "rejected"
      ? getServiceError(profileResult.reason, "profile")
      : undefined;
  const bookings =
    bookingsResult.status === "fulfilled" ? bookingsResult.value : undefined;
  const bookingsError =
    bookingsResult.status === "rejected"
      ? getServiceError(bookingsResult.reason, "booking")
      : undefined;

  return (
    <div className={styles.profileContent}>
      {profile ? (
        <ProfileForm profile={profile} />
      ) : (
        <p className={styles.error} role="alert">
          {profileError}
        </p>
      )}
      <BookingHistory bookings={bookings} error={bookingsError} />
    </div>
  );
}

function getServiceError(error: unknown, service: "profile" | "booking"): string {
  return getUserFacingApiError(error, {
    fallback:
      service === "profile"
        ? "Không thể tải thông tin hồ sơ. Vui lòng thử lại."
        : "Không thể tải lịch sử đặt phòng. Vui lòng thử lại.",
  });
}
