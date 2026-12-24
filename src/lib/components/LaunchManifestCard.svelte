<script lang="ts">
	import { onMount } from 'svelte';
	import PixelIcon from './PixelIcon.svelte';
	import type { LaunchItem } from '$lib/world-types';

	let {
		launches = [],
		loading = false
	}: {
		launches?: LaunchItem[];
		loading?: boolean;
	} = $props();

	let now = $state(Date.now());

	onMount(() => {
		const timer = setInterval(() => {
			now = Date.now();
		}, 30000);
		return () => clearInterval(timer);
	});

	function formatCountdown(iso: string, currentMs: number): string {
		if (!iso) return 'TBD';
		const target = new Date(iso).getTime();
		if (Number.isNaN(target)) return 'TBD';
		const diff = target - currentMs;
		if (diff <= 0) return 'T+00:00';
		const mins = Math.floor(diff / 60000);
		const days = Math.floor(mins / (60 * 24));
		const hrs = Math.floor((mins % (60 * 24)) / 60);
		const remMins = mins % 60;
		if (days > 0) return `T-${days}d ${hrs}h`;
		return `T-${String(hrs).padStart(2, '0')}h ${String(remMins).padStart(2, '0')}m`;
	}

	let nextMission = $derived(launches[0] ?? null);
</script>

<section class="card framed-primary launch-card">
	<div class="card-head accent-1">
		<span class="card-head-title">
			<PixelIcon name="rocket" size={13} />
			<span>LAUNCH MANIFEST</span>
		</span>
		<span>ORBITAL</span>
	</div>

	<!-- Custom Pixel Launch Pad Silhouette & Live T-Minus Banner -->
	<div class="pad-banner">
		<svg viewBox="0 0 320 66" shape-rendering="crispEdges" class="pad-svg" role="img" aria-label="Pixel launch pad graphic">
			<rect width="320" height="66" fill="#0B0F18" />
			<!-- Stars -->
			<g fill="#5CE1E6" opacity="0.65">
				<rect x="20" y="10" width="2" height="2" />
				<rect x="82" y="16" width="2" height="2" />
				<rect x="132" y="8" width="2" height="2" />
				<rect x="190" y="14" width="2" height="2" />
				<rect x="240" y="10" width="2" height="2" />
				<rect x="296" y="18" width="2" height="2" />
			</g>
			<!-- Horizon Pad Base -->
			<rect x="0" y="56" width="320" height="10" fill="#182130" />
			<rect x="0" y="56" width="320" height="2" fill="#FF5B36" />

			<!-- Pixel Gantry Tower -->
			<g fill="#3E4E68">
				<rect x="22" y="12" width="4" height="44" />
				<rect x="34" y="12" width="4" height="44" />
				<rect x="22" y="16" width="16" height="2" />
				<rect x="22" y="26" width="16" height="2" />
				<rect x="22" y="36" width="16" height="2" />
				<rect x="22" y="46" width="16" height="2" />
				<!-- Umbilical arm -->
				<rect x="38" y="22" width="10" height="2" fill="#D4FF00" />
			</g>
			<!-- Tower beacon -->
			<rect x="23" y="8" width="3" height="3" fill="#FF5B36" />

			<!-- Standing Pixel Orbital Rocket -->
			<g transform="translate(48, 10)">
				<rect x="4" y="0" width="2" height="4" fill="#F2F0E8" />
				<rect x="2" y="4" width="6" height="6" fill="#F2F0E8" />
				<rect x="1" y="10" width="8" height="28" fill="#E8EEF5" />
				<rect x="1" y="18" width="8" height="4" fill="#FF5B36" />
				<rect x="-2" y="32" width="3" height="10" fill="#5CE1E6" />
				<rect x="9" y="32" width="3" height="10" fill="#5CE1E6" />
				<!-- Pad exhaust vent steam -->
				<rect x="1" y="40" width="8" height="6" fill="#FFC928" opacity="0.85" />
				<rect x="-6" y="44" width="22" height="2" fill="#F2F0E8" opacity="0.45" />
			</g>

			<!-- Live T-Minus Readout -->
			<text x="82" y="22" fill="#7F95B6" font-size="8" font-family="Departure Mono, monospace">
				NEXT ORBITAL WINDOW
			</text>
			<text x="82" y="41" fill="#D4FF00" font-size="16" font-weight="700" font-family="Departure Mono, monospace">
				{nextMission ? formatCountdown(nextMission.net, now) : loading ? 'SYNC...' : 'NO WINDOW'}
			</text>
			<text x="82" y="51" fill="#E8F1F8" font-size="8" font-family="Departure Mono, monospace">
				{nextMission ? nextMission.provider.slice(0, 32).toUpperCase() : 'LAUNCH LIBRARY 2'}
			</text>
		</svg>
	</div>

	<div class="card-body launch-body">
		{#if loading && launches.length === 0}
			<p class="launch-note">Loading upcoming launch manifest...</p>
		{:else if launches.length === 0}
			<p class="launch-note">Launch manifest temporarily unavailable.</p>
		{:else}
			<ul class="launch-list">
				{#each launches as item}
					<li>
						<span class={['sticker', item.status === 'Go' ? 's3' : 's2']}>{item.status}</span>
						<a href={item.url} target="_blank" rel="noopener noreferrer" class="launch-info">
							<strong>{item.name}</strong>
							<span class="launch-pad">{item.provider} · {item.pad}</span>
						</a>
						<span class="launch-t">{formatCountdown(item.net, now)}</span>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.launch-card {
		display: flex;
		flex-direction: column;
		height: 100%;
	}
	.pad-banner {
		background: #0B0F18;
		border-bottom: 1px solid var(--hairline);
	}
	.pad-svg {
		width: 100%;
		height: auto;
		display: block;
	}
	.launch-body {
		padding: 6px 10px;
	}
	.launch-note {
		padding: 8px 0;
		font-size: 11px;
		color: var(--ink-muted);
	}
	.launch-list {
		list-style: none;
	}
	.launch-list li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: 8px;
		align-items: center;
		padding: 7px 2px;
		border-bottom: 1px solid var(--hairline);
		font-size: 11px;
	}
	.launch-list li:last-child {
		border-bottom: none;
	}
	.launch-info {
		display: grid;
		gap: 2px;
		min-width: 0;
	}
	.launch-info strong {
		font-size: 12px;
		line-height: 1.2;
		overflow-wrap: anywhere;
	}
	.launch-info:hover strong {
		color: var(--accent-1);
	}
	.launch-pad {
		font-size: 10px;
		color: var(--ink-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.launch-t {
		font-size: 10px;
		font-weight: 700;
		color: var(--accent-2);
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
</style>
