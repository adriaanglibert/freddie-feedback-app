import { Eyebrow, Link, RunningText, Title } from "@/components";
import { messages } from "@/messages";
import styles from "./page.module.css";

export default function LoginPage() {
  return (
    <main className={styles.login}>
      <section className={styles.login__content}>
        <Eyebrow>{messages.login.eyebrow}</Eyebrow>

        <Title>{messages.login.title}</Title>

        <RunningText className={styles.login__description}>
          {messages.login.description}
        </RunningText>

        <div className={styles.login__notice} role="status">
          <strong>{messages.login.demoTitle}</strong>
          <span>{messages.login.demoDescription}</span>
        </div>

        <Link className={styles.login__link} href="/courses">
          {messages.login.continue} <span aria-hidden="true">-&gt;</span>
        </Link>
      </section>

      <aside
        className={styles.login__aside}
        aria-label={messages.login.overviewLabel}
      >
        <Eyebrow className={styles["login__aside-label"]}>
          {messages.login.signalsLabel}
        </Eyebrow>

        {messages.login.signals.map((signal, index) => (
          <div className={styles.login__signal} key={signal}>
            <span className={styles["login__signal-mark"]} aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{signal}</span>
          </div>
        ))}
      </aside>
    </main>
  );
}
