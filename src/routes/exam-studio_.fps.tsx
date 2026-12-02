import { createFileRoute, redirect } from "@tanstack/react-router";

/** FPS stations are example dialogues, not playable stations: old links open the dialogue page. */
export const Route = createFileRoute("/exam-studio_/fps")({
  beforeLoad: () => { throw redirect({ to: "/guide/$slug", params: { slug: "fps-stations" }, statusCode: 301 }); },
});
