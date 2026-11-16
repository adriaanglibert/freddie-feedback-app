import { Eyebrow } from "./Typography";
import styles from "./NumberedList.module.css";

type NumberedListProps = {
  ariaLabel: string;
  heading: string;
  items: string[];
};

export function NumberedList({ ariaLabel, heading, items }: NumberedListProps) {
  return (
    <aside className={styles["numbered-list"]} aria-label={ariaLabel}>
      <Eyebrow className={styles["numbered-list__heading"]}>{heading}</Eyebrow>
      <ol className={styles["numbered-list__items"]}>
        {items.map((item, index) => (
          <li className={styles["numbered-list__item"]} key={item}>
            <span
              className={styles["numbered-list__number"]}
              aria-hidden="true"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}
