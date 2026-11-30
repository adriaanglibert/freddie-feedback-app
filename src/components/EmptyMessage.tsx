import type { ReactNode } from "react";
import styles from "./EmptyMessage.module.css";

type EmptyMessageProps = {
  children: ReactNode;
};

export function EmptyMessage({ children }: EmptyMessageProps) {
  return <p className={styles["empty-message"]}>{children}</p>;
}
