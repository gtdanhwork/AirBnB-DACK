import styles from "./profile.module.scss";

export default function ProfilePage() {
  return (
    <main className={styles.page}>
      <section aria-labelledby="profile-title" className={styles.card}>
        <div aria-hidden="true" className={styles.avatar}>
          G
        </div>
        <div>
          <p className={styles.eyebrow}>Your account</p>
          <h1 id="profile-title">Guest profile</h1>
          <p>Manage your personal information and booking preferences.</p>
        </div>
        <dl className={styles.details}>
          <div>
            <dt>Name</dt>
            <dd>Guest User</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>guest@example.com</dd>
          </div>
        </dl>
        <button className={styles.button} type="button">
          Edit profile
        </button>
      </section>
    </main>
  );
}
