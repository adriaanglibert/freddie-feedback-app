import type { ComponentPropsWithoutRef } from "react";
import styles from "./Typography.module.css";

const headingElements = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
} as const;

type TitleProps = ComponentPropsWithoutRef<"h1"> & {
  level?: keyof typeof headingElements;
};

export function Title({ className, level = 1, ...props }: TitleProps) {
  const Heading = headingElements[level];
  const titleClassName = [
    styles["typography__title"],
    styles[`typography__title--level-${level}`],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <Heading {...props} className={titleClassName} />;
}

export function Subtitle(props: ComponentPropsWithoutRef<"p">) {
  return <p {...props} />;
}

export function RunningText(props: ComponentPropsWithoutRef<"p">) {
  return <p {...props} />;
}

export function Eyebrow({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  const eyebrowClassName = [styles["typography__eyebrow"], className]
    .filter(Boolean)
    .join(" ");

  return <p {...props} className={eyebrowClassName} />;
}
