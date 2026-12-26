import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { OwnerToolbar } from "@/components/OwnerToolbar";
import { ContentListItem } from "@/components/ContentListItem";
const state = vi.hoisted(() => ({ owner: true, editor: true, hidden: false, mutate: vi.fn() }));
vi.mock("@/lib/owner", () => ({
  useIsOwner: () => state.editor, useIsOwnerOnly: () => state.owner,
  useOverride: () => ({ data: { deleted: state.hidden, status: "unreviewed", body: null } }),
  useAllOverrides: () => ({ data: [{ key: "62", deleted: state.hidden }] }),
  useSaveOverride: () => ({ mutate: state.mutate, isPending: false, error: null }),
}));
afterEach(cleanup);
beforeEach(() => { state.owner = true; state.editor = true; state.hidden = false; state.mutate.mockClear(); vi.spyOn(window, "confirm").mockReturnValue(true); });
describe("owner Hide and Show", () => {
  it("hides without changing content or edits", () => {
    render(<OwnerToolbar kind="presentation" id="62" source={{ title: "Asthma" }} />);
    fireEvent.click(screen.getByRole("button", { name: "🗑 Delete" }));
    expect(state.mutate).toHaveBeenCalledWith({ deleted: true });
    expect(screen.getByRole("button", { name: "✎ Edit" })).toBeTruthy();
  });
  it("shows hidden content again", () => {
    state.hidden = true;
    render(<OwnerToolbar kind="presentation" id="62" source={{ title: "Asthma" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(state.mutate).toHaveBeenCalledWith({ deleted: false });
  });
  it("does not offer Hide to editors", () => {
    state.owner = false;
    render(<OwnerToolbar kind="guide" id="62" source="Guide" />);
    expect(screen.queryByRole("button", { name: "🗑 Delete" })).toBeNull();
    expect(screen.getByRole("button", { name: "✎ Edit" })).toBeTruthy();
  });
  it("omits hidden list entries for readers", () => {
    state.hidden = true; state.owner = false; state.editor = false;
    render(<ContentListItem kind="reference" id="62">Chapter content</ContentListItem>);
    expect(screen.queryByText("Chapter content")).toBeNull();
  });
  it("gives the owner Edit and Delete beside an article, editors Edit only, readers nothing", () => {
    const { unmount } = render(<ContentListItem kind="reference" id="7"><a href="/ref/x">Chapter</a></ContentListItem>);
    expect(screen.getByRole("button", { name: "✎ Edit" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "🗑 Delete" }));
    expect(state.mutate).toHaveBeenCalledWith({ deleted: true });
    unmount(); state.owner = false;
    const editorView = render(<ContentListItem kind="reference" id="7"><a href="/ref/x">Chapter</a></ContentListItem>);
    expect(screen.getByRole("button", { name: "✎ Edit" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "🗑 Delete" })).toBeNull();
    editorView.unmount(); state.editor = false;
    render(<ContentListItem kind="reference" id="7"><a href="/ref/x">Chapter</a></ContentListItem>);
    expect(screen.queryByRole("button", { name: "✎ Edit" })).toBeNull();
  });
  it("keeps hidden entries available for the owner to show", () => {
    state.hidden = true;
    render(<ContentListItem kind="reference" id="62">Chapter content</ContentListItem>);
    expect(screen.getByText("Chapter content")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(state.mutate).toHaveBeenCalledWith({ deleted: false });
  });
});
