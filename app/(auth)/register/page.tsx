import Link from "next/link";
import styles from "../auth.module.scss";

export default function RegisterPage() {
  return (
    <section aria-labelledby="register-title" className={styles.formCard}>
      <h1 id="register-title">Create your account</h1>
      <p>Join us to start discovering places to stay.</p>
      <form className={styles.form}>
        <label>
          Full name
          <input autoComplete="name" name="name" required />
        </label>
        <label>
          Email
          <input autoComplete="email" name="email" required type="email" />
        </label>
        <label>
          Password
          <input
            autoComplete="new-password"
            name="password"
            required
            type="password"
          />
        </label>
        <button type="submit">Create account</button>
      </form>
      <p>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </section>
  );
}
