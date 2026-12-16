import { describe, it, expect, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import { DictateButton, DICTATE_MESSAGES } from "@/components/studio/DictateButton";

afterEach(() => { cleanup(); delete (window as any).webkitSpeechRecognition; });

describe("DictateButton", () => {
  it("explains when the browser has no dictation", () => {
    render(<DictateButton onText={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Dictate/ }));
    expect(screen.getByRole("alert").textContent).toBe(DICTATE_MESSAGES["unsupported"]);
  });
  it("explains a blocked microphone and passes spoken text", () => {
    let inst: any; const got: string[] = [];
    (window as any).webkitSpeechRecognition = class { constructor() { inst = this; } start() {} stop() {} };
    render(<DictateButton onText={(t) => got.push(t)} />);
    fireEvent.click(screen.getByRole("button", { name: /Dictate/ }));
    inst.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "chest pain for two hours" }], { isFinal: true })] });
    expect(got).toEqual(["chest pain for two hours"]);
    act(() => inst.onerror({ error: "not-allowed" }));
    expect(screen.getByRole("alert").textContent).toBe(DICTATE_MESSAGES["not-allowed"]);
  });
});
