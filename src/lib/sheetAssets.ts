import { createIsomorphicFn } from "@tanstack/react-start";

/** Resolve relative assets in the browser and request-scoped absolute assets during SSR. */
const sheetUrl = createIsomorphicFn()
  .client(async (path: string) => path)
  .server(async (path: string) => {
    const { getRequestUrl } = await import("@tanstack/react-start/server");
    return new URL(path, getRequestUrl()).href;
  });

export async function fetchSheetAsset<T>(path: string): Promise<T> {
  const url = await sheetUrl(path);
  let response: Response | undefined;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      response = await fetch(url);
      if (response.ok || response.status === 404) break;
    } catch (error) {
      if (attempt === 4) throw new Error("Unable to reach the sheet library. Please try again.", { cause: error });
    }
    await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
  }
  if (!response) throw new Error("Unable to reach the sheet library. Please try again.");
  if (!response.ok) throw new Error(`Unable to load the requested sheet (${response.status}). Please try again.`);
  return response.json() as Promise<T>;
}