"use client";

import { createContext, useActionState, useContext } from "react";
import type { ReactNode } from "react";
import { refreshOverview, type OverviewRefreshState } from "./actions";
import styles from "./layout.module.css";

type OverviewRefreshContextValue = {
  state: OverviewRefreshState;
  formAction: (formData: FormData) => void;
  isPending: boolean;
};

const OverviewRefreshContext =
  createContext<OverviewRefreshContextValue | null>(null);
const initialState: OverviewRefreshState = { status: "idle" };

export function OverviewRefreshProvider({
  refreshBar,
  children,
}: {
  refreshBar: ReactNode;
  children: ReactNode;
}) {
  const [state, formAction, isPending] = useActionState(
    refreshOverview,
    initialState,
  );

  return (
    <OverviewRefreshContext.Provider value={{ state, formAction, isPending }}>
      {refreshBar}
      <div
        className={[
          styles["courses-overview-layout__refresh-content"],
          isPending
            ? styles["courses-overview-layout__refresh-content--pending"]
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-busy={isPending}
        aria-disabled={isPending}
        inert={isPending}
      >
        {children}
      </div>
    </OverviewRefreshContext.Provider>
  );
}

export function useOverviewRefresh() {
  const context = useContext(OverviewRefreshContext);

  if (!context) {
    throw new Error("OverviewRefreshProvider is required");
  }

  return context;
}
