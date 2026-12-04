type CardVariant = "og" | "portrait";

type CardPreviewProps = {
	title: string;
	description?: string | null;
	coverImage?: string;
	sourceUrl?: string;
	variant: CardVariant;
	darkPaper: boolean;
};

export function CardPreview(props: CardPreviewProps) {
	const portrait = props.variant === "portrait";

	return (
		<section
			className={`paper paper-card ${portrait ? "paper-portrait" : "paper-og"} ${props.darkPaper ? "paper-dark" : ""}`}
		>
			{props.coverImage ? (
				<div className="card-cover">
					<img src={props.coverImage} alt="Cover image" referrerPolicy="no-referrer" />
				</div>
			) : (
				<div className="card-cover card-cover-fallback" />
			)}
			<div className="card-copy">
				<p className="card-kicker">Share Ready</p>
				<h2>{props.title}</h2>
				<p>{props.description || "Turn URLs and Markdown into shareable images."}</p>
				{props.sourceUrl ? (
					<span className="card-source">{new URL(props.sourceUrl).hostname}</span>
				) : null}
			</div>
		</section>
	);
}
