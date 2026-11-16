"use client";

import { Button, Title } from "@/components";
import { messages } from "@/messages";
import styles from "./error.module.css";

type CoursesErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function CoursesError({ retry }: CoursesErrorProps) {
  return (
    <section className={styles["courses-error"]} role="alert">
      <Title>{messages.courses.errorTitle}</Title>

      <p>{messages.courses.errorDescription}</p>

      <Button onClick={retry} variant="secondary">
        {messages.courses.retry}
      </Button>
    </section>
  );
}
