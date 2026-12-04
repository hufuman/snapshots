import hljs from "highlight.js";
import MarkdownIt from "markdown-it";

const md = new MarkdownIt({
	breaks: true,
	html: true,
	linkify: true,
});

function sanitizeHtml(inputHtml: string): string {
	const doc = new DOMParser().parseFromString(inputHtml, "text/html");
	doc.querySelectorAll("script, style, iframe, object, embed").forEach((node) => {
		node.remove();
	});

	doc.querySelectorAll("*").forEach((node) => {
		for (const attr of [...node.attributes]) {
			const name = attr.name.toLowerCase();
			const value = attr.value.toLowerCase();
			const isEventHandler = name.startsWith("on");
			const isJavascriptUrl =
				(name === "href" || name === "src") && value.startsWith("javascript:");
			if (isEventHandler || isJavascriptUrl) {
				node.removeAttribute(attr.name);
			}
		}
	});

	return doc.body.innerHTML;
}

export function renderMarkdown(markdown: string): string {
	const rawHtml = md.render(markdown);
	return sanitizeHtml(rawHtml);
}

export function highlightCode(root: HTMLElement): void {
	root.querySelectorAll("pre code").forEach((block) => {
		hljs.highlightElement(block as HTMLElement);
	});
}
