import { Suspense } from "react";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

export default function LoginPage() {
  return (
    <main className={styles.wrapper}>
      {}
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
