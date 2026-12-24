<script lang="ts">
	import PixelIcon from './PixelIcon.svelte';
	import type { RadioNow } from '$lib/world-types';

	let {
		radio = null,
		loading = false
	}: {
		radio?: RadioNow | null;
		loading?: boolean;
	} = $props();
</script>

<section class="card">
	<div class="card-head accent-3">
		<span class="card-head-title">
			<PixelIcon name="radio" size={13} />
			<span>SVERIGES RADIO P3</span>
		</span>
		<span>{radio?.kind === 'show' ? 'ON AIR' : 'LIVE'}</span>
	</div>

	<div class="card-body sr-body">
		{#if loading && !radio}
			<p class="sr-note">Tuning into SR P3...</p>
		{:else if !radio}
			<p class="sr-note">SR P3 feed currently offline.</p>
			<a
				href="https://sverigesradio.se/p3"
				target="_blank"
				rel="noopener noreferrer"
				class="action-btn sr-btn"
			>
				<span>OPEN SR P3</span>
				<PixelIcon name="arrow" size={11} />
			</a>
		{:else}
			<div class="sr-track">
				<span class="sticker s2">{radio.kind === 'song' ? 'TRACK' : 'SHOW'}</span>
				<div class="sr-text">
					<strong class="sr-primary">{radio.primary}</strong>
					<span class="sr-secondary">{radio.secondary}</span>
				</div>
			</div>
			<a
				href={radio.listenUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="action-btn sr-btn"
			>
				<span>LISTEN ON SR P3</span>
				<PixelIcon name="arrow" size={11} />
			</a>
		{/if}
	</div>
</section>

<style>
	.sr-body {
		display: grid;
		gap: 8px;
	}
	.sr-note {
		font-size: 11px;
		color: var(--ink-muted);
	}
	.sr-track {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		min-width: 0;
	}
	.sr-text {
		display: grid;
		gap: 2px;
		min-width: 0;
	}
	.sr-primary {
		font-size: 12px;
		line-height: 1.25;
		overflow-wrap: anywhere;
	}
	.sr-secondary {
		font-size: 11px;
		color: var(--ink-muted);
		overflow-wrap: anywhere;
	}
	.sr-btn {
		width: 100%;
		justify-content: space-between;
	}
</style>
