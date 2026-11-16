import { Link } from "./Link";
import { PiArrowLeft, PiArrowRight } from "react-icons/pi";
import styles from "./Pagination.module.css";

export type PaginationProps = {
  currentPage: number;
  pageCount: number;
  ariaLabel: string;
  currentPageLabel: string;
  previousLabel: string;
  nextLabel: string;
  hrefForPage: (page: number) => string;
};

export function Pagination({
  currentPage,
  pageCount,
  ariaLabel,
  currentPageLabel,
  previousLabel,
  nextLabel,
  hrefForPage,
}: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav className={styles.pagination} aria-label={ariaLabel}>
      {currentPage > 1 ? (
        <Link
          className={styles["pagination__link"]}
          href={hrefForPage(currentPage - 1)}
        >
          <PiArrowLeft aria-hidden="true" focusable="false" />
          {previousLabel}
        </Link>
      ) : (
        <span
          className={styles["pagination__placeholder"]}
          aria-hidden="true"
        />
      )}
      <span className={styles["pagination__status"]} aria-current="page">
        {currentPageLabel}
      </span>
      {currentPage < pageCount ? (
        <Link
          className={styles["pagination__link"]}
          href={hrefForPage(currentPage + 1)}
        >
          {nextLabel}
          <PiArrowRight aria-hidden="true" focusable="false" />
        </Link>
      ) : (
        <span
          className={styles["pagination__placeholder"]}
          aria-hidden="true"
        />
      )}
    </nav>
  );
}
