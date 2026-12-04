// Optional usage analytics hook. The host page may define window.dotTrack(name)
// (dotapps.dev does, see its assets/track.js). Events fired before that script
// loads wait in window.__dotTrackQ for it to pick up. Without such a script
// nothing is ever sent, so self-hosted builds stay silent.
declare global {
	interface Window {
		dotTrack?: (name: string) => void;
		__dotTrackQ?: string[];
	}
}

export function track(name: string): void {
	try {
		if (window.dotTrack) {
			window.dotTrack(name);
		} else {
			(window.__dotTrackQ ??= []).push(name);
		}
	} catch {
		// Analytics must never break the app
	}
}
