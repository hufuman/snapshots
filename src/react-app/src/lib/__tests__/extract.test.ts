import { describe, expect, it } from "vitest";
import { extractFromHtml } from "../extract";

describe("extractFromHtml", () => {
	it("extracts readable content and metadata", () => {
		const html = `
      <html>
        <head>
          <title>Sample page</title>
          <meta property="og:title" content="OG Title" />
          <meta property="og:description" content="OG summary" />
        </head>
        <body>
          <article>
            <h1>Body Title</h1>
            <p>This is some body content.</p>
          </article>
        </body>
      </html>
    `;
		const result = extractFromHtml(html, "https://example.com/post");
		expect(result.title).toContain("Title");
		expect(result.contentHtml).toContain("body content");
		expect(result.ogTitle).toBe("OG Title");
		expect(result.sourceUrl).toBe("https://example.com/post");
	});

	it("falls back to metadata when article is unavailable", () => {
		const html = `
      <html>
        <head>
          <meta property="og:title" content="Fallback title" />
          <meta property="og:description" content="Fallback description" />
        </head>
        <body></body>
      </html>
    `;
		const result = extractFromHtml(html, "https://example.com/empty");
		expect(result.title).toBe("Fallback title");
		expect(result.contentHtml).toContain("Fallback description");
	});

	it("uses Open Graph text when the visible body is a social login wall", () => {
		const tweet =
			"Kimi's interviews really are something.\nI referred a friend there and they told me how the second-round interviewer runs things.";
		const html = `
      <html>
        <head>
          <title>kabikabi on X: "${tweet}" / X</title>
          <meta property="og:title" content="kabikabi (@jakevin7) on X" />
          <meta property="og:description" content="${tweet}" />
        </head>
        <body>
          <main>
            <h1>kabikabi (@jakevin7) on X</h1>
            <p>See what’s happening and join the conversation</p>
            <button>Continue with phone</button>
            <p>or</p>
            <button>Log in with username or email</button>
            <p>Log in or sign up for X to see this post and join the conversation.</p>
          </main>
        </body>
      </html>
    `;
		const result = extractFromHtml(
			html,
			"https://x.com/jakevin7/status/2097959709445587175",
		);
		expect(result.title).toBe("kabikabi (@jakevin7) on X");
		expect(result.contentHtml).toContain("Kimi's interviews really are something");
		expect(result.contentHtml).not.toContain("Continue with phone");
		expect(result.contentHtml).not.toContain("Log in with username or email");
	});

	it("keeps a real article that happens to mention login flows", () => {
		const html = `
      <html>
        <head>
          <title>How to design a login page</title>
          <meta property="og:title" content="How to design a login page" />
          <meta property="og:description" content="A few principles for designing login pages." />
        </head>
        <body>
          <article>
            <h1>How to design a login page</h1>
            <p>Don't only offer Continue with phone; also provide Log in with username or email.</p>
            <p>A slogan like See what’s happening and join the conversation usually belongs to a social product.</p>
            <p>A real article should explain information architecture, error messages and accessibility instead of walling users out.</p>
          </article>
        </body>
      </html>
    `;
		const result = extractFromHtml(html, "https://example.com/login-ux");
		expect(result.contentHtml).toContain("Don't only offer Continue with phone");
		expect(result.contentHtml).toContain("A real article should explain information architecture");
	});

	it("uses JSON-LD articleBody instead of a short Open Graph excerpt", () => {
		const html = `
      <html>
        <head>
          <title>Full article</title>
          <meta property="og:title" content="Full article" />
          <meta property="og:description" content="This is only an excerpt…" />
          <script type="application/ld+json">
            {
              "@type": "Article",
              "headline": "Full article",
              "articleBody": "This is the first paragraph of the full text, with details missing from the excerpt.\\nThe second paragraph finishes the argument and the data instead of stopping at an ellipsis."
            }
          </script>
        </head>
        <body></body>
      </html>
    `;
		const result = extractFromHtml(html, "https://example.com/full-article");
		expect(result.contentHtml).toContain("with details missing from the excerpt");
		expect(result.contentHtml).toContain("instead of stopping at an ellipsis");
		expect(result.contentHtml).not.toMatch(/<p>This is only an excerpt…<\/p>/);
	});

	it("embeds og:image and sr-only text for X posts with SSR markup", () => {
		const full =
			"First paragraph of the post.\n\n(1) A list item.\n\n(2) The second part must not be lost.";
		const html = `
      <html>
        <head>
          <meta property="og:title" content="ruanyf (@ruanyf) on X" />
          <meta property="og:description" content="First paragraph of the post." />
          <meta property="og:image" content="https://pbs.twimg.com/media/Example?format=webp&amp;name=large" />
        </head>
        <body>
          <h1 class="sr-only">ruanyf on X: "${full}"</h1>
          <article>
            <img src="https://pbs.twimg.com/media/Example?format=webp&amp;name=large" />
            <p>First paragraph of the post.</p>
          </article>
        </body>
      </html>
    `;
		const result = extractFromHtml(
			html,
			"https://x.com/ruanyf/status/2115979000384553316",
		);
		expect(result.contentHtml).toContain("The second part must not be lost");
		expect(result.contentHtml).toContain('class="embed-media"');
		expect(result.contentHtml).toContain("data-remote-src=");
		expect(result.contentHtml).toContain("pbs.twimg.com/media/Example");
		expect(result.contentHtml).not.toContain("<img");
	});

	it("keeps the full social post when Open Graph text is truncated", () => {
		const full =
			"This is the first half of a long post that got truncated, and the full second half follows and must not be replaced by an ellipsis.";
		const html = `
      <html>
        <head>
          <title>user on X: "This is the first half of a long post that got truncated…" / X</title>
          <meta property="og:title" content="user (@user) on X" />
          <meta property="og:description" content="This is the first half of a long post that got truncated…" />
          <script type="application/ld+json">
            {
              "@type": "SocialMediaPosting",
              "articleBody": "${full}"
            }
          </script>
        </head>
        <body>
          <main>
            <p>See what’s happening and join the conversation</p>
            <button>Continue with phone</button>
            <p>Log in or sign up for X to see this post and join the conversation.</p>
          </main>
        </body>
      </html>
    `;
		const result = extractFromHtml(
			html,
			"https://x.com/user/status/1234567890123456789",
		);
		expect(result.contentHtml).toContain("the full second half follows");
		expect(result.contentHtml).not.toMatch(/<p>This is the first half of a long post that got truncated…<\/p>/);
	});
});
