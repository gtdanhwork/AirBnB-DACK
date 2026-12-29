"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { UserPersonalInfo } from "@/types/dto";
import {
  updateProfileAction,
  uploadProfileAvatarAction,
} from "../actions";
import type {
  AvatarUploadState,
  ProfileFormState,
} from "../profile.types";
import styles from "../profile.module.scss";

export default function ProfileForm({
  profile,
}: {
  profile: UserPersonalInfo;
}) {
  const initialState: ProfileFormState = { profile };
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState,
  );
  const [avatarState, avatarFormAction, isUploadingAvatar] = useActionState(
    uploadProfileAvatarAction,
    { avatarUrl: profile.avatar ?? "" } satisfies AvatarUploadState,
  );
  const [fields, setFields] = useState(profile);
  const [dismissedAvatarState, setDismissedAvatarState] =
    useState<AvatarUploadState | null>(null);
  const [dismissedProfileState, setDismissedProfileState] =
    useState<ProfileFormState | null>(null);
  const activeRef = useRef(true);
  const initial = fields.name.trim().charAt(0).toUpperCase() || "?";
  const avatarUrl = avatarState.avatarUrl || profile.avatar;
  const showAvatarNotice = avatarState !== dismissedAvatarState;
  const showProfileNotice = state !== dismissedProfileState;

  useEffect(() => {
    activeRef.current = true;
    return () => {
      activeRef.current = false;
      queueMicrotask(() => {
        if (!activeRef.current) {
          setDismissedAvatarState(avatarState);
          setDismissedProfileState(state);
        }
      });
    };
  }, [avatarState, state]);

  useEffect(() => {
    if (!avatarState.success && !state.success) {
      return;
    }

    try {
      const raw = window.localStorage.getItem("currentUser");
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return;
      const updated = {
        ...parsed,
        name: state.profile.name,
        email: state.profile.email,
        ...(avatarUrl ? { avatar: avatarUrl } : {}),
      };
      window.localStorage.setItem("currentUser", JSON.stringify(updated));
      window.dispatchEvent(new Event("currentUserChange"));
    } catch {
    }
  }, [avatarState.success, avatarUrl, state.success, state.profile.name, state.profile.email]);

  return (
    <section className={styles.card}>
      <div className={styles.identity}>
        <div className={styles.avatar}>
          {avatarUrl ? (
            <Image
              alt={`${fields.name || "User"} profile picture`}
              className={styles.avatarImage}
              fill
              sizes="56px"
              src={avatarUrl}
              unoptimized
            />
          ) : (
            initial
          )}
        </div>
        <div>
          <h2>{fields.name || "Your name"}</h2>
          <p>{fields.email || "Your email address"}</p>
        </div>
      </div>

      <div className={styles.avatarEditor}>
        <form action={avatarFormAction} className={styles.avatarForm}>
          <label>
            Profile picture
            <input
              accept=".jpg,.jpeg,.png,.webp,.gif"
              name="formFile"
              onChange={() => setDismissedAvatarState(avatarState)}
              required
              type="file"
            />
          </label>
          <button disabled={isUploadingAvatar} type="submit">
            {isUploadingAvatar ? "Uploading..." : "Upload picture"}
          </button>
        </form>
        <p className={styles.fieldHint}>
          JPEG, PNG, WebP, or GIF. Maximum file size: 1 MB.
        </p>
        {showAvatarNotice && avatarState.error && (
          <p className={styles.error} role="alert">
            {avatarState.error}
          </p>
        )}
        {showAvatarNotice && avatarState.success && (
          <p className={styles.success} role="status">
            {avatarState.success}
          </p>
        )}
      </div>

      <div className={styles.sectionHeading}>
        <div>
          <h2 id="personal-info-title">Personal information</h2>
          <p>Update the contact details associated with your account.</p>
        </div>
      </div>

      <form action={formAction} className={styles.form}>
        <label>
          Full name
          <input
            autoComplete="name"
            maxLength={100}
            minLength={2}
            name="name"
            onChange={(event) =>
              setFields((current) => ({ ...current, name: event.target.value }))
            }
            required
            value={fields.name}
          />
        </label>
        <label>
          Email
          <input
            autoComplete="email"
            maxLength={254}
            name="email"
            onChange={(event) =>
              setFields((current) => ({ ...current, email: event.target.value }))
            }
            required
            type="email"
            value={fields.email}
          />
        </label>
        <label>
          Phone
          <input
            autoComplete="tel"
            maxLength={20}
            minLength={8}
            name="phone"
            onChange={(event) =>
              setFields((current) => ({ ...current, phone: event.target.value }))
            }
            required
            type="tel"
            value={fields.phone}
          />
        </label>

        {showProfileNotice && state.error && (
          <p className={styles.error} role="alert">
            {state.error}
          </p>
        )}
        {showProfileNotice && state.success && (
          <p className={styles.success} role="status">
            {state.success}
          </p>
        )}

        <div className={styles.formActions}>
          <button disabled={isPending} type="submit">
            {isPending ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </section>
  );
}
