import { redirect } from "next/navigation";
import { CANVAS_AUTH_MODES, getCanvasAuthMode } from "@/lib/auth/mode";

export default function Home() {
  redirect(
    getCanvasAuthMode() === CANVAS_AUTH_MODES.OAUTH ? "/login" : "/courses",
  );
}
