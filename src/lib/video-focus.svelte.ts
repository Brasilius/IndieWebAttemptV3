import { browser } from '$app/environment';
import { VideoFocusController, isDocumentFocused } from './video-focus-core.ts';

function collectVideosFromNode(node: Node): HTMLVideoElement[] {
	if (typeof HTMLVideoElement !== 'undefined' && node instanceof HTMLVideoElement) {
		return [node];
	}
	if (typeof Element !== 'undefined' && node instanceof Element) {
		return Array.from(node.querySelectorAll('video'));
	}
	return [];
}

class VideoFocusStore {
	/** Reactive mirror of whether the website currently has visibility and window focus. */
	focused = $state(true);

	private controller = new VideoFocusController();
	private initialized = false;
	private cleanupListeners: (() => void) | null = null;

	init(): () => void {
		if (!browser) return () => {};
		if (this.initialized) {
			this.sync();
			return () => this.destroy();
		}

		this.initialized = true;

		const onFocusChange = () => this.sync();
		const onPageHide = () => this.sync(false);
		const onPlay = (event: Event) => {
			if (event.target instanceof HTMLVideoElement) {
				this.controller.onVideoPlay(event.target);
			}
		};
		const onPause = (event: Event) => {
			if (event.target instanceof HTMLVideoElement) {
				this.controller.onVideoPause(event.target);
			}
		};

		window.addEventListener('focus', onFocusChange);
		window.addEventListener('blur', onFocusChange);
		window.addEventListener('pageshow', onFocusChange);
		window.addEventListener('pagehide', onPageHide);
		document.addEventListener('visibilitychange', onFocusChange);
		document.addEventListener('play', onPlay, true);
		document.addEventListener('pause', onPause, true);

		const observer = new MutationObserver((mutations) => {
			const addedVideos: HTMLVideoElement[] = [];
			for (const mutation of mutations) {
				for (const node of mutation.addedNodes) {
					addedVideos.push(...collectVideosFromNode(node));
				}
			}
			if (addedVideos.length > 0) {
				this.controller.handleAddedVideos(addedVideos);
			}
		});

		if (document.documentElement) {
			observer.observe(document.documentElement, { childList: true, subtree: true });
		}

		this.cleanupListeners = () => {
			window.removeEventListener('focus', onFocusChange);
			window.removeEventListener('blur', onFocusChange);
			window.removeEventListener('pageshow', onFocusChange);
			window.removeEventListener('pagehide', onPageHide);
			document.removeEventListener('visibilitychange', onFocusChange);
			document.removeEventListener('play', onPlay, true);
			document.removeEventListener('pause', onPause, true);
			observer.disconnect();
		};

		this.sync();
		return () => this.destroy();
	}

	sync(forcedState?: boolean): void {
		if (!browser) return;
		const nextFocused = forcedState ?? isDocumentFocused(document);
		this.focused = nextFocused;
		const videos = document.querySelectorAll('video');
		this.controller.sync(nextFocused, videos);
	}

	destroy(): void {
		if (!this.initialized) return;
		this.cleanupListeners?.();
		this.cleanupListeners = null;
		this.initialized = false;
	}
}

export const videoFocus = new VideoFocusStore();
