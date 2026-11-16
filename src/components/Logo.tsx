import { messages } from "@/messages";
import { Link } from "./Link";
import styles from "./Logo.module.css";
import { PiGraduationCap } from "react-icons/pi";

export function Logo() {
  return (
    <Link className={styles.logo} href="/courses">
      <PiGraduationCap />
      {messages.app.name}
    </Link>
  );
}
