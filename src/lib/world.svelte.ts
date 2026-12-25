import { browser } from '$app/environment';
import { getMediaPolicy } from '$lib/media-policy';
import type { WorldPayload } from '$lib/world-types';

class WorldStore {
	data = $state<WorldPayload | null>(null);
	loading = $state(true);
	deferred = $state(false);

	private initialized = false;
	private inflight: Promise<void> | null = null;

	ensureLoaded(): void {
		if (!browser || this.initialized) return;
		this.initialized = true;

		const { slowConnection } = getMediaPolicy();
		if (slowConnection) {
			this.deferred = true;
			this.loading = false;
		} else {
			void this.load();
		}
	}

	async load(): Promise<void> {
		if (!browser) return;
		if (this.inflight) return this.inflight;

		this.initialized = true;
		this.deferred = false;
		this.loading = true;

		this.inflight = (async () => {
			try {
				const res = await fetch('/api/world');
				if (res.ok) {
					this.data = (await res.json()) as WorldPayload;
				}
			} catch {
				// Individual widgets render offline fallbacks when data is null
			} finally {
				this.loading = false;
				this.inflight = null;
			}
		})();

		return this.inflight;
	}
}

export const worldStore = new WorldStore();
