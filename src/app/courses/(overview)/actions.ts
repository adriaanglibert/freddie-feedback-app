"use server";

import { revalidatePath } from "next/cache";
import { requireCanvasPrincipal } from "@/lib/auth/canvas";
import { refreshCanvasOverviewCache } from "@/lib/canvas/server";

export type OverviewRefreshState = {
  status: "idle" | "success" | "error";
};

export async function refreshOverview(
  previousState: OverviewRefreshState,
  formData: FormData,
): Promise<OverviewRefreshState> {
  void previousState;
  void formData;

  const principal = await requireCanvasPrincipal();

  try {
    await refreshCanvasOverviewCache({ accessToken: principal.accessToken });
    revalidatePath("/courses");

    return { status: "success" };
  } catch {
    return { status: "error" };
  }
}
