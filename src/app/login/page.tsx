import {
  Button,
  Eyebrow,
  Container,
  NumberedList,
  RunningText,
  Title,
} from "@/components";
import { PiArrowRight } from "react-icons/pi";
import { messages } from "@/messages";
import styles from "./page.module.css";

export default function LoginPage() {
  return (
    <main className={styles.login}>
      <Container className={styles.login__container}>
        <section className={styles.login__content}>
          <Eyebrow>{messages.login.eyebrow}</Eyebrow>

          <Title>{messages.login.title}</Title>

          <RunningText className={styles.login__description} size="large">
            {messages.login.description}
          </RunningText>

          <Button href="/courses" className={styles.login__actions}>
            {messages.login.continue}
            <PiArrowRight aria-hidden="true" focusable="false" />
          </Button>
        </section>

        <NumberedList
          ariaLabel={messages.login.overviewLabel}
          heading={messages.login.signalsLabel}
          items={messages.login.signals}
        />
      </Container>
    </main>
  );
}
