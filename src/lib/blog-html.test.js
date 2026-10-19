import { describe, expect, test } from "bun:test";
import { blogContentHtml } from "./blog-html";

describe("blog HTML safety and legacy content", () => {
  test("removes scripts, event handlers and unsafe links", () => {
    const html = blogContentHtml(['<h2>Biology</h2><script>alert(1)</script><img src="https://example.com/cell.jpg" onerror="alert(1)"><a href="javascript:alert(1)">link</a>']);
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("javascript:");
  });
  test("escapes legacy plain text rather than interpreting comparisons as tags", () => {
    expect(blogContentHtml(["Speed < 10 & distance > 5"])).toBe("<p>Speed &lt; 10 &amp; distance &gt; 5</p>");
  });
});
test("keeps uploaded pictures in the article body", () => {
  expect(blogContentHtml(['<img src="data:image/webp;base64,AAAA" alt="cell">'])).toContain('src="data:image/webp;base64,AAAA"');
});
