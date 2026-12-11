import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { courseBySlug } from "@/lib/courses";

/** Course apps ask: does the signed-in caller (Bearer token for this backend) hold an active subscription to ?course=<slug>? Answers only true/false. */
export const Route = createFileRoute("/api/public/course-access")({
  server: { handlers: { GET: async ({ request }) => {
    const u = new URL(request.url);
    const course = courseBySlug(u.searchParams.get("course") ?? "");
    const env = u.searchParams.get("env") === "sandbox" ? "sandbox" : "live";
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    const headers = { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" };
    if (!course || !token) return Response.json({ active: false }, { status: 400, headers });
    const sb = createClient(process.env["SUPABASE_URL"]!, process.env["SUPABASE_PUBLISHABLE_KEY"]!, { global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: { user } } = await sb.auth.getUser(token);
    if (!user) return Response.json({ active: false }, { status: 401, headers });
    const { data } = await sb.from("subscriptions").select("status,current_period_end").eq("user_id", user.id).eq("environment", env).eq("price_id", course.priceId).order("created_at", { ascending: false }).limit(1).maybeSingle();
    const end = data?.current_period_end ? Date.parse(data.current_period_end) : null;
    const active = !!data && ((["active", "trialing", "past_due"].includes(data.status) && (end === null || end > Date.now())) || (data.status === "canceled" && end !== null && end > Date.now()));
    return Response.json({ active }, { headers });
  } } },
});
