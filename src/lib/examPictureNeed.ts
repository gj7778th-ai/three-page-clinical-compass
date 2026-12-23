/** An exam question names a picture (image_id) but none is attached yet: the owner gets a picture space for it (owner, 23 Dec 2026). */
export function missingPictureId(item: Record<string, unknown>): string | null {
  const id = typeof item["image_id"] === "string" ? item["image_id"].trim() : "";
  return id && !item["illustration"] && !item["review_image"] ? id : null;
}
export const examPictureKey = (itemId: string) => `exam:${itemId}`;
export const EXAM_PICTURE_PAGE = "/exam-studio";
