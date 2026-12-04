import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import {
	DocumentPreview,
	type PaperTheme,
} from "./src/components/DocumentPreview";
import { captureElementAsPng, copyBlobToClipboard } from "./src/lib/capture";
import { extractFromHtml, type ExtractedContent } from "./src/lib/extract";
import { renderMarkdown } from "./src/lib/markdown";
import { extractFirstHttpUrl } from "./src/lib/extract-url";
import { resolvePreview } from "./src/lib/preview-mode";
import { API_FETCH_PATH } from "../shared/paths";
import { track } from "./src/lib/track";
import {
	LANGS,
	getLang,
	setLang,
	t,
	translateApiError,
	type Lang,
} from "./src/lib/i18n";

const PAPER_THEMES: PaperTheme[] = ["frosted", "dark", "light"];

const PAPER_CAPTURE_BG: Record<PaperTheme, string | null> = {
	frosted: null,
	dark: "#1c1a17",
	light: "#f8f0df",
};

const CREDIT_KEY = "snapshots.credit";

function App() {
	const paperRef = useRef<HTMLElement | null>(null);
	const [urlInput, setUrlInput] = useState("");
	const [markdownInput, setMarkdownInput] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [paperTheme, setPaperTheme] = useState<PaperTheme>("light");
	const [extracted, setExtracted] = useState<ExtractedContent | null>(null);
	const [notice, setNotice] = useState<string | null>(null);
	const [lang, setLangState] = useState<Lang>(getLang);
	const [showCredit, setShowCredit] = useState(() => {
		try {
			return localStorage.getItem(CREDIT_KEY) !== "off";
		} catch {
			return true;
		}
	});

	function changeCredit(next: boolean) {
		setShowCredit(next);
		track(`sn_credit:${next ? "on" : "off"}`);
		try {
			localStorage.setItem(CREDIT_KEY, next ? "on" : "off");
		} catch {
			// Storage unavailable: keep the choice for this visit only
		}
	}
	const d = t();

	useEffect(() => {
		setLang(lang);
		const url = new URL(location.href);
		if (url.searchParams.has("lang")) {
			url.searchParams.delete("lang");
			history.replaceState(null, "", url);
		}
		const title = t().title;
		document.title = `${title} · ${t().eyebrow} — Dot Apps`;
	}, [lang]);

	function changeLang(next: Lang) {
		track(`sn_lang:${next}`);
		setLang(next);
		setLangState(next);
		setError(null);
		setNotice(null);
	}

	const markdownHtml = useMemo(
		() => renderMarkdown(markdownInput),
		[markdownInput],
	);

	const resolvedUrl = useMemo(
		() => extractFirstHttpUrl(urlInput) ?? "",
		[urlInput],
	);

	const preview = useMemo(
		() =>
			resolvePreview({
				url: resolvedUrl,
				markdown: markdownInput,
				extracted,
				markdownHtml,
			}),
		// Placeholder text must follow language changes
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[resolvedUrl, markdownInput, extracted, markdownHtml, lang],
	);

	// Bookmarklet / share link: /snapshots/?url=<address> extracts the page on load
	useEffect(() => {
		const url = new URL(location.href);
		const shared = url.searchParams.get("url") ?? url.searchParams.get("text");
		if (!shared) {
			return;
		}
		url.searchParams.delete("url");
		url.searchParams.delete("text");
		history.replaceState(null, "", url);
		track("sn_via_bookmarklet");
		setUrlInput(shared);
		void handleFetchUrl(shared);
		// Run once on first load
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	async function handleFetchUrl(input: string = urlInput) {
		setError(null);
		setNotice(null);
		if (!input.trim()) {
			setError(d.errNoUrl);
			return;
		}
		const fetchUrl = extractFirstHttpUrl(input);
		if (!fetchUrl) {
			setError(d.errBadUrl);
			return;
		}
		if (fetchUrl !== input.trim()) {
			setUrlInput(fetchUrl);
		}
		setLoading(true);
		try {
			const res = await fetch(API_FETCH_PATH, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ url: fetchUrl }),
			});
			let data: {
				error?: string;
				finalUrl?: string;
				html?: string;
			};
			try {
				data = (await res.json()) as {
					error?: string;
					finalUrl?: string;
					html?: string;
				};
			} catch {
				throw new Error(d.errApi(res.status));
			}
			if (!res.ok || !data.html || !data.finalUrl) {
				throw new Error(translateApiError(data.error));
			}
			const parsed = extractFromHtml(data.html, data.finalUrl);
			setExtracted(parsed);
			setNotice(d.okFetched);
			track("sn_fetch_ok");
		} catch (err) {
			track("sn_fetch_fail");
			setError(err instanceof Error ? err.message : d.errFetch);
		} finally {
			setLoading(false);
		}
	}

	async function handleCopy() {
		if (!paperRef.current) {
			return;
		}
		setNotice(null);
		try {
			const blob = await captureElementAsPng(paperRef.current, {
				fileName: "snapshot-copy.png",
				scale: 2,
				backgroundColor: PAPER_CAPTURE_BG[paperTheme],
			});
			await copyBlobToClipboard(blob);
			setNotice(d.okCopied);
			track(
				`sn_copy_ok:${markdownInput.trim() ? "markdown" : extracted ? "url" : "empty"}`,
			);
		} catch (err) {
			track("sn_copy_fail");
			setError(err instanceof Error ? err.message : d.errCopy);
		}
	}

	return (
		<div className="lab-shell">
			<nav className="sitebar">
				<a className="home-link" href={`/${lang}/`}>
					<img src="/img/favicon.png" alt="" width="20" height="20" />
					{d.back}
				</a>
				<div className="sitebar-r">
				<a className="about-link" href={`/${lang}/snapshots/`}>
					{d.about}
				</a>
				<label className="lang-select">
					<span className="sr-only">{d.language}</span>
					<select
						value={lang}
						onChange={(e) => changeLang(e.target.value as Lang)}
						aria-label={d.language}
					>
						{LANGS.map((l) => (
							<option key={l.code} value={l.code} lang={l.html}>
								{l.label}
							</option>
						))}
					</select>
				</label>
				</div>
			</nav>
			<header className="topbar">
				<div>
					<p className="eyebrow">{d.eyebrow}</p>
					<h1>{d.title}</h1>
				</div>
			</header>

			<div className="workspace">
				<section className="panel controls">
					<h2>{d.input}</h2>
					<div className="input-stack">
						<input
							type="text"
							placeholder={d.urlPlaceholder}
							value={urlInput}
							onChange={(e) => setUrlInput(e.target.value)}
						/>
						<button onClick={() => handleFetchUrl()} disabled={loading}>
							{loading ? d.fetching : d.fetch}
						</button>
						<textarea
							placeholder={d.mdPlaceholder}
							value={markdownInput}
							onChange={(e) => setMarkdownInput(e.target.value)}
							rows={12}
						/>
						<p className="input-hint">{d.hint}</p>
					</div>

					<h2>{d.background}</h2>
					<div className="theme-grid">
						{PAPER_THEMES.map((theme) => (
							<button
								key={theme}
								type="button"
								className={paperTheme === theme ? "selected" : ""}
								aria-pressed={paperTheme === theme}
								onClick={() => {
									setPaperTheme(theme);
									track(`sn_theme:${theme}`);
								}}
							>
								{d.themes[theme]}
							</button>
						))}
					</div>

					<h2>{d.export}</h2>
					<div className="export-actions">
						<button onClick={handleCopy}>{d.copy}</button>
						<label className="credit-toggle">
							<input
								type="checkbox"
								checked={showCredit}
								onChange={(e) => changeCredit(e.target.checked)}
							/>
							{d.credit}
						</label>
					</div>

					{error ? <p className="status status-error">{error}</p> : null}
					{notice ? <p className="status status-ok">{notice}</p> : null}
				</section>

				<section className="panel preview-panel">
					<h2>{d.preview}</h2>
					<div
						className={`preview-wrap${paperTheme === "frosted" ? " preview-wrap-frosted" : ""}`}
					>
						<DocumentPreview
							paperRef={paperRef}
							title={preview.title}
							contentHtml={preview.contentHtml}
							sourceUrl={preview.sourceUrl}
							qrUrl={preview.qrUrl}
							showCredit={showCredit}
							paperTheme={paperTheme}
						/>
					</div>
				</section>
			</div>
		</div>
	);
}

export default App;
