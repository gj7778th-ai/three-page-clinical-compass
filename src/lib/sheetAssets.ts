import { createIsomorphicFn } from "@tanstack/react-start";

/** Resolve relative assets in the browser and request-scoped absolute assets during SSR. */
const sheetUrl = createIsomorphicFn()
  .client(async (path: string) => path)
  .server(async (path: string) => {
    const { getRequestUrl } = await import("@tanstack/react-start/server");
    return new URL(path, getRequestUrl()).href;
  });

export async function fetchSheetAsset<T>(path: string): Promise<T> {
  const response = await fetch(await sheetUrl(path));
  if (!response.ok) throw new Error(`Unable to load the requested sheet (${response.status}). Please try again.`);
  return response.json() as Promise<T>;
}