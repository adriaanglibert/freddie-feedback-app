"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { MouseEvent } from "react";
import { PiArrowLeft } from "react-icons/pi";
import { Link } from "./Link";
import type { LinkProps } from "./Link";
import styles from "./GoBack.module.css";

type GoBackProps = Pick<LinkProps, "href"> & {
  children: ReactNode;
};

export function GoBack({ children, href }: GoBackProps) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      window.history.length <= 1
    ) {
      return;
    }

    event.preventDefault();
    router.back();
  }

  return (
    <Link className={styles["go-back"]} href={href} onClick={handleClick}>
      <PiArrowLeft
        className={styles["go-back__icon"]}
        aria-hidden="true"
        focusable="false"
      />
      {children}
    </Link>
  );
}
