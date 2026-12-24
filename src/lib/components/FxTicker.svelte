<script lang="ts">
	import PixelIcon from './PixelIcon.svelte';
	import type { FxQuote } from '$lib/world-types';

	let {
		quotes = [],
		loading = false
	}: {
		quotes?: FxQuote[];
		loading?: boolean;
	} = $props();

	function formatPct(pct: number | null): string {
		if (pct === null) return 'ECB';
		const sign = pct > 0 ? '+' : '';
		return `${sign}${pct.toFixed(2)}%`;
	}
</script>

<section class="card">
	<div class="card-head">
		<span class="card-head-title">
			<PixelIcon name="coins" size={13} />
			<span>FX // USD · SEK · BRL</span>
		</span>
		<span>RATES</span>
	</div>

	<div class="card-body">
		{#if loading && quotes.length === 0}
			<p class="fx-note">Fetching exchange rates...</p>
		{:else if quotes.length === 0}
			<p class="fx-note">Exchange quotes temporarily unavailable.</p>
		{:else}
			<div class="fx-grid">
				{#each quotes as q}
					<div class="fx-cell">
						<span class="fx-pair">{q.pair}</span>
						<span class="fx-rate">{q.rate.toFixed(2)}</span>
						<span
							class={[
								'fx-delta',
								q.pctChange !== null && q.pctChange > 0 && 'up',
								q.pctChange !== null && q.pctChange < 0 && 'down'
							]}
						>
							{formatPct(q.pctChange)}
						</span>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.fx-note {
		font-size: 11px;
		color: var(--ink-muted);
	}

	.fx-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 6px;
	}

	.fx-cell {
		background: var(--panel-2);
		border: 1px solid var(--hairline);
		border-radius: var(--radius-chip);
		padding: 7px 6px;
		display: grid;
		gap: 2px;
		text-align: center;
		min-width: 0;
	}

	.fx-pair {
		font-size: 9px;
		color: var(--ink-muted);
		font-weight: 700;
	}

	.fx-rate {
		font-size: 14px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.fx-delta {
		font-size: 9px;
		color: var(--ink-faint);
		font-weight: 700;
	}
	.fx-delta.up {
		color: var(--accent-2);
	}
	.fx-delta.down {
		color: var(--accent-1);
	}
</style>
