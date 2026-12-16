import { describe, it, expect } from "vitest";
import { cleanPaste } from "@/components/PageEditor";
describe("cleanPaste", () => {
  it("drops scripts, styles and handlers but keeps structure", () => {
    const out = cleanPaste('<style>p{}</style><h2 style="color:red" onclick="x()">Title</h2><script>bad()</script><ul><li><span class="a">One</span></li></ul>');
    expect(out).toBe("<h2>Title</h2><ul><li>One</li></ul>");
  });
});
