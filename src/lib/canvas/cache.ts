import "server-only";

import { createHash } from "node:crypto";
import type { CanvasPage } from "./types";

export const CANVAS_COURSE_CACHE_TTL_MS = 5 * 60 * 1000;
export const CANVAS_ASSIGNMENT_CACHE_TTL_MS = 2 * 60 * 1000;
const MAX_CACHE_ENTRIES = 2000;

export type CanvasCacheFreshness = {
  courses: string | null;
  assignments: string | null;
};

type CanvasCacheCategory = keyof CanvasCacheFreshness;

type CanvasCacheEntry = {
  scopeKey: string;
  category: CanvasCacheCategory;
  expiresAt: number;
  fetchedAt: string;
  value: CanvasPage<unknown>;
};

type CanvasCacheGlobals = typeof globalThis & {
  __freddieCanvasCache?: Map<string, CanvasCacheEntry>;
  __freddieCanvasInflight?: Map<string, Promise<CanvasPage<unknown>>>;
};

const cacheGlobals = globalThis as CanvasCacheGlobals;
const cacheEntries = (cacheGlobals.__freddieCanvasCache ??= new Map<
  string,
  CanvasCacheEntry
>());
const inflightRequests = (cacheGlobals.__freddieCanvasInflight ??= new Map<
  string,
  Promise<CanvasPage<unknown>>
>());

function getCanvasCachePolicy(url: URL) {
  if (/^\/api\/v1\/courses\/[^/]+\/assignments$/.test(url.pathname)) {
    return {
      category: "assignments" as const,
      ttlMs: CANVAS_ASSIGNMENT_CACHE_TTL_MS,
    };
  }

  if (
    url.pathname === "/api/v1/courses" ||
    url.pathname === "/api/v1/users/self/favorites/courses"
  ) {
    return { category: "courses" as const, ttlMs: CANVAS_COURSE_CACHE_TTL_MS };
  }

  return undefined;
}

function getScopeKey(url: URL, accessToken: string) {
  const tokenHash = createHash("sha256").update(accessToken).digest("hex");
  return `${url.origin}:${tokenHash}`;
}

function removeExpiredEntries(now: number) {
  for (const [key, entry] of cacheEntries) {
    if (entry.expiresAt <= now) {
      cacheEntries.delete(key);
    }
  }
}

export async function cacheCanvasPage<T>(
  url: URL,
  accessToken: string,
  fetchPage: () => Promise<CanvasPage<T>>,
  { bypassCache = false }: { bypassCache?: boolean } = {},
): Promise<CanvasPage<T>> {
  const policy = getCanvasCachePolicy(url);

  if (!policy) {
    return fetchPage();
  }

  const now = Date.now();
  removeExpiredEntries(now);

  const scopeKey = getScopeKey(url, accessToken);
  const cacheKey = `${scopeKey}:${policy.category}:${url.href}`;
  const cachedEntry = cacheEntries.get(cacheKey);

  if (!bypassCache && cachedEntry) {
    return cachedEntry.value as CanvasPage<T>;
  }

  const inflightRequest = inflightRequests.get(cacheKey);

  if (!bypassCache && inflightRequest) {
    return inflightRequest as Promise<CanvasPage<T>>;
  }

  const request = fetchPage();
  inflightRequests.set(cacheKey, request as Promise<CanvasPage<unknown>>);

  try {
    const value = await request;

    if (inflightRequests.get(cacheKey) === request) {
      const fetchedAt = new Date().toISOString();
      cacheEntries.set(cacheKey, {
        scopeKey,
        category: policy.category,
        expiresAt: Date.now() + policy.ttlMs,
        fetchedAt,
        value: value as CanvasPage<unknown>,
      });

      while (cacheEntries.size > MAX_CACHE_ENTRIES) {
        const oldestKey = cacheEntries.keys().next().value;

        if (!oldestKey) {
          break;
        }

        cacheEntries.delete(oldestKey);
      }
    }

    return value;
  } finally {
    if (inflightRequests.get(cacheKey) === request) {
      inflightRequests.delete(cacheKey);
    }
  }
}

export function clearCanvasCache(accessToken: string, canvasOrigin: URL) {
  const scopeKey = getScopeKey(canvasOrigin, accessToken);
  const scopedKeyPrefix = `${scopeKey}:`;

  for (const [key, entry] of cacheEntries) {
    if (entry.scopeKey === scopeKey) {
      cacheEntries.delete(key);
    }
  }

  for (const key of inflightRequests.keys()) {
    if (key.startsWith(scopedKeyPrefix)) {
      inflightRequests.delete(key);
    }
  }
}

export function getCanvasCacheFreshness(
  accessToken: string,
  canvasOrigin: URL,
): CanvasCacheFreshness {
  removeExpiredEntries(Date.now());
  const scopeKey = getScopeKey(canvasOrigin, accessToken);
  const freshness: CanvasCacheFreshness = {
    courses: null,
    assignments: null,
  };

  for (const entry of cacheEntries.values()) {
    if (entry.scopeKey !== scopeKey) {
      continue;
    }

    const existingTime = freshness[entry.category];

    if (!existingTime || entry.fetchedAt > existingTime) {
      freshness[entry.category] = entry.fetchedAt;
    }
  }

  return freshness;
}
