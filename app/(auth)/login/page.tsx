import Link from "next/link";
import LoginForm from "../_components/LoginForm";
import styles from "../auth.module.scss";

export default function LoginPage() {
  return (
    <section aria-labelledby="login-title" className={styles.formCard}>
      <h1 id="login-title">Welcome back</h1>
      <p>Sign in to continue to your account.</p>
      <LoginForm />
      <p>
        New here? <Link href="/register">Create an account</Link>
      </p>
    </section>
  );
}
