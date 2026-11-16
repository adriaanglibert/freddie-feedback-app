import type { ButtonHTMLAttributes } from "react";
import type { ComponentProps } from "react";
import { Link } from "./Link";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonBaseProps = {
  className?: string;
  variant?: ButtonVariant;
};

type ButtonLinkProps = ButtonBaseProps & ComponentProps<typeof Link>;

type ButtonActionProps = ButtonBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: never };

export type ButtonProps = ButtonLinkProps | ButtonActionProps;

const variantClasses: Record<ButtonVariant, string> = {
  primary: styles["button--primary"],
  secondary: styles["button--secondary"],
  ghost: styles["button--ghost"],
};

function getButtonClassName(variant: ButtonVariant, className?: string) {
  return [styles.button, variantClasses[variant], className]
    .filter(Boolean)
    .join(" ");
}

export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { className, href, variant = "primary", ...linkProps } = props;

    return (
      <Link
        {...linkProps}
        className={getButtonClassName(variant, className)}
        href={href}
      />
    );
  }

  const {
    className,
    type = "button",
    variant = "primary",
    ...buttonProps
  } = props;

  return (
    <button
      {...buttonProps}
      className={getButtonClassName(variant, className)}
      type={type}
    />
  );
}
