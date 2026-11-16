import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Notice.module.css";

type NoticeProps = Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  title: ReactNode;
};

export function Notice({ title, className, children, ...props }: NoticeProps) {
  const noticeClassName = [styles.notice, className].filter(Boolean).join(" ");

  return (
    <div {...props} className={noticeClassName} role="status">
      <strong className={styles["notice__title"]}>{title}</strong>
      <span className={styles["notice__description"]}>{children}</span>
    </div>
  );
}
