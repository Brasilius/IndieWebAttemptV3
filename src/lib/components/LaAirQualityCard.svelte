<script lang="ts">
	import PixelIcon from './PixelIcon.svelte';
	import type { AirQualityData } from '$lib/world-types';

	let {
		air = null,
		loading = false
	}: {
		air?: AirQualityData | null;
		loading?: boolean;
	} = $props();

	let skyPalette = $derived.by(() => {
		const cat = air?.category ?? 'GOOD';
		if (cat === 'HAZARDOUS' || cat === 'UNHEALTHY') {
			return { sky: '#38121B', haze: '#FF4D2E', accent: '#FF4D2E', tier: 4 };
		}
		if (cat === 'SENSITIVE') {
			return { sky: '#351D12', haze: '#FF8A2B', accent: '#FF8A2B', tier: 3 };
		}
		if (cat === 'MODERATE') {
			return { sky: '#252315', haze: '#FFC928', accent: '#FFC928', tier: 2 };
		}
		return { sky: '#0E2430', haze: '#00E5D1', accent: '#D4FF00', tier: 1 };
	});
</script>

<section class="card framed-secondary">
	<div class="card-head accent-2">
		<span class="card-head-title">
			<PixelIcon name="wind" size={13} />
			<span>LA AIR QUALITY</span>
		</span>
		<span>{air ? air.category : 'EL SEGUNDO'}</span>
	</div>

	<!-- Custom Pixel LA / South Bay Skyline & Palm Tree Haze Graphic -->
	<div class="aqi-banner" aria-hidden="true">
		<svg viewBox="0 0 320 56" shape-rendering="crispEdges" class="aqi-svg">
			<rect width="320" height="56" fill={skyPalette.sky} />
			<!-- Atmospheric haze band -->
			<rect x="0" y="28" width="320" height="14" fill={skyPalette.haze} opacity="0.22" />
			<rect x="0" y="36" width="320" height="8" fill={skyPalette.haze} opacity="0.34" />

			<!-- Coastal sun disc -->
			<rect x="266" y="10" width="16" height="16" fill={skyPalette.accent} opacity="0.9" />
			<rect x="262" y="14" width="24" height="8" fill={skyPalette.accent} opacity="0.9" />

			<!-- Pixel DTLA / South Bay skyline silhouette -->
			<g fill="#121822">
				<rect x="0" y="44" width="320" height="12" />
				<rect x="132" y="24" width="14" height="20" />
				<rect x="148" y="16" width="16" height="28" />
				<rect x="152" y="12" width="8" height="4" />
				<rect x="166" y="26" width="12" height="18" />
				<rect x="180" y="20" width="14" height="24" />
				<rect x="196" y="30" width="16" height="14" />
				<rect x="214" y="24" width="12" height="20" />
			</g>
			<!-- Tiny skyline window pixels -->
			<g fill={skyPalette.accent} opacity="0.75">
				<rect x="152" y="20" width="2" height="2" />
				<rect x="158" y="26" width="2" height="2" />
				<rect x="184" y="24" width="2" height="2" />
				<rect x="188" y="30" width="2" height="2" />
			</g>

			<!-- Pixel Palm Tree Silhouettes -->
			<g fill="#0A0E14">
				<!-- Left palm -->
				<rect x="236" y="26" width="3" height="18" />
				<rect x="228" y="22" width="8" height="3" />
				<rect x="239" y="22" width="8" height="3" />
				<rect x="231" y="19" width="13" height="3" />
				<!-- Right palm -->
				<rect x="294" y="22" width="3" height="22" />
				<rect x="285" y="18" width="9" height="3" />
				<rect x="297" y="18" width="9" height="3" />
				<rect x="289" y="15" width="13" height="3" />
			</g>

			<!-- Live AQI Stamp -->
			<text x="12" y="20" fill="#A5B8D0" font-size="8" font-family="Departure Mono, monospace">
				US EPA AQI // LAX
			</text>
			<text x="12" y="40" fill={skyPalette.accent} font-size="18" font-weight="700" font-family="Departure Mono, monospace">
				{air ? `AQI ${air.usAqi}` : loading ? 'AQI ...' : 'AQI --'}
			</text>
		</svg>
	</div>

	<div class="card-body aqi-body">
		<!-- 4-segment EPA AQI bar -->
		<div class="aqi-bar" aria-hidden="true">
			<span class={['aqi-seg', skyPalette.tier >= 1 && 'good']}></span>
			<span class={['aqi-seg', skyPalette.tier >= 2 && 'mod']}></span>
			<span class={['aqi-seg', skyPalette.tier >= 3 && 'usg']}></span>
			<span class={['aqi-seg', skyPalette.tier >= 4 && 'unh']}></span>
		</div>

		<div class="aqi-metrics">
			<div class="aqi-cell">
				<span class="m-k">PM2.5</span>
				<span class="m-v">{air?.pm25 !== null && air?.pm25 !== undefined ? `${air.pm25}` : '--'}</span>
			</div>
			<div class="aqi-cell">
				<span class="m-k">PM10</span>
				<span class="m-v">{air?.pm10 !== null && air?.pm10 !== undefined ? `${air.pm10}` : '--'}</span>
			</div>
			<div class="aqi-cell">
				<span class="m-k">OZONE</span>
				<span class="m-v">{air?.ozone !== null && air?.ozone !== undefined ? `${air.ozone}` : '--'}</span>
			</div>
		</div>
	</div>
</section>

<style>
	.aqi-banner {
		background: #0E2430;
		border-bottom: 1px solid var(--hairline);
	}
	.aqi-svg {
		width: 100%;
		height: auto;
		display: block;
	}
	.aqi-body {
		display: grid;
		gap: 8px;
		padding: 8px 10px;
	}
	.aqi-bar {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 3px;
	}
	.aqi-seg {
		height: 6px;
		border-radius: 1px;
		background: var(--hairline);
	}
	.aqi-seg.good {
		background: var(--accent-2);
	}
	.aqi-seg.mod {
		background: var(--accent-4);
	}
	.aqi-seg.usg {
		background: var(--accent-1);
	}
	.aqi-seg.unh {
		background: #FF4D79;
	}
	.aqi-metrics {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 6px;
	}
	.aqi-cell {
		background: var(--panel-2);
		border: 1px solid var(--hairline);
		border-radius: var(--radius-chip);
		padding: 5px 4px;
		text-align: center;
		display: grid;
		gap: 1px;
	}
	.m-k {
		font-size: 9px;
		color: var(--ink-muted);
		font-weight: 700;
	}
	.m-v {
		font-size: 12px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
</style>
