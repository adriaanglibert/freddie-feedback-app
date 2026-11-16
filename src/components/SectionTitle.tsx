import type { ReactNode } from "react";
import styles from "./SectionTitle.module.css";

type SectionTitleProps = {
  icon: ReactNode;
  children: ReactNode;
};

export function SectionTitle({ icon, children }: SectionTitleProps) {
  return (
    <span className={styles["section-title"]}>
      <span className={styles["section-title__icon"]} aria-hidden="true">
        {icon}
      </span>
      {children}
    </span>
  );
}
