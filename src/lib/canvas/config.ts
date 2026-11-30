import "server-only";

export function getCanvasOrigin() {
  const apiUrl = process.env.API_URL;

  if (!apiUrl) {
    throw new Error("API_URL must be configured on the server");
  }

  const origin = new URL(apiUrl);

  if (
    origin.username ||
    origin.password ||
    origin.search ||
    origin.hash ||
    (origin.protocol !== "https:" &&
      !["localhost", "127.0.0.1", "::1"].includes(origin.hostname))
  ) {
    throw new Error("API_URL must be a secure Canvas origin");
  }

  return new URL(origin.origin);
}
