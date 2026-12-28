import { describe, expect, it } from "vitest";
import { namedInStep11Only } from "@/lib/step13Named";

describe("Step 13 lists medicines named in Step 11", () => {
  it("adds a known medicine named in Step 11 that Step 13 lacks", () => {
    expect(namedInStep11Only(["Metoprolol tartrate; apixaban if indicated"], ["Metoprolol"])).toEqual(["Apixaban"]);
  });
  it("adds nothing when Step 13 already lists it, and never turns free text into a medicine", () => {
    expect(namedInStep11Only(["Apixaban 5 mg twice daily"], ["Apixaban (direct oral anticoagulant)"])).toEqual([]);
    expect(namedInStep11Only(["No medicine indicated — supportive care and review"], [])).toEqual([]);
  });
});
