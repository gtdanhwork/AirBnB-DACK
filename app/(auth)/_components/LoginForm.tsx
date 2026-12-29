"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "../actions";
import type { AuthActionState } from "../auth.types";
import styles from "../auth.module.scss";

const INITIAL_STATE: AuthActionState = {};

export default function LoginForm() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (!state.user) {
      return;
    }

    try {
      window.localStorage.setItem("currentUser", JSON.stringify(state.user));
      window.dispatchEvent(new Event("currentUserChange"));
    } catch {
      // Ignore storage quota or private-mode restrictions
    }

    router.push("/");
    router.refresh();
  }, [state.user, router]);

  return (
    <form action={formAction} className={styles.form}>
      <label>
        Email
        <input
          autoComplete="email"
          maxLength={254}
          name="email"
          required
          type="email"
        />
      </label>
      <label>
        Password
        <input
          autoComplete="current-password"
          maxLength={128}
          minLength={6}
          name="password"
          required
          type="password"
        />
      </label>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      <button disabled={isPending} type="submit">
        {isPending ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
