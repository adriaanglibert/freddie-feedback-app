import type { ComponentProps, Key, ReactNode } from "react";
import { Link } from "./Link";
import styles from "./List.module.css";

export type ListItem = {
  key: Key;
  href: ComponentProps<typeof Link>["href"];
  label?: ReactNode;
  title: ReactNode;
  metadata?: ReactNode;
  trailing?: ReactNode;
};

type ListProps = {
  items: ListItem[];
};

export function List({ items }: ListProps) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li className={styles["list__item"]} key={item.key}>
          <Link className={styles["list__link"]} href={item.href}>
            <span className={styles["list__details"]}>
              {item.label ? (
                <span className={styles["list__label"]}>{item.label}</span>
              ) : null}
              <span className={styles["list__title"]}>{item.title}</span>
            </span>
            {item.metadata ? (
              <span className={styles["list__metadata"]}>{item.metadata}</span>
            ) : null}
            {item.trailing ? (
              <span className={styles["list__trailing"]}>{item.trailing}</span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
