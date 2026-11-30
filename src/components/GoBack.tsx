import type { ReactNode } from "react";
import { PiArrowLeft } from "react-icons/pi";
import { Link } from "./Link";
import type { LinkProps } from "./Link";
import styles from "./GoBack.module.css";

type GoBackProps = Pick<LinkProps, "href"> & {
  children: ReactNode;
};

export function GoBack({ children, href }: GoBackProps) {
  return (
    <Link className={styles["go-back"]} href={href}>
      <PiArrowLeft
        className={styles["go-back__icon"]}
        aria-hidden="true"
        focusable="false"
      />
      {children}
    </Link>
  );
}
