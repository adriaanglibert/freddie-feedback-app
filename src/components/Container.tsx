import type { ComponentPropsWithoutRef } from "react";
import styles from "./Container.module.css";

type ContainerProps = ComponentPropsWithoutRef<"div">;

export function Container({ className, ...props }: ContainerProps) {
  const containerClassName = [styles.container, className]
    .filter(Boolean)
    .join(" ");

  return <div {...props} className={containerClassName} />;
}
