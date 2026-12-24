<script lang="ts">
	import PixelIcon from './PixelIcon.svelte';
	import type { IssTelemetry } from '$lib/world-types';

	let {
		iss = null,
		loading = false
	}: {
		iss?: IssTelemetry | null;
		loading?: boolean;
	} = $props();

	let mapX = $derived(iss ? Math.round(((iss.longitude + 180) / 360) * 280 + 10) : 150);
	let mapY = $derived(iss ? Math.round(((90 - iss.latitude) / 180) * 112 + 10) : 66);

	// Sinusoidal orbital inclination (~51.6 deg) track passing through current ISS longitude
	let orbitPath = $derived.by(() => {
		const pts: string[] = [];
		const lon0 = iss?.longitude ?? 0;
		const lat0 = iss?.latitude ?? 20;
		const phaseShift = Math.asin(Math.max(-1, Math.min(1, lat0 / 51.6))) - (lon0 * Math.PI) / 180;
		for (let lon = -180; lon <= 180; lon += 12) {
			const lat = 51.6 * Math.sin((lon * Math.PI) / 180 + phaseShift);
			const x = ((lon + 180) / 360) * 280 + 10;
			const y = ((90 - lat) / 180) * 112 + 10;
			pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
		}
		return pts.join(' ');
	});

	function formatCoord(val: number, pos: string, neg: string): string {
		return `${Math.abs(val).toFixed(1)}${val >= 0 ? pos : neg}`;
	}
</script>

<section class="card framed-secondary">
	<div class="card-head accent-2">
		<span class="card-head-title">
			<PixelIcon name="satellite" size={13} />
			<span>ISS // 25544</span>
		</span>
		<span>{iss ? iss.visibility.toUpperCase() : 'LEO TRACK'}</span>
	</div>

	<div class="iss-wrap">
		<!-- Custom Dot-Matrix World Ground-Track & 16-bit Pixel ISS Sprite -->
		<svg viewBox="0 0 300 132" shape-rendering="crispEdges" class="iss-svg" role="img" aria-label="Live International Space Station orbital ground track">
			<defs>
				<pattern id="issDotGrid" width="8" height="8" patternUnits="userSpaceOnUse">
					<rect x="3" y="3" width="1.5" height="1.5" fill="rgba(92,225,230,0.14)" />
				</pattern>
			</defs>
			<rect width="300" height="132" fill="#070C14" />
			<rect width="300" height="132" fill="url(#issDotGrid)" />

			<!-- Equator & Prime Meridian -->
			<line x1="10" y1="66" x2="290" y2="66" stroke="rgba(92,225,230,0.22)" stroke-width="1" stroke-dasharray="3 3" />
			<line x1="150" y1="10" x2="150" y2="122" stroke="rgba(92,225,230,0.16)" stroke-width="1" />

			<!-- Stylized Pixel-Block Continents -->
			<g fill="rgba(92,225,230,0.24)">
				<!-- North America -->
				<rect x="30" y="24" width="44" height="16" />
				<rect x="40" y="40" width="32" height="12" />
				<rect x="52" y="52" width="16" height="8" />
				<!-- South America -->
				<rect x="74" y="66" width="22" height="14" />
				<rect x="78" y="80" width="18" height="16" />
				<rect x="82" y="96" width="10" height="14" />
				<!-- Europe & Scandinavia -->
				<rect x="142" y="22" width="28" height="12" />
				<rect x="138" y="34" width="30" height="12" />
				<!-- Africa -->
				<rect x="138" y="50" width="34" height="16" />
				<rect x="148" y="66" width="24" height="18" />
				<rect x="154" y="84" width="14" height="16" />
				<!-- Asia -->
				<rect x="172" y="22" width="76" height="20" />
				<rect x="180" y="42" width="58" height="16" />
				<rect x="206" y="58" width="24" height="10" />
				<!-- Australia -->
				<rect x="234" y="82" width="28" height="16" />
			</g>

			<!-- Orbital Ground Track -->
			<polyline
				points={orbitPath}
				fill="none"
				stroke="rgba(212,255,0,0.6)"
				stroke-width="1.5"
				stroke-dasharray="4 3"
			/>

			<!-- Live Pixel ISS Sprite at (mapX, mapY) -->
			<g transform={`translate(${mapX}, ${mapY})`}>
				<rect class="iss-pulse" x="-13" y="-10" width="26" height="20" fill="none" stroke="#FF5B36" stroke-width="1.5" stroke-dasharray="3 2" />
				<!-- Solar arrays (amber) -->
				<rect x="-11" y="-6" width="4" height="12" fill="#FFC928" />
				<rect x="7" y="-6" width="4" height="12" fill="#FFC928" />
				<!-- Truss & central modules (chalk/cyan) -->
				<rect x="-7" y="-1" width="14" height="2" fill="#F2F0E8" />
				<rect x="-3" y="-3" width="6" height="6" fill="#00E5D1" />
				<rect x="-1" y="-1" width="2" height="2" fill="#FFFFFF" />
			</g>

			<text x="12" y="18" fill="#7F95B6" font-size="8" font-family="Departure Mono, monospace">
				ORBITAL GROUND TRACK
			</text>
		</svg>

		<div class="iss-readout">
			<div>
				<span class="k">POS</span>
				<span class="v">
					{iss ? `${formatCoord(iss.latitude, 'N', 'S')} ${formatCoord(iss.longitude, 'E', 'W')}` : loading ? '...' : '--'}
				</span>
			</div>
			<div>
				<span class="k">ALT</span>
				<span class="v">{iss ? `${iss.altitudeKm} km` : '--'}</span>
			</div>
			<div>
				<span class="k">VEL</span>
				<span class="v">{iss ? `${iss.velocityKmh.toLocaleString()} km/h` : '--'}</span>
			</div>
		</div>
	</div>
</section>

<style>
	.iss-wrap {
		background: #070C14;
		color: #E8F1F8;
	}
	.iss-svg {
		width: 100%;
		height: auto;
		display: block;
	}
	.iss-pulse {
		transform-box: fill-box;
		transform-origin: center;
		animation: iss-blink 2s steps(3, end) infinite;
	}
	@keyframes iss-blink {
		0%, 100% { opacity: 1; }
		50% { opacity: 0.35; }
	}
	@media (prefers-reduced-motion: reduce) {
		.iss-pulse {
			animation: none !important;
		}
	}

	.iss-readout {
		display: grid;
		grid-template-columns: 1.35fr 0.75fr 1fr;
		border-top: 1px solid rgba(255, 255, 255, 0.14);
		background: #0E1522;
		font-size: 10px;
	}
	.iss-readout > div {
		padding: 5px 6px;
		border-right: 1px solid rgba(255, 255, 255, 0.12);
		min-width: 0;
	}
	.iss-readout > div:last-child {
		border-right: none;
	}
	.k {
		color: #7F95B6;
		font-size: 9px;
		display: block;
	}
	.v {
		color: #D4FF00;
		font-weight: 700;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		display: block;
	}
</style>
