<script lang="ts">
	import { onMount } from 'svelte';
	import { getMediaPolicy } from '$lib/media-policy';
	import PixelIcon from './PixelIcon.svelte';

	interface StarTarget {
		short: string;
		name: string;
		cls: string;
		dist: string;
		coords: string;
		constellation: string;
		x: number;
		y: number;
		color: string;
	}

	const stars: StarTarget[] = [
		{
			short: 'POLARIS',
			name: 'POLARIS',
			cls: 'F7Ib',
			dist: '433 LY',
			coords: 'RA 02h 31m | DEC +89d 15m',
			constellation: 'URSA MINOR',
			x: 150,
			y: 24,
			color: '#D4FF00'
		},
		{
			short: 'TAU CETI',
			name: 'TAU CETI',
			cls: 'G8V',
			dist: '11.9 LY',
			coords: 'RA 01h 44m | DEC -15d 56m',
			constellation: 'CETUS',
			x: 220,
			y: 98,
			color: '#5CE1E6'
		},
		{
			short: 'BETEL',
			name: 'BETELGEUSE',
			cls: 'M1-2Ia',
			dist: '548 LY',
			coords: 'RA 05h 55m | DEC +07d 24m',
			constellation: 'ORION',
			x: 86,
			y: 62,
			color: '#FF5B36'
		},
		{
			short: 'SIRIUS',
			name: 'SIRIUS',
			cls: 'A1V',
			dist: '8.60 LY',
			coords: 'RA 06h 45m | DEC -16d 42m',
			constellation: 'CANIS MAJOR',
			x: 206,
			y: 128,
			color: '#5CE1E6'
		}
	];

	let activeIndex = $state(0);
	let reducedMotion = $state(false);

	let activeStar = $derived(stars[activeIndex]);

	onMount(() => {
		reducedMotion = getMediaPolicy().reducedMotion;
	});
</script>

