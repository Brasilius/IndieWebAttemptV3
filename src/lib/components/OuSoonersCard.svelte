<script lang="ts">
	import PixelIcon from './PixelIcon.svelte';
	import type { OuFootballData } from '$lib/world-types';

	let {
		data = null,
		loading = false
	}: {
		data?: OuFootballData | null;
		loading?: boolean;
	} = $props();

	function formatGameDate(iso: string): string {
		if (!iso) return 'TBD';
		const dt = new Date(iso);
		if (Number.isNaN(dt.getTime())) return 'TBD';
		return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
	}
</script>

<section class="card ou-card">
	<div class="card-head ou-head">
		<span class="card-head-title">
			<PixelIcon name="football" size={13} />
			<span>SOONERS // CFB</span>
		</span>
		<span>
			{#if data?.rank}#{data.rank} · {/if}{data?.record ?? 'OKLAHOMA'}
		</span>
	</div>

	<!-- Custom Retro Stadium & Interlocking OU Graphic Banner -->
	<div class="ou-banner" aria-hidden="true">
		<svg viewBox="0 0 320 62" shape-rendering="crispEdges" class="ou-svg">
			<rect width="320" height="62" fill="#841617" />
			<!-- Turf yard-line stripes -->
			<g fill="rgba(253,249,216,0.12)">
				<rect x="0" y="50" width="320" height="12" />
				<rect x="64" y="0" width="2" height="62" />
				<rect x="116" y="0" width="2" height="62" />
				<rect x="168" y="0" width="2" height="62" />
				<rect x="220" y="0" width="2" height="62" />
				<rect x="272" y="0" width="2" height="62" />
			</g>
			<!-- Yard hash ticks -->
			<g fill="rgba(253,249,216,0.34)">
				<rect x="76" y="53" width="6" height="2" />
				<rect x="92" y="53" width="6" height="2" />
				<rect x="128" y="53" width="6" height="2" />
				<rect x="144" y="53" width="6" height="2" />
				<rect x="180" y="53" width="6" height="2" />
				<rect x="196" y="53" width="6" height="2" />
				<rect x="232" y="53" width="6" height="2" />
				<rect x="248" y="53" width="6" height="2" />
			</g>

			<!-- Interlocking Pixel OU Emblem -->
			<g transform="translate(14, 7)">
				<!-- O -->
				<path
					fill="#FDF9D8"
					d="M4 0h16v4h4v22h-4v4H4v-4H0V4h4V0zm2 5v20h12V5H6z"
				/>
				<!-- U interlocking -->
				<path
					fill="#1A0808"
					d="M16 14h8v24h10V14h8v26h-4v4H20v-4h-4V14z"
				/>
				<path
					fill="#FDF9D8"
					d="M18 15h6v23h10V15h6v24h-3v3H21v-3h-3V15z"
				/>
			</g>

			<!-- Header Stamp Text -->
			<text
				x="72"
				y="27"
				fill="#FDF9D8"
				font-family="Departure Mono, monospace"
				font-size="13"
				font-weight="700"
				letter-spacing="1.2"
			>
				OKLAHOMA SOONERS
			</text>
			<text
				x="72"
				y="43"
				fill="rgba(253,249,216,0.82)"
				font-family="Departure Mono, monospace"
				font-size="9"
			>
				BOOMER SOONER // NORMAN, OK
			</text>

			<!-- 16-bit Pixel Football Sprite -->
			<g transform="translate(268, 13)">
				<path
					fill="#4A2311"
					d="M10 2h16v3h5v3h3v4h2v8h-2v4h-3v3h-5v3H10v-3H5v-3H2v-4H0v-8h2V8h3V5h5V2z"
				/>
				<path
					fill="#A14E25"
					d="M10 5h16v3h5v4h3v8h-3v4h-5v3H10v-3H5v-4H2v-8h3V8h5V5z"
				/>
				<!-- Cream stripes & laces -->
				<rect x="7" y="8" width="3" height="16" fill="#FDF9D8" />
				<rect x="26" y="8" width="3" height="16" fill="#FDF9D8" />
				<rect x="13" y="15" width="10" height="2" fill="#FDF9D8" />
				<rect x="14" y="13" width="2" height="6" fill="#FDF9D8" />
				<rect x="17" y="13" width="2" height="6" fill="#FDF9D8" />
				<rect x="20" y="13" width="2" height="6" fill="#FDF9D8" />
			</g>
		</svg>
	</div>

	<div class="card-body ou-body">
		{#if loading && !data}
			<p class="ou-note">Loading Oklahoma football schedule...</p>
		{:else if !data}
			<p class="ou-note">ESPN schedule temporarily unavailable.</p>
		{:else}
			{#if data.liveGame}
				<div class="ou-row live-row">
					<span class="sticker s1">LIVE</span>
					<div class="ou-match">
						<strong>OU {data.liveGame.ouScore ?? '0'} - {data.liveGame.oppScore ?? '0'} {data.liveGame.opponentAbbr}</strong>
						<span class="ou-sub">
							{data.liveGame.statusDetail}{data.liveGame.network ? ` · ${data.liveGame.network}` : ''}
						</span>
					</div>
				</div>
			{/if}

			{#if data.lastGame}
				<div class="ou-row">
					<span class={['sticker', data.lastGame.result === 'W' ? 's3' : 's1']}>
						{data.lastGame.result ?? 'FIN'}
					</span>
					<div class="ou-match">
						<strong>
							{data.lastGame.homeAway} {data.lastGame.opponent} ({data.lastGame.ouScore ?? '-'}-{data.lastGame.oppScore ?? '-'})
						</strong>
						<span class="ou-sub">Last final · {formatGameDate(data.lastGame.date)}</span>
					</div>
				</div>
			{/if}

			{#if data.nextGame}
				<div class="ou-row">
					<span class="sticker s2">NEXT</span>
					<div class="ou-match">
						<strong>{data.nextGame.homeAway} {data.nextGame.opponent}</strong>
						<span class="ou-sub">
							{formatGameDate(data.nextGame.date)}{data.nextGame.network ? ` · ${data.nextGame.network}` : ''}
						</span>
					</div>
				</div>
			{/if}

			{#if data.standing}
				<p class="ou-standing">{data.standing}</p>
			{/if}

			<a
				href={data.liveGame?.link ?? data.nextGame?.link ?? data.teamUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="action-btn ou-btn"
			>
				<span>ESPN SOONERS HUB</span>
				<PixelIcon name="arrow" size={11} />
			</a>
		{/if}
	</div>
</section>

<style>
	.ou-card {
		border: 2px solid #841617;
	}
	.ou-head {
		background: #841617;
		color: #FDF9D8;
		border-bottom: none;
	}
	.ou-banner {
		border-bottom: 1px solid var(--hairline);
		background: #841617;
	}
	.ou-svg {
		width: 100%;
		height: auto;
		display: block;
	}

	.ou-body {
		display: grid;
		gap: 7px;
	}
	.ou-note,
	.ou-standing {
		font-size: 11px;
		color: var(--ink-muted);
	}

	.ou-row {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 8px;
		background: var(--panel-2);
		border-radius: var(--radius-chip);
		border: 1px solid var(--hairline);
	}
	.live-row {
		border-color: var(--frame-accent);
	}
	.ou-match {
		display: grid;
		gap: 1px;
		min-width: 0;
		font-size: 12px;
	}
	.ou-match strong {
		overflow-wrap: anywhere;
	}
	.ou-sub {
		font-size: 10px;
		color: var(--ink-muted);
	}
	.ou-btn {
		width: 100%;
		justify-content: space-between;
	}
</style>
