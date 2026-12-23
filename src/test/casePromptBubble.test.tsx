import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

const CASE = {
  id: "cbd-test", num: 1, title: "Community-acquired pneumonia", area: "Respiratory", minutes: 30,
  context: "Suburban practice.", patient: "A 60-year-old man.", complaint: "Cough and fever for three days.",
  summary: "Summary.", fail_gate: "",
  tasks: [
    { q: "Outline your assessment.", prompt: "What else would you check?", material: [], points: ["Measures oxygen saturation and respiratory rate", "Arranges chest radiograph"], model: "Model." },
    { q: "Outline your management.", prompt: "", material: [], points: ["Prescribes amoxicillin"], model: "Model." },
  ],
};
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a> }));
vi.mock("@/lib/cbd", async (orig) => ({ ...(await orig<typeof import("@/lib/cbd")>()), loadCbdCase: () => Promise.resolve(CASE), recordCbd: () => undefined }));
import { CbdPlayer } from "@/components/studio/CbdPlayer";

describe("CBD and PESCI prompts (owner, 23 Dec 2026)", () => {
  it("shows no prompt before answering, a bubble only after a save that missed a step, then moves on", async () => {
    render(<CbdPlayer id="cbd-test" onExit={() => undefined} />);
    await waitFor(() => screen.getByRole("button", { name: "Proceed →" }));
    fireEvent.click(screen.getByRole("button", { name: "Proceed →" }));
    expect(screen.queryByRole("tab", { name: /Prompt/ })).toBeNull();
    expect(screen.queryByRole("status", { name: "Examiner prompt" })).toBeNull();
    expect(screen.queryByText("What else would you check?")).toBeNull();
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "I would take a history." } });
    fireEvent.click(screen.getByRole("button", { name: "Next task →" }));
    expect(screen.getByRole("status", { name: "Examiner prompt" }).textContent).toContain("1 of 3");
    expect(screen.getByText("Task 1 of 2")).toBeTruthy();
    // a second press without changing the answer moves on
    fireEvent.click(screen.getByRole("button", { name: "Next task →" }));
    expect(screen.getByText("Task 2 of 2")).toBeTruthy();
    expect(screen.queryByRole("status", { name: "Examiner prompt" })).toBeNull();
  });
  it("gives no prompt when the saved answer covers the checklist", async () => {
    render(<CbdPlayer id="cbd-test" onExit={() => undefined} />);
    await waitFor(() => screen.getByRole("button", { name: "Proceed →" }));
    fireEvent.click(screen.getByRole("button", { name: "Proceed →" }));
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "I measure oxygen saturation and respiratory rate and arrange a chest radiograph." } });
    fireEvent.click(screen.getByRole("button", { name: "Next task →" }));
    expect(screen.getByText("Task 2 of 2")).toBeTruthy();
  });
});
