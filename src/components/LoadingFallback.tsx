import type { ReactNode } from "react";
import styles from "./LoadingFallback.module.css";

type LoadingFallbackProps = {
  children: ReactNode;
};

export function LoadingFallback({ children }: LoadingFallbackProps) {
  return (
    <p className={styles["loading-fallback"]} role="status">
      <span
        className={styles["loading-fallback__indicator"]}
        aria-hidden="true"
      />
      {children}
    </p>
  );
}
