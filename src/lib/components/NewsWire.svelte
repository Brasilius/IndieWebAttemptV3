<script lang="ts">
	import { Tabs } from 'bits-ui';
	import PixelIcon from './PixelIcon.svelte';
	import type { NewsHeadline } from '$lib/world-types';

	let {
		items = [],
		loading = false,
		deferred = false,
		onLoad
	}: {
		items?: NewsHeadline[];
		loading?: boolean;
		deferred?: boolean;
		onLoad?: () => void;
	} = $props();

	let tab = $state<'all' | 'SE' | 'BR'>('all');

	let visibleItems = $derived.by(() => {
		const filtered = tab === 'all' ? items : items.filter((item) => item.source === tab);
		return filtered.slice(0, 6);
	});

	function formatRelative(iso: string | null): string {
		if (!iso) return 'LIVE';
		const diffMs = Date.now() - new Date(iso).getTime();
		if (Number.isNaN(diffMs) || diffMs < 0) return 'NOW';
		const mins = Math.floor(diffMs / 60000);
		if (mins < 60) return `${Math.max(1, mins)}m`;
		const hrs = Math.floor(mins / 60);
		if (hrs < 24) return `${hrs}h`;
		return `${Math.floor(hrs / 24)}d`;
	}
</script>

<section class="card framed-secondary">
	<div class="card-head accent-2">
		<span class="card-head-title">
			<PixelIcon name="globe" size={13} />
			<span>WIRE // SE + BR</span>
		</span>
		<span>NEWSSTAND</span>
	</div>

	<!-- Bento Outlet Masthead Plates (Aftonbladet + g1) -->
	<div class="masthead-strip">
		<a
			href="https://www.aftonbladet.se/"
			target="_blank"
			rel="noopener noreferrer"
			class="outlet-plate ab-plate"
			aria-label="Aftonbladet (Sweden)"
		>
			<svg class="ab-wordmark" viewBox="0 0 184 26" role="img" aria-label="Aftonbladet">
				<text
					x="3"
					y="21"
					fill="#1A1A1A"
					font-family="Impact, 'Arial Black', sans-serif"
					font-size="22"
					font-weight="900"
					letter-spacing="0.8"
				>
					AFTONBLADET
				</text>
				<text
					x="1.5"
					y="19.5"
					fill="#FFEB18"
					stroke="#1A1A1A"
					stroke-width="0.9"
					paint-order="stroke fill"
					font-family="Impact, 'Arial Black', sans-serif"
					font-size="22"
					font-weight="900"
					letter-spacing="0.8"
				>
					AFTONBLADET
				</text>
			</svg>
			<span class="outlet-meta">STOCKHOLM</span>
		</a>

		<a
			href="https://g1.globo.com/"
			target="_blank"
			rel="noopener noreferrer"
			class="outlet-plate g1-plate"
			aria-label="g1 Globo (Brazil)"
		>
			<svg class="g1-wordmark" viewBox="0 0 54 26" role="img" aria-label="g1">
				<text
					x="2"
					y="21"
					fill="#FFFFFF"
					font-family="'Bricolage Grotesk', 'Arial Rounded MT Bold', system-ui, sans-serif"
					font-size="24"
					font-weight="800"
					letter-spacing="-1.2"
				>
					g1
				</text>
			</svg>
			<span class="outlet-meta">SAO PAULO</span>
		</a>
	</div>

	<Tabs.Root
		value={tab}
		onValueChange={(v) => {
			tab = v as 'all' | 'SE' | 'BR';
		}}
	>
		<Tabs.List class="wire-tabs">
			<Tabs.Trigger value="all" class="wire-tab">ALL</Tabs.Trigger>
			<Tabs.Trigger value="SE" class="wire-tab">
				<span class="tab-mark ab-mark" aria-hidden="true">A</span>
				<span>AFTONBLADET</span>
			</Tabs.Trigger>
			<Tabs.Trigger value="BR" class="wire-tab">
				<span class="tab-mark g1-mark" aria-hidden="true">g1</span>
				<span>GLOBO</span>
			</Tabs.Trigger>
		</Tabs.List>

		<div class="card-body wire-body">
			{#if deferred}
				<div class="wire-state">
					<span>Slow connection detected. News wire paused.</span>
					{#if onLoad}
						<button type="button" class="action-btn" onclick={onLoad}>LOAD WIRE</button>
					{/if}
				</div>
			{:else if loading && items.length === 0}
				<div class="wire-state">Fetching Aftonbladet &amp; g1 headlines...</div>
			{:else if visibleItems.length === 0}
				<div class="wire-state">No headlines available right now.</div>
			{:else}
				<ul class="wire-list">
					{#each visibleItems as item}
						<li>
							{#if item.source === 'SE'}
								<span class="row-mark ab-mark" title="Aftonbladet (SE)" aria-label="Aftonbladet">A</span>
							{:else}
								<span class="row-mark g1-mark" title="g1 (BR)" aria-label="g1">g1</span>
							{/if}
							<a
								href={item.link}
								target="_blank"
								rel="noopener noreferrer"
								class="wire-title"
								title={`${item.outlet}: ${item.title}`}
							>
								{item.title}
							</a>
							<span class="wire-time">{formatRelative(item.publishedAt)}</span>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</Tabs.Root>
</section>

<style>
	.masthead-strip {
		display: grid;
		grid-template-columns: 1.35fr 1fr;
		gap: 6px;
		padding: 8px 10px;
		background: var(--panel-2);
		border-bottom: 1px solid var(--hairline);
	}

	.outlet-plate {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 5px 9px;
		border-radius: var(--radius-chip);
		min-height: 36px;
		overflow: hidden;
		transition: opacity var(--t);
	}
	.outlet-plate:hover {
		opacity: 0.9;
	}

	.ab-plate {
		background: #DD2A30;
		border: 1.5px solid #1A1A1A;
	}
	.ab-wordmark {
		height: 20px;
		width: auto;
		display: block;
		flex-shrink: 0;
	}

	.g1-plate {
		background: #C4170C;
		border: 1.5px solid rgba(255, 255, 255, 0.22);
	}
	.g1-wordmark {
		height: 20px;
		width: auto;
		display: block;
		flex-shrink: 0;
	}

	.outlet-meta {
		font-size: 9px;
		font-weight: 700;
		letter-spacing: 0.06em;
		color: rgba(255, 255, 255, 0.9);
		white-space: nowrap;
	}

	:global(.wire-tabs) {
		display: grid;
		grid-template-columns: 0.65fr 1.25fr 1fr;
		background: var(--panel-2);
		border-bottom: 1px solid var(--hairline);
	}
	:global(.wire-tab) {
		min-height: 34px;
		padding: 5px 4px;
		font-size: 10px;
		font-weight: 700;
		text-transform: uppercase;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 5px;
		border-right: 1px solid var(--hairline);
		color: var(--ink-muted);
	}
	:global(.wire-tab:last-child) {
		border-right: none;
	}
	:global(.wire-tab:hover) {
		background: var(--panel-hover);
		color: var(--ink);
	}
	:global(.wire-tab[data-state='active']) {
		background: var(--accent-2);
		color: var(--on-accent-2);
	}

	.tab-mark,
	.row-mark {
		display: inline-grid;
		place-items: center;
		border-radius: 2px;
		font-weight: 900;
		line-height: 1;
		flex-shrink: 0;
	}

	.tab-mark {
		min-width: 17px;
		height: 16px;
		padding: 0 3px;
		font-size: 10px;
	}

	.row-mark {
		min-width: 24px;
		height: 19px;
		padding: 0 4px;
		font-size: 11px;
	}

	.ab-mark {
		background: #DD2A30;
		color: #FFEB18;
		border: 1px solid #1A1A1A;
		font-family: Impact, 'Arial Black', sans-serif;
	}

	.g1-mark {
		background: #C4170C;
		color: #FFFFFF;
		font-family: 'Bricolage Grotesk', system-ui, sans-serif;
		text-transform: lowercase;
		letter-spacing: -0.05em;
	}

	.wire-body {
		padding: 6px 10px;
	}

	.wire-state {
		padding: 12px 4px;
		font-size: 11px;
		color: var(--ink-muted);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
	}

	.wire-list {
		list-style: none;
	}
	.wire-list li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: 8px;
		align-items: baseline;
		padding: 7px 4px;
		border-bottom: 1px solid var(--hairline);
		font-size: 12px;
	}
	.wire-list li:last-child {
		border-bottom: none;
	}
	.wire-list li:hover {
		background: var(--panel-hover);
	}

	.wire-title {
		font-weight: 700;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.wire-title:hover {
		color: var(--accent-1);
	}

	.wire-time {
		font-size: 10px;
		color: var(--ink-faint);
		white-space: nowrap;
	}

	@media (max-width: 520px) {
		.masthead-strip {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 380px) {
		:global(.wire-tab) {
			font-size: 9px;
			padding: 5px 2px;
			gap: 3px;
		}
	}
</style>
