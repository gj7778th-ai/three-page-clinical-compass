import { createFileRoute, redirect } from "@tanstack/react-router";

/** The KFP practice quiz now lives in the main KFP tab of Exam Studio. */
export const Route = createFileRoute("/exam-studio_/kfp")({
  beforeLoad: () => { throw redirect({ to: "/exam-studio", search: { fmt: "kfp" }, statusCode: 301 }); },
});
