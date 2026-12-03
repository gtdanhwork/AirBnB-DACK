import Link from "next/link";
import styles from "../auth.module.scss";

export default function LoginPage() {
  return (
    <section aria-labelledby="login-title" className={styles.formCard}>
      <h1 id="login-title">Welcome back</h1>
      <p>Sign in to continue to your account.</p>
      <form className={styles.form}>
        <label>
          Email
          <input autoComplete="email" name="email" required type="email" />
        </label>
        <label>
          Password
          <input
            autoComplete="current-password"
            name="password"
            required
            type="password"
          />
        </label>
        <button type="submit">Sign in</button>
      </form>
      <p>
        New here? <Link href="/register">Create an account</Link>
      </p>
    </section>
  );
}
