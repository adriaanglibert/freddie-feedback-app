import "server-only";

export const CANVAS_AUTH_MODES = {
  MOCK: "mock",
  PERSONAL: "personal",
  OAUTH: "oauth",
} as const;

export type CanvasAuthMode =
  (typeof CANVAS_AUTH_MODES)[keyof typeof CANVAS_AUTH_MODES];

export function getCanvasAuthMode(): CanvasAuthMode {
  const mode = process.env.CANVAS_AUTH_MODE ?? CANVAS_AUTH_MODES.MOCK;

  switch (mode) {
    case CANVAS_AUTH_MODES.MOCK:
      return CANVAS_AUTH_MODES.MOCK;
    case CANVAS_AUTH_MODES.PERSONAL:
      return CANVAS_AUTH_MODES.PERSONAL;
    case CANVAS_AUTH_MODES.OAUTH:
      return CANVAS_AUTH_MODES.OAUTH;
    default:
      throw new Error("CANVAS_AUTH_MODE must be mock, personal, or oauth");
  }
}

export function assertCanvasAuthModeAllowed(mode: CanvasAuthMode) {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      `${mode} mode is disabled in production until persistent server-side sessions and production access controls are configured`,
    );
  }
}
