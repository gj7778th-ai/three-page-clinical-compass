import { describe, it, expect } from "vitest";
import { mergeItemEdit, itemEditKey } from "./examStudio";
describe("exam item edits", () => {
  it("saved fields replace packaged ones, id stays", () => {
    const item: any = { id: "m1", sid: "M1", stem: "old", correct_index: 0 };
    mergeItemEdit(item, JSON.stringify({ stem: "new", correct_index: 2, id: "x" }));
    expect(item).toMatchObject({ id: "m1", stem: "new", correct_index: 2 });
  });
  it("key uses format and id", () => { expect(itemEditKey("mcq", { id: "m1", sid: "M1" } as any)).toBe("mcq:m1"); });
});
