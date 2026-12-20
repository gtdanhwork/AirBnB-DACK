"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";
import type { AuthActionState } from "../auth.types";
import styles from "../auth.module.scss";

const INITIAL_STATE: AuthActionState = {};

export default function LoginForm({ returnTo }: { returnTo: string }) {
  const [state, formAction, isPending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );

  return (
    <form action={formAction} className={styles.form}>
      <input name="returnTo" type="hidden" value={returnTo} />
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
