/** Current refund policy version; bump when the policy wording changes so subscribers accept again. */
export const REFUND_POLICY_VERSION = "2026-12-10";
/** A checkout may start only after the user accepted the current refund policy. */
export function hasCurrentConsent(rows: { version: string }[] | null | undefined): boolean {
  return !!rows?.some((r) => r.version === REFUND_POLICY_VERSION);
}
