/** Exam Studio files that stay public: counts and the station exhibit pictures with their register. Everything else in
 *  exam-studio/ and studio-original/ is delivered only from the private exam-bank store. Mirrors scripts/exam-bank-assets.mjs. */
const PUBLIC = /^(exam-studio\/index\.json|exam-studio\/college\/index\.json|studio-original\/index\.json|exam-studio\/exhibits\/.+)$/;
const SHAPE = /^(exam-studio|studio-original)\/[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*\.json$/;

export const examPath = (address: string): string => address.replace(/^\/+/, "");
export const isPublicExamPath = (path: string): boolean => PUBLIC.test(path);
/** A well-formed address of a subscriber exam file; rejects anything outside the two exam folders. */
export const isVaultPath = (path: string): boolean => SHAPE.test(path) && !path.includes("..") && !isPublicExamPath(path);
/** The automated quality report is for the owner and editors only. */
export const isEditorOnlyPath = (path: string): boolean => path.startsWith("exam-studio/quality/");
