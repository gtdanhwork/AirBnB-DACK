"use client";

import { useRef, type FormEvent } from "react";
import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "../actions";
import type { AuthActionState } from "../auth.types";
import styles from "../auth.module.scss";

const INITIAL_STATE: AuthActionState = {};

export default function RegisterForm() {
  const [state, formAction, isPending] = useActionState(
    registerAction,
    INITIAL_STATE,
  );
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  function validatePasswordConfirmation() {
    const password = passwordRef.current?.value ?? "";
    const confirmation = confirmPasswordRef.current;
    if (confirmation) {
      confirmation.setCustomValidity(
        confirmation.value && confirmation.value !== password
          ? "Passwords do not match."
          : "",
      );
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    validatePasswordConfirmation();
    if (!event.currentTarget.reportValidity()) {
      event.preventDefault();
    }
  }

  return (
    <form action={formAction} className={styles.form} onSubmit={handleSubmit}>
      <label>
        Full name
        <input
          autoComplete="name"
          maxLength={100}
          minLength={2}
          name="name"
          required
        />
      </label>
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
        Phone
        <input
          autoComplete="tel"
          maxLength={20}
          minLength={8}
          name="phone"
          required
          type="tel"
        />
      </label>
      <label>
        Password
        <input
          autoComplete="new-password"
          maxLength={128}
          minLength={6}
          name="password"
          onChange={validatePasswordConfirmation}
          ref={passwordRef}
          required
          type="password"
        />
      </label>
      <label>
        Confirm password
        <input
          autoComplete="new-password"
          maxLength={128}
          minLength={6}
          name="confirmPassword"
          onChange={validatePasswordConfirmation}
          ref={confirmPasswordRef}
          required
          type="password"
        />
      </label>
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className={styles.success} role="status">
          {state.success} <Link href="/login">Sign in</Link>
        </p>
      )}
      <button disabled={isPending} type="submit">
        {isPending ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
