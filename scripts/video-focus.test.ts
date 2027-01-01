import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	VideoFocusController,
	isDocumentFocused,
	type FocusVideoLike
} from '../src/lib/video-focus-core.ts';

function createMockVideo(opts: {
	paused?: boolean;
	ended?: boolean;
	autoplay?: boolean;
	disabled?: boolean;
	rejectPlay?: boolean;
} = {}): FocusVideoLike & { playCalls: number; pauseCalls: number; setPaused(v: boolean): void } {
	let paused = opts.paused ?? false;
	const ended = opts.ended ?? false;
	const autoplay = opts.autoplay ?? true;
	const dataset: Record<string, string | undefined> = opts.disabled ? { videoDisabled: 'true' } : {};

	const video = {
		get paused() {
			return paused;
		},
		get ended() {
			return ended;
		},
		get autoplay() {
			return autoplay;
		},
		dataset,
		playCalls: 0,
		pauseCalls: 0,
		setPaused(v: boolean) {
			paused = v;
		},
		play() {
			video.playCalls += 1;
			if (opts.rejectPlay) {
				return Promise.reject(new Error('Autoplay blocked'));
			}
			paused = false;
			return Promise.resolve();
		},
		pause() {
			video.pauseCalls += 1;
			paused = true;
		}
	};

	return video;
}

test('isDocumentFocused requires both visible document and window focus', () => {
	assert.equal(isDocumentFocused({ hidden: false, hasFocus: () => true }), true);
	assert.equal(isDocumentFocused({ hidden: true, hasFocus: () => true }), false);
	assert.equal(isDocumentFocused({ hidden: false, hasFocus: () => false }), false);
	assert.equal(isDocumentFocused({ hidden: true, hasFocus: () => false }), false);
});

test('playing videos pause on blur/hide and resume on focus', () => {
	const controller = new VideoFocusController();
	const v1 = createMockVideo({ paused: false });
	const v2 = createMockVideo({ paused: false });

	controller.sync(false, [v1, v2]);
	assert.equal(v1.paused, true);
	assert.equal(v2.paused, true);
	assert.equal(v1.pauseCalls, 1);

	controller.sync(true, [v1, v2]);
	assert.equal(v1.paused, false);
	assert.equal(v2.paused, false);
	assert.equal(v1.playCalls, 1);
});

test('manually paused videos stay paused across blur and refocus', () => {
	const controller = new VideoFocusController();
	const v1 = createMockVideo({ paused: false, autoplay: true });

	v1.pause();
	controller.onVideoPause(v1);

	controller.sync(false, [v1]);
	controller.sync(true, [v1]);
	assert.equal(v1.paused, true);
	assert.equal(v1.playCalls, 0);

	// Once played again while focused, future blur/focus resumes it
	v1.play();
	controller.onVideoPlay(v1);
	controller.sync(false, [v1]);
	assert.equal(v1.paused, true);
	controller.sync(true, [v1]);
	assert.equal(v1.paused, false);
});

test('unstarted autoplay videos mounted while unfocused pause and start when focused', () => {
	const controller = new VideoFocusController();
	controller.sync(false, []);

	const lateVideo = createMockVideo({ paused: true, autoplay: true });
	controller.handleAddedVideos([lateVideo]);
	assert.equal(lateVideo.pauseCalls, 1);

	// Even if browser attempts a delayed autoplay play event while still unfocused
	lateVideo.setPaused(false);
	controller.onVideoPlay(lateVideo);
	assert.equal(lateVideo.paused, true);

	controller.sync(true, [lateVideo]);
	assert.equal(lateVideo.paused, false);
	assert.equal(lateVideo.playCalls, 1);
});

test('disabled and ended videos never auto-resume on focus', () => {
	const controller = new VideoFocusController();
	const disabled = createMockVideo({ paused: true, autoplay: true, disabled: true });
	const ended = createMockVideo({ paused: true, ended: true, autoplay: true });

	controller.sync(false, [disabled, ended]);
	controller.sync(true, [disabled, ended]);

	assert.equal(disabled.playCalls, 0);
	assert.equal(ended.playCalls, 0);
});

test('rejected play promise during focus transition does not throw', async () => {
	const controller = new VideoFocusController();
	const blocked = createMockVideo({ paused: false, rejectPlay: true });

	controller.sync(false, [blocked]);
	assert.doesNotThrow(() => controller.sync(true, [blocked]));
	assert.equal(blocked.playCalls, 1);
	await new Promise((resolve) => setTimeout(resolve, 0));
});
