import Link from "next/link";
import LoginForm from "../_components/LoginForm";
import styles from "../auth.module.scss";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const { returnTo } = await searchParams;

  return (
    <section aria-labelledby="login-title" className={styles.formCard}>
      <h1 id="login-title">Welcome back</h1>
      <p>Sign in to continue to your account.</p>
      <LoginForm returnTo={typeof returnTo === "string" ? returnTo : ""} />
      <p>
        New here? <Link href="/register">Create an account</Link>
      </p>
    </section>
  );
}
