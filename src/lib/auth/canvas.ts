import "server-only";

import { randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getMockPrincipal } from "@/lib/canvas/mock-data";
import { getCanvasOrigin } from "@/lib/canvas/config";
import {
  CANVAS_SESSION_COOKIE,
  deleteCanvasOAuthSession,
  getCanvasOAuthSession,
  storeCanvasOAuthSession,
} from "./session-store";
import {
  assertCanvasAuthModeAllowed,
  CANVAS_AUTH_MODES,
  getCanvasAuthMode,
  type CanvasAuthMode,
} from "./mode";

type CanvasUserProfile = {
  id: number | string;
  name: string;
};

export type CanvasPrincipal = {
  mode: CanvasAuthMode;
  id: string;
  name: string;
  accessToken: string;
};

async function assertPersonalRequestIsLocal() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Personal Canvas access is available only in development");
  }

  const requestHeaders = await headers();
  const host = requestHeaders.get("host");
  const forwardedHost = requestHeaders.get("x-forwarded-host");
  const forwarded = requestHeaders.get("forwarded");

  if (!host) {
    throw new Error("Personal Canvas access is restricted to localhost");
  }

  const hostValues = [host, ...(forwardedHost?.split(",") ?? [])].map((value) =>
    value.trim(),
  );

  if (forwarded) {
    for (const entry of forwarded.split(",")) {
      const forwardedHostMatch = /(?:^|;)\s*host=(?:"([^"]+)"|([^;,]+))/i.exec(
        entry,
      );

      if (!forwardedHostMatch) {
        throw new Error("Personal Canvas access is restricted to localhost");
      }

      hostValues.push((forwardedHostMatch[1] ?? forwardedHostMatch[2]).trim());
    }
  }

  const everyHostIsLocal = hostValues.every((value) => {
    try {
      const url = new URL(`http://${value}`);
      const hostname = url.hostname.replace(/^\[|\]$/g, "");

      return (
        !url.username &&
        !url.password &&
        url.pathname === "/" &&
        !url.search &&
        !url.hash &&
        ["localhost", "127.0.0.1", "::1"].includes(hostname)
      );
    } catch {
      return false;
    }
  });

  if (!everyHostIsLocal) {
    throw new Error("Personal Canvas access is restricted to localhost");
  }
}

export async function getCanvasUserProfile(accessToken: string) {
  const response = await fetch(
    new URL("/api/v1/users/self/profile", getCanvasOrigin()),
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Canvas could not verify the authenticated user");
  }

  const profile = (await response.json()) as CanvasUserProfile;

  if (
    (typeof profile.id !== "number" && typeof profile.id !== "string") ||
    !profile.name
  ) {
    throw new Error("Canvas returned an invalid user profile");
  }

  const teacherCoursesUrl = new URL("/api/v1/courses", getCanvasOrigin());
  teacherCoursesUrl.searchParams.set("enrollment_type", "teacher");
  teacherCoursesUrl.searchParams.set("per_page", "1");
  const teacherCoursesResponse = await fetch(teacherCoursesUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });

  if (!teacherCoursesResponse.ok) {
    throw new Error("Canvas could not verify teacher course access");
  }

  const teacherCourses = (await teacherCoursesResponse.json()) as unknown;

  if (!Array.isArray(teacherCourses) || teacherCourses.length === 0) {
    throw new Error("This Canvas account has no teacher course access");
  }

  return { id: String(profile.id), name: profile.name };
}

async function refreshCanvasAccessToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string,
) {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
  });
  const response = await fetch(
    new URL("/login/oauth2/token", getCanvasOrigin()),
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    },
  );

  if (!response.ok) {
    return undefined;
  }

  const payload = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
  };
  const expiresIn = payload.expires_in;

  if (
    !payload.access_token ||
    typeof expiresIn !== "number" ||
    !Number.isSafeInteger(expiresIn) ||
    expiresIn <= 0
  ) {
    return undefined;
  }

  return {
    accessToken: payload.access_token,
    accessTokenExpiresAt: Date.now() + expiresIn * 1000,
  };
}

export async function revokeCanvasOAuthToken(accessToken: string) {
  await fetch(new URL("/login/oauth2/token", getCanvasOrigin()), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
}

export const getCanvasPrincipal = cache(
  async (): Promise<CanvasPrincipal | null> => {
    const mode = getCanvasAuthMode();

    if (mode === CANVAS_AUTH_MODES.MOCK) {
      assertCanvasAuthModeAllowed(mode);
      const accessToken = process.env.MOCK_CANVAS_ACCESS_TOKEN;
      const mockPrincipal = getMockPrincipal(accessToken);

      if (!accessToken || mockPrincipal?.role !== "teacher") {
        throw new Error("A valid mock teacher token is required");
      }

      return {
        mode,
        id: mockPrincipal.id,
        name: mockPrincipal.name,
        accessToken,
      };
    }

    assertCanvasAuthModeAllowed(mode);

    if (mode === CANVAS_AUTH_MODES.PERSONAL) {
      await assertPersonalRequestIsLocal();
      const accessToken = process.env.CANVAS_ACCESS_TOKEN;

      if (!accessToken) {
        throw new Error("CANVAS_ACCESS_TOKEN must be configured on the server");
      }

      const profile = await getCanvasUserProfile(accessToken);

      return { mode, ...profile, accessToken };
    }

    const cookieStore = await cookies();
    const sessionId = cookieStore.get(CANVAS_SESSION_COOKIE)?.value;

    if (!sessionId) {
      return null;
    }

    const session = getCanvasOAuthSession(sessionId);

    if (!session) {
      return null;
    }

    if (session.accessTokenExpiresAt <= Date.now() + 60_000) {
      const clientId = process.env.CANVAS_CLIENT_ID;
      const clientSecret = process.env.CANVAS_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        throw new Error("Canvas OAuth client credentials are required");
      }

      const refreshed = await refreshCanvasAccessToken(
        session.refreshToken,
        clientId,
        clientSecret,
      );

      if (!refreshed) {
        deleteCanvasOAuthSession(sessionId);
        return null;
      }

      storeCanvasOAuthSession(sessionId, { ...session, ...refreshed });

      return {
        mode,
        id: session.userId,
        name: session.userName,
        accessToken: refreshed.accessToken,
      };
    }

    return {
      mode,
      id: session.userId,
      name: session.userName,
      accessToken: session.accessToken,
    };
  },
);

export async function requireCanvasPrincipal() {
  const principal = await getCanvasPrincipal();

  if (!principal) {
    redirect("/login");
  }

  return principal;
}

export function createCanvasSessionId() {
  return randomBytes(32).toString("base64url");
}
