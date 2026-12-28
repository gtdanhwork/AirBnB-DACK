import Link from "next/link";
import RegisterForm from "../_components/RegisterForm";
import styles from "../auth.module.scss";

export default function RegisterPage() {
  return (
    <section aria-labelledby="register-title" className={styles.formCard}>
      <h1 id="register-title">Create your account</h1>
      <p>Join us to start discovering places to stay.</p>
      <RegisterForm />
      <p>
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </section>
  );
}
