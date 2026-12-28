import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ContentListItem } from "@/components/ContentListItem";
import { OwnerToolbar } from "@/components/OwnerToolbar";
import { AtlasViewer } from "@/components/AtlasViewer";
import { atlasPictureKey } from "@/lib/atlasPictures";

const state = vi.hoisted(() => ({ owner: false, editor: false, deleted: false, mutate: vi.fn() }));
vi.mock("@/lib/owner", () => ({
  useIsOwnerOnly: () => state.owner,
  useIsOwner: () => state.owner || state.editor,
  useAllOverrides: () => ({ data: [{ key: "sample", deleted: state.deleted }, { key: "atlas:%2Fplate.png", deleted: state.deleted }] }),
  useOverride: () => ({ data: { deleted: state.deleted } }),
  useSaveOverride: () => ({ mutate: state.mutate, isPending: false, error: null }),
}));
vi.mock("@tanstack/react-router", async (original) => ({ ...(await original<typeof import("@tanstack/react-router")>()), useRouterState: () => "/atlas" }));
// The owner's replace/caption slot needs the live backend; this check is about hiding and restoring only.
vi.mock("@/components/PictureSpaces", async (original) => ({ ...(await original<typeof import("@/components/PictureSpaces")>()), usePictureSlot: () => ({ row: undefined, show: { mutate: vi.fn() } }), PictureSlotControls: () => null }));
afterEach(() => { cleanup(); state.owner = false; state.editor = false; state.deleted = false; state.mutate.mockClear(); });

describe("owner content curation", () => {
  it("readers and editors cannot see Genetics edit/delete tools", () => {
    const { rerender } = render(<OwnerToolbar kind="guide" id="sample" source="text" format="html" ownerOnly />);
    expect(screen.queryByRole("button", { name: /Edit/ })).toBeNull();
    state.editor = true;
    rerender(<OwnerToolbar kind="guide" id="sample" source="text" format="html" ownerOnly />);
    expect(screen.queryByRole("button", { name: /Edit|Delete/ })).toBeNull();
    state.owner = true;
    rerender(<OwnerToolbar kind="guide" id="sample" source="text" format="html" ownerOnly />);
    fireEvent.click(screen.getByRole("button", { name: "✎ Edit" }));
    expect(screen.getByLabelText("Page content")).toHaveValue("text");
  });
  it("withdrawn list entries disappear for readers and editors but remain restorable by the owner", () => {
    state.deleted = true;
    const { rerender } = render(<ContentListItem kind="guide" id="sample">Clinical topic</ContentListItem>);
    expect(screen.queryByText("Clinical topic")).toBeNull();
    state.editor = true;
    rerender(<ContentListItem kind="guide" id="sample">Clinical topic</ContentListItem>);
    expect(screen.queryByText("Clinical topic")).toBeNull();
    state.owner = true;
    rerender(<ContentListItem kind="guide" id="sample">Clinical topic</ContentListItem>);
    fireEvent.click(screen.getByRole("button", { name: "Show" }));
    expect(state.mutate).toHaveBeenCalledWith({ deleted: false });
  });
  it("owner list deletion writes only the withdrawal flag", () => {
    state.owner = true;
    vi.spyOn(window, "confirm").mockReturnValueOnce(true);
    render(<ContentListItem kind="presentation" id="sample">Clinical topic</ContentListItem>);
    fireEvent.click(screen.getByRole("button", { name: "🗑 Delete" }));
    expect(state.mutate).toHaveBeenCalledWith({ deleted: true });
  });
  it("withdrawn atlas pictures are hidden for readers and restorable by the owner", async () => {
    state.deleted = true;
    const html = '<figure><img src="/plate.png" alt="Teaching plate" /></figure>';
    const { rerender } = render(<AtlasViewer slug="atlas" html={html} />);
    await waitFor(() => expect(screen.queryByRole("button", { name: "Enlarge Teaching plate" })).toBeNull());
    expect(screen.queryByRole("button", { name: /Delete picture|Restore picture/ })).toBeNull();
    state.owner = true;
    rerender(<AtlasViewer slug="atlas" html={html} />);
    expect(screen.getByRole("button", { name: "Enlarge Teaching plate" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "↺ Restore picture" }));
    expect(state.mutate).toHaveBeenCalledWith({ deleted: false });
  });
  it("picture keys survive URL query changes but distinguish pages and originals", () => {
    expect(atlasPictureKey("atlas", "/plate.png?token=old")).toBe(atlasPictureKey("atlas", "/plate.png?token=new"));
    expect(atlasPictureKey("atlas", "/plate.png")).not.toBe(atlasPictureKey("radiology", "/plate.png"));
    expect(atlasPictureKey("atlas", "/plate.png")).not.toBe(atlasPictureKey("atlas", "/other.png"));
  });
});