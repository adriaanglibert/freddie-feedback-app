import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection, NextResponse } from "next/server";
import { createCanvasSessionId, getCanvasUserProfile } from "@/lib/auth/canvas";
import {
  assertCanvasAuthModeAllowed,
  CANVAS_AUTH_MODES,
  getCanvasAuthMode,
} from "@/lib/auth/mode";
import { getCanvasOAuthConfig } from "@/lib/auth/oauth-config";
import {
  CANVAS_OAUTH_STATE_COOKIE,
  CANVAS_SESSION_COOKIE,
  CANVAS_SESSION_MAX_AGE_SECONDS,
  storeCanvasOAuthSession,
} from "@/lib/auth/session-store";
import { getCanvasOrigin } from "@/lib/canvas/config";

type CanvasTokenResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
};

function stateMatches(provided: string, expected: string) {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  return (
    providedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

function redirectToLogin(appOrigin: string, secureCookie: boolean) {
  const response = NextResponse.redirect(
    new URL("/login?error=canvas", appOrigin),
  );

  response.cookies.set(CANVAS_OAUTH_STATE_COOKIE, "", {
    httpOnly: true,
    secure: secureCookie,
    sameSite: "lax",
    path: "/auth/callback",
    maxAge: 0,
  });

  return response;
}

export async function GET(request: Request) {
  await connection();

  if (getCanvasAuthMode() !== CANVAS_AUTH_MODES.OAUTH) {
    return new Response(null, { status: 404 });
  }

  assertCanvasAuthModeAllowed(CANVAS_AUTH_MODES.OAUTH);
  const config = getCanvasOAuthConfig();
  const requestUrl = new URL(request.url);
  const cookieStore = await cookies();
  const expectedState = cookieStore.get(CANVAS_OAUTH_STATE_COOKIE)?.value;
  const providedState = requestUrl.searchParams.get("state");
  const code = requestUrl.searchParams.get("code");

  if (
    !expectedState ||
    !providedState ||
    !stateMatches(providedState, expectedState) ||
    !code ||
    requestUrl.searchParams.has("error")
  ) {
    return redirectToLogin(config.appOrigin, config.secureCookie);
  }

  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      code,
    });
    const tokenResponse = await fetch(
      new URL("/login/oauth2/token", getCanvasOrigin()),
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
      },
    );

    if (!tokenResponse.ok) {
      return redirectToLogin(config.appOrigin, config.secureCookie);
    }

    const tokens = (await tokenResponse.json()) as CanvasTokenResponse;
    const expiresIn = tokens.expires_in;

    if (
      !tokens.access_token ||
      !tokens.refresh_token ||
      typeof expiresIn !== "number" ||
      !Number.isSafeInteger(expiresIn) ||
      expiresIn <= 0
    ) {
      return redirectToLogin(config.appOrigin, config.secureCookie);
    }

    const profile = await getCanvasUserProfile(tokens.access_token);
    const sessionId = createCanvasSessionId();
    const now = Date.now();

    storeCanvasOAuthSession(sessionId, {
      userId: profile.id,
      userName: profile.name,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      accessTokenExpiresAt: now + expiresIn * 1000,
      sessionExpiresAt: now + CANVAS_SESSION_MAX_AGE_SECONDS * 1000,
    });

    const response = NextResponse.redirect(
      new URL("/courses", config.appOrigin),
    );

    response.cookies.set(CANVAS_SESSION_COOKIE, sessionId, {
      httpOnly: true,
      secure: config.secureCookie,
      sameSite: "lax",
      path: "/",
      maxAge: CANVAS_SESSION_MAX_AGE_SECONDS,
    });
    response.cookies.set(CANVAS_OAUTH_STATE_COOKIE, "", {
      httpOnly: true,
      secure: config.secureCookie,
      sameSite: "lax",
      path: "/auth/callback",
      maxAge: 0,
    });

    return response;
  } catch {
    return redirectToLogin(config.appOrigin, config.secureCookie);
  }
}
