import "server-only";

export function getCanvasOAuthConfig() {
  const clientId = process.env.CANVAS_CLIENT_ID;
  const clientSecret = process.env.CANVAS_CLIENT_SECRET;
  const redirectUriValue = process.env.CANVAS_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUriValue) {
    throw new Error(
      "CANVAS_CLIENT_ID, CANVAS_CLIENT_SECRET, and CANVAS_REDIRECT_URI are required for OAuth",
    );
  }

  const redirectUri = new URL(redirectUriValue);
  const isLoopback = ["localhost", "127.0.0.1", "::1"].includes(
    redirectUri.hostname,
  );

  if (
    redirectUri.username ||
    redirectUri.password ||
    redirectUri.search ||
    redirectUri.hash ||
    redirectUri.pathname !== "/auth/callback" ||
    (redirectUri.protocol !== "https:" && !isLoopback)
  ) {
    throw new Error(
      "CANVAS_REDIRECT_URI must be a secure URL ending in /auth/callback",
    );
  }

  return {
    clientId,
    clientSecret,
    redirectUri: redirectUri.toString(),
    appOrigin: redirectUri.origin,
    secureCookie: redirectUri.protocol === "https:",
  };
}
