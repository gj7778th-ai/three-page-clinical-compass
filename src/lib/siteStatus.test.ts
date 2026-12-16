import { describe, it, expect } from "vitest";
import { showOffline } from "./siteStatus";
const off = { offline: true, message: "" };
describe("take app offline", () => {
  it("readers see the offline page", () => expect(showOffline(off, false, "/book")).toBe(true));
  it("owner and editors keep full access", () => expect(showOffline(off, true, "/book")).toBe(false));
  it("sign-in pages stay open", () => { expect(showOffline(off, false, "/owner")).toBe(false); expect(showOffline(off, false, "/account")).toBe(false); });
  it("online app shows normally", () => expect(showOffline({ offline: false, message: "" }, false, "/")).toBe(false));
});
