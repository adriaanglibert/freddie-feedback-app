import { Suspense } from "react";
import {
  Button,
  Eyebrow,
  Container,
  Notice,
  NumberedList,
  RunningText,
  Title,
} from "@/components";
import { PiArrowRight } from "react-icons/pi";
import { messages } from "@/messages";
import { CANVAS_AUTH_MODES, getCanvasAuthMode } from "@/lib/auth/mode";
import { redirect } from "next/navigation";
import styles from "./page.module.css";

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  const mode = getCanvasAuthMode();

  if (mode === CANVAS_AUTH_MODES.PERSONAL) {
    redirect("/courses");
  }

  return (
    <main className={styles.login}>
      <Container className={styles.login__container}>
        <section className={styles.login__content}>
          <Eyebrow>{messages.login.eyebrow}</Eyebrow>

          <Title>{messages.login.title}</Title>

          <RunningText className={styles.login__description} size="large">
            {messages.login.description}
          </RunningText>

          <Suspense fallback={null}>
            <OAuthErrorNotice searchParams={searchParams} />
          </Suspense>

          <Button
            href={
              mode === CANVAS_AUTH_MODES.OAUTH ? "/auth/canvas" : "/courses"
            }
            className={styles.login__actions}
          >
            {mode === CANVAS_AUTH_MODES.OAUTH
              ? messages.login.signIn
              : messages.login.continue}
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

async function OAuthErrorNotice({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;

  if (error !== "canvas") {
    return null;
  }

  return (
    <Notice
      className={styles.login__notice}
      title={messages.login.oauthErrorTitle}
    >
      {messages.login.oauthErrorDescription}
    </Notice>
  );
}