<section class="card framed-secondary">
	<div class="card-head accent-2">
		<span class="card-head-title">
			<PixelIcon name="star" size={13} />
			<span>ORBITAL WAYPOINTS</span>
		</span>
		<span>{reducedMotion ? 'STATIC CHART' : 'DOT-MATRIX'}</span>
	</div>

	<div class={['starfinder-wrap', reducedMotion && 'static-chart']}>
		<svg class="starfinder-svg" viewBox="0 0 300 168" shape-rendering="crispEdges" role="img" aria-label="Analog dot-matrix star finder chart">
			<defs>
				<pattern id="dotMatrixGrid" width="8" height="8" patternUnits="userSpaceOnUse">
					<rect x="3" y="3" width="2" height="2" fill="rgba(92,225,230,0.16)" />
				</pattern>
			</defs>
			<rect width="300" height="168" fill="#070B12" />
			<rect width="300" height="168" fill="url(#dotMatrixGrid)" />

			<circle cx="150" cy="84" r="68" fill="none" stroke="rgba(92,225,230,0.28)" stroke-width="1" stroke-dasharray="3 3" />
			<circle cx="150" cy="84" r="42" fill="none" stroke="rgba(92,225,230,0.22)" stroke-width="1" stroke-dasharray="2 4" />
			<line x1="150" y1="8" x2="150" y2="160" stroke="rgba(92,225,230,0.18)" stroke-width="1" />
			<line x1="20" y1="84" x2="280" y2="84" stroke="rgba(92,225,230,0.18)" stroke-width="1" />

			<text x="147" y="12" fill="#7F95B6" font-size="8" font-family="Departure Mono, monospace">N</text>
			<text x="147" y="165" fill="#7F95B6" font-size="8" font-family="Departure Mono, monospace">S</text>
			<text x="6" y="87" fill="#7F95B6" font-size="8" font-family="Departure Mono, monospace">W</text>
			<text x="286" y="87" fill="#7F95B6" font-size="8" font-family="Departure Mono, monospace">E</text>

			<g class="sf-sweep">
				<line x1="150" y1="84" x2="150" y2="16" stroke="#D4FF00" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.72" />
				<rect x="148" y="16" width="4" height="4" fill="#D4FF00" />
			</g>

			<polyline
				points="150,24 220,98 86,62 206,128"
				fill="none"
				stroke="rgba(255,91,54,0.65)"
				stroke-width="1.5"
				stroke-dasharray="4 3"
			/>

			<g transform={`translate(${activeStar.x}, ${activeStar.y})`}>
				<rect
					class="sf-ring-pulse"
					x="-10"
					y="-10"
					width="20"
					height="20"
					fill="none"
					stroke="#D4FF00"
					stroke-width="1.5"
					stroke-dasharray="4 2"
				/>
			</g>

			{#each stars as star, idx}
				<rect
					x={star.x - 3}
					y={star.y - 3}
					width="6"
					height="6"
					fill={idx === activeIndex ? '#D4FF00' : star.color}
				/>
			{/each}

			<text x="160" y="28" fill="#F2F0E8" font-size="9" font-family="Departure Mono, monospace">POLARIS</text>
			<text x="227" y="101" fill="#5CE1E6" font-size="9" font-family="Departure Mono, monospace">TAU CETI</text>
			<text x="24" y="56" fill="#FF8A70" font-size="9" font-family="Departure Mono, monospace">BETELGEUSE</text>
			<text x="213" y="132" fill="#5CE1E6" font-size="9" font-family="Departure Mono, monospace">SIRIUS</text>

			<rect class="sf-blink" x="8" y="8" width="4" height="4" fill="#D4FF00" />
			<text x="16" y="13" fill="#7F95B6" font-size="8" font-family="Departure Mono, monospace">LOCK</text>
		</svg>

		<div class="starfinder-readout">
			<div><span class="sm-k">STAR</span><span class="sm-v">{activeStar.name}</span></div>
			<div><span class="sm-k">CLASS</span><span class="sm-v">{activeStar.cls}</span></div>
			<div><span class="sm-k">DIST</span><span class="sm-v">{activeStar.dist}</span></div>
		</div>

		<div class="starfinder-sub">
			<span>{activeStar.coords}</span>
			<span>{activeStar.constellation}</span>
		</div>

		<div class="wpt-bar">
			{#each stars as star, idx}
				<button
					type="button"
					class={['wpt-btn', activeIndex === idx && 'active']}
					onclick={() => (activeIndex = idx)}
				>
					{star.short}
				</button>
			{/each}
		</div>
	</div>
</section>

<style>
	.starfinder-wrap {
		background: #070B12;
		color: #E8F1F8;
		overflow: hidden;
	}

	.starfinder-svg {
		width: 100%;
		height: 168px;
		display: block;
	}

	.sf-sweep {
		transform-origin: 150px 84px;
		animation: radar-sweep 9s steps(36, end) infinite;
	}
	.sf-ring-pulse {
		transform-box: fill-box;
		transform-origin: center;
		animation: dot-pulse 2s steps(4, end) infinite;
	}
	.sf-blink {
		animation: matrix-blink 1.8s steps(2, end) infinite;
	}

	.static-chart .sf-sweep,
	.static-chart .sf-ring-pulse,
	.static-chart .sf-blink {
		animation: none;
	}

	@keyframes radar-sweep {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}
	@keyframes dot-pulse {
		0%, 100% { opacity: 1; transform: scale(1); }
		50% { opacity: 0.45; transform: scale(1.22); }
	}
	@keyframes matrix-blink {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.25; }
	}

	@media (prefers-reduced-motion: reduce) {
		.sf-sweep,
		.sf-ring-pulse,
		.sf-blink {
			animation: none !important;
		}
	}

	.starfinder-readout {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		border-top: 1px solid rgba(255, 255, 255, 0.14);
		background: #0D1421;
		font-size: 10px;
	}
	.starfinder-readout > div {
		padding: 5px 6px;
		border-right: 1px solid rgba(255, 255, 255, 0.12);
		min-width: 0;
	}
	.starfinder-readout > div:last-child {
		border-right: none;
	}
	.sm-k {
		color: #7F95B6;
		font-size: 9px;
		display: block;
	}
	.sm-v {
		color: #D4FF00;
		font-weight: 700;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		display: block;
	}

	.starfinder-sub {
		display: flex;
		justify-content: space-between;
		gap: 6px;
		padding: 4px 6px;
		background: #0A101B;
		border-top: 1px solid rgba(255, 255, 255, 0.1);
		font-size: 9px;
		color: #8CA5C9;
	}

	.wpt-bar {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		border-top: 1px solid rgba(255, 255, 255, 0.14);
	}
	.wpt-btn {
		min-height: 34px;
		font-size: 10px;
		color: #B4C4DC;
		border-right: 1px solid rgba(255, 255, 255, 0.12);
		background: #070B12;
		padding: 2px;
	}
	.wpt-btn:last-child {
		border-right: none;
	}
	.wpt-btn.active {
		background: var(--accent-2);
		color: var(--on-accent-2);
		font-weight: 700;
	}
</style>
