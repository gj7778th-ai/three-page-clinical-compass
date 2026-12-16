import { createFileRoute, redirect } from "@tanstack/react-router";

// The Exam Bank was merged into Exam Studio; keep the old link working.
export const Route = createFileRoute("/exam-bank")({
  beforeLoad: () => { throw redirect({ to: "/exam-studio", statusCode: 301 }); },
});
