import { browser } from '$app/environment';

export type SiteMode = 'normal' | 'recruiter';
export type StoredSiteMode = SiteMode | 'unset';

export const MODE_STORAGE_KEY = 'site-mode';

function readStoredMode(): StoredSiteMode {
	if (!browser) return 'normal';
	try {
		const raw = localStorage.getItem(MODE_STORAGE_KEY);
		if (raw === 'normal' || raw === 'recruiter') {
			return raw;
		}
	} catch {
		return 'normal';
	}
	return 'unset';
}

function writeStoredMode(mode: SiteMode): void {
	if (!browser) return;
	try {
		localStorage.setItem(MODE_STORAGE_KEY, mode);
	} catch {
		// Ignore storage quota / privacy mode errors
	}
}

class SiteModeState {
	/** Active rendered layout mode (defaults to 'normal' for SSR parity). */
	mode = $state<SiteMode>('normal');
	/** Whether the first-visit pixel intro + mode selector overlay is open. */
	introOpen = $state(false);
	/** Whether client-side localStorage hydration has completed. */
	ready = $state(false);

	init(): void {
		if (!browser) return;

		const params = new URLSearchParams(window.location.search);
		const forceIntro = params.get('intro') === '1';
		const paramMode = params.get('mode');

		if (paramMode === 'normal' || paramMode === 'recruiter') {
			this.mode = paramMode;
			writeStoredMode(paramMode);
			this.introOpen = false;
			document.documentElement.dataset.mode = paramMode;
		} else {
			const stored = readStoredMode();
			if (forceIntro || stored === 'unset') {
				this.mode = stored === 'recruiter' ? 'recruiter' : 'normal';
				this.introOpen = true;
				document.documentElement.dataset.mode = 'unset';
			} else {
				this.mode = stored;
				this.introOpen = false;
				document.documentElement.dataset.mode = stored;
			}
		}

		this.ready = true;
		document.documentElement.dataset.modeReady = 'true';
	}

	choose(next: SiteMode): void {
		this.mode = next;
		this.introOpen = false;
		writeStoredMode(next);
		if (browser) {
			document.documentElement.dataset.mode = next;
			document.documentElement.dataset.modeReady = 'true';
		}
	}

	replayIntro(): void {
		this.introOpen = true;
	}

	closeIntro(): void {
		this.introOpen = false;
		if (browser) {
			document.documentElement.dataset.mode = this.mode;
			document.documentElement.dataset.modeReady = 'true';
		}
	}
}

export const siteMode = new SiteModeState();
