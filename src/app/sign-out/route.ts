import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { revokeCanvasOAuthToken } from "@/lib/auth/canvas";
import { CANVAS_AUTH_MODES, getCanvasAuthMode } from "@/lib/auth/mode";
import { getCanvasOAuthConfig } from "@/lib/auth/oauth-config";
import {
  CANVAS_SESSION_COOKIE,
  deleteCanvasOAuthSession,
  getCanvasOAuthSession,
} from "@/lib/auth/session-store";

export async function POST(request: Request) {
  const config = getCanvasOAuthConfig();
  const requestOrigin = request.headers.get("origin");

  if (requestOrigin !== config.appOrigin) {
    return new Response("Forbidden", { status: 403 });
  }

  if (getCanvasAuthMode() !== CANVAS_AUTH_MODES.OAUTH) {
    return NextResponse.redirect(new URL("/courses", config.appOrigin), 303);
  }

  const cookieStore = await cookies();
  const sessionId = cookieStore.get(CANVAS_SESSION_COOKIE)?.value;
  const session = sessionId ? getCanvasOAuthSession(sessionId) : undefined;

  if (sessionId) {
    deleteCanvasOAuthSession(sessionId);
  }

  if (session) {
    try {
      await revokeCanvasOAuthToken(session.accessToken);
    } catch {
      // Local sign-out must still complete if Canvas cannot be reached.
    }
  }

  const response = NextResponse.redirect(
    new URL("/login", config.appOrigin),
    303,
  );

  response.cookies.set(CANVAS_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: config.secureCookie,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
