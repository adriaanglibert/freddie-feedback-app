import { randomBytes } from "node:crypto";
import { connection, NextResponse } from "next/server";
import {
  assertCanvasAuthModeAllowed,
  CANVAS_AUTH_MODES,
  getCanvasAuthMode,
} from "@/lib/auth/mode";
import { getCanvasOAuthConfig } from "@/lib/auth/oauth-config";
import { CANVAS_OAUTH_STATE_COOKIE } from "@/lib/auth/session-store";
import { getCanvasOrigin } from "@/lib/canvas/config";

const OAUTH_STATE_MAX_AGE_SECONDS = 10 * 60;

export async function GET() {
  await connection();
  const mode = getCanvasAuthMode();

  if (mode !== CANVAS_AUTH_MODES.OAUTH) {
    return new Response(null, { status: 404 });
  }

  assertCanvasAuthModeAllowed(mode);
  const config = getCanvasOAuthConfig();
  const state = randomBytes(32).toString("base64url");
  const authorizationUrl = new URL("/login/oauth2/auth", getCanvasOrigin());

  authorizationUrl.searchParams.set("client_id", config.clientId);
  authorizationUrl.searchParams.set("response_type", "code");
  authorizationUrl.searchParams.set("redirect_uri", config.redirectUri);
  authorizationUrl.searchParams.set("state", state);

  const response = NextResponse.redirect(authorizationUrl);

  response.cookies.set(CANVAS_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: config.secureCookie,
    sameSite: "lax",
    path: "/auth/callback",
    maxAge: OAUTH_STATE_MAX_AGE_SECONDS,
  });

  return response;
}
