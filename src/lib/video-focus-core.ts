export interface FocusVideoLike {
	readonly paused: boolean;
	readonly ended: boolean;
	readonly autoplay: boolean;
	readonly dataset?: DOMStringMap | Record<string, string | undefined>;
	play(): Promise<unknown> | unknown;
	pause(): void;
}

export interface DocumentFocusLike {
	hidden?: boolean;
	hasFocus?: () => boolean;
}

export function isDocumentFocused(doc: DocumentFocusLike | undefined): boolean {
	if (!doc) return true;
	if (doc.hidden) return false;
	return typeof doc.hasFocus === 'function' ? doc.hasFocus() : true;
}

function isVideoDisabled(video: FocusVideoLike): boolean {
	return video.dataset?.videoDisabled === 'true';
}

function safePlay(video: FocusVideoLike): void {
	try {
		const result = video.play();
		if (result && typeof (result as Promise<unknown>).catch === 'function') {
			(result as Promise<unknown>).catch(() => {
				// Ignore autoplay/abort rejections on focus transitions
			});
		}
	} catch {
		// Ignore synchronous play errors
	}
}

/**
 * Tracks website focus state against HTMLVideoElement playback so videos
 * pause whenever the page is out of focus or hidden and resume only the
 * videos that were paused by focus loss.
 */
export class VideoFocusController {
	private focused = true;
	private pausedByFocus = new WeakSet<FocusVideoLike>();
	private manuallyPaused = new WeakSet<FocusVideoLike>();

	get isFocused(): boolean {
		return this.focused;
	}

	sync(focused: boolean, videos: Iterable<FocusVideoLike>): void {
		this.focused = focused;

		if (!focused) {
			for (const video of videos) {
				this.pauseIfNeeded(video);
			}
			return;
		}

		for (const video of videos) {
			this.resumeIfNeeded(video);
		}
	}

	handleAddedVideos(videos: Iterable<FocusVideoLike>): void {
		if (this.focused) return;
		for (const video of videos) {
			this.pauseIfNeeded(video);
		}
	}

	onVideoPlay(video: FocusVideoLike): void {
		if (isVideoDisabled(video)) {
			this.pausedByFocus.delete(video);
			video.pause();
			return;
		}

		if (!this.focused) {
			this.manuallyPaused.delete(video);
			this.pausedByFocus.add(video);
			video.pause();
			return;
		}

		this.manuallyPaused.delete(video);
		this.pausedByFocus.delete(video);
	}

	onVideoPause(video: FocusVideoLike): void {
		if (!this.focused) return;

		this.pausedByFocus.delete(video);
		if (!video.ended) {
			this.manuallyPaused.add(video);
		}
	}

	private pauseIfNeeded(video: FocusVideoLike): void {
		if (isVideoDisabled(video)) {
			this.pausedByFocus.delete(video);
			if (!video.paused) {
				video.pause();
			}
			return;
		}

		if (video.ended) {
			this.pausedByFocus.delete(video);
			return;
		}

		const shouldResumeOnFocus =
			!video.paused || (video.autoplay && !this.manuallyPaused.has(video));

		if (!shouldResumeOnFocus) return;

		this.pausedByFocus.add(video);
		// Calling pause() even on an unstarted autoplay element cancels pending browser autoplay.
		video.pause();
	}

	private resumeIfNeeded(video: FocusVideoLike): void {
		if (isVideoDisabled(video) || video.ended) {
			this.pausedByFocus.delete(video);
			return;
		}

		if (!this.pausedByFocus.has(video)) return;

		this.pausedByFocus.delete(video);
		safePlay(video);
	}
}
