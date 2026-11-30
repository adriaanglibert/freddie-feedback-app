import "server-only";

export const CANVAS_SESSION_COOKIE = "freddie_canvas_session";
export const CANVAS_OAUTH_STATE_COOKIE = "freddie_canvas_oauth_state";
export const CANVAS_SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

export type CanvasOAuthSession = {
  userId: string;
  userName: string;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: number;
  sessionExpiresAt: number;
};

const sessions = new Map<string, CanvasOAuthSession>();

export function storeCanvasOAuthSession(
  sessionId: string,
  session: CanvasOAuthSession,
) {
  const now = Date.now();

  for (const [storedId, storedSession] of sessions) {
    if (storedSession.sessionExpiresAt <= now) {
      sessions.delete(storedId);
    }
  }

  sessions.set(sessionId, session);
}

export function getCanvasOAuthSession(sessionId: string) {
  const session = sessions.get(sessionId);

  if (!session || session.sessionExpiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return undefined;
  }

  return session;
}

export function deleteCanvasOAuthSession(sessionId: string) {
  sessions.delete(sessionId);
}
