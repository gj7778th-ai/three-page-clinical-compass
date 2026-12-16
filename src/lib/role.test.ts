import { describe, expect, it } from "vitest";
import { pickRole } from "@/lib/owner";
describe("pickRole", () => {
  it("admin is owner", () => expect(pickRole(["moderator", "admin"])).toBe("owner"));
  it("moderator is editor", () => expect(pickRole(["moderator"])).toBe("editor"));
  it("others get no tools", () => expect(pickRole(["user"])).toBeNull());
});
