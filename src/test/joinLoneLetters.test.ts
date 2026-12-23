import { describe, expect, it } from "vitest";
import { joinLoneLetters } from "@/lib/joinLoneLetters";

describe("mnemonic letter and meaning on one line (owner, 23 Dec 2026)", () => {
  it("joins a lone letter to the line after it, keeping every word", () => {
    expect(joinLoneLetters("<h3>G</h3> <h3>Gather information</h3>")).toBe("<h3><strong>G</strong> – Gather information</h3>");
    expect(joinLoneLetters('<p>P</p><p class="x">Provokes: what brings it on?</p>')).toBe('<p class="x"><strong>P</strong> – Provokes: what brings it on?</p>');
    expect(joinLoneLetters("<p><strong>A</strong></p>\n<p>Inappropriately delays emergency care</p>")).toBe("<p><strong>A</strong> – Inappropriately delays emergency care</p>");
  });
  it("leaves runs of lone letters, ordinary headings and normal text alone", () => {
    for (const html of ["<p>A</p> <p>B</p>", "<h2>ECG</h2><p>Text</p>", "<p>A patient presents.</p><p>Next.</p>", "<td>P</td><td>Pain</td>"]) expect(joinLoneLetters(html)).toBe(html);
  });
});
