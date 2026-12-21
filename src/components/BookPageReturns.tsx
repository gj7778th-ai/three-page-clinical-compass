import { useRouterState } from "@tanstack/react-router";
import { PageNavigation } from "./PageNavigation";

/** Return controls for indexes, standalone tools and exam pages; ordered readers provide their own bar. */
export function BookPageReturns() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  if (path === "/" || /^\/(?:p|c|t|guide|ref|gp-aids|pathways|care-plan|exam|ecg|procedures|procedure|poster|emergency)\/[^/]+\/?$/.test(path) || /^\/(?:api|owner|account|subscribe|auth)(?:\/|$)/.test(path)) return null;
  const chapter = path.startsWith("/exam-studio") || path === "/exam-bank" || path === "/exam-review" ? "/exam-studio" : path === "/procedures" || path === "/procedures/" ? "/book#procedures" : path === "/emergencies" ? "/book#emergencies" : "/book";
  return <PageNavigation label="Book page navigation" chapter={chapter} sequential={false} />;
}
