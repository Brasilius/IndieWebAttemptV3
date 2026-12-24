<script lang="ts">
	import PixelIcon from './PixelIcon.svelte';
	import type { SpaceWeatherData } from '$lib/world-types';

	let {
		spaceWeather = null,
		loading = false
	}: {
		spaceWeather?: SpaceWeatherData | null;
		loading?: boolean;
	} = $props();

	// Pure math lunar synodic phase (reference new moon: 2000-01-06T18:14:00Z, period 29.53058867 days)
	function computeLunarPhase(date = new Date()) {
		const synodicDays = 29.53058867;
		const refMs = Date.UTC(2000, 0, 6, 18, 14, 0);
		const days = (date.getTime() - refMs) / 86400000;
		const cycle = ((days % synodicDays) + synodicDays) % synodicDays;
		const frac = cycle / synodicDays; // 0 = New, 0.5 = Full
		const illumination = Math.round(((1 - Math.cos(frac * 2 * Math.PI)) / 2) * 100);

		let name = 'New Moon';
		if (frac < 0.03 || frac >= 0.97) name = 'New Moon';
		else if (frac < 0.22) name = 'Waxing Crescent';
		else if (frac < 0.28) name = 'First Quarter';
		else if (frac < 0.47) name = 'Waxing Gibbous';
		else if (frac < 0.53) name = 'Full Moon';
		else if (frac < 0.72) name = 'Waning Gibbous';
		else if (frac < 0.78) name = 'Last Quarter';
		else name = 'Waning Crescent';

		return { frac, illumination, name, waxing: frac < 0.5 };
	}

	const moon = computeLunarPhase();

	// Generate an 11x11 crisp pixel moon grid shaded by exact phase fraction
	const moonPixels = (() => {
		const grid: Array<{ x: number; y: number; lit: boolean; crater: boolean }> = [];
		const r = 5;
		const phaseAngle = moon.frac * 2 * Math.PI;
		const sunX = Math.sin(phaseAngle);
		const sunZ = -Math.cos(phaseAngle);

		for (let py = -r; py <= r; py++) {
			for (let px = -r; px <= r; px++) {
				const d2 = px * px + py * py;
				if (d2 > r * r + 1.5) continue;
				const nx = px / r;
				const ny = py / r;
				const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
				const dot = nx * sunX + nz * sunZ;
				const crater =
					(px === -2 && py === -1) ||
					(px === 1 && py === -2) ||
					(px === 2 && py === 1) ||
					(px === -1 && py === 2);
				grid.push({ x: px + r, y: py + r, lit: dot > 0, crater });
			}
		}
		return grid;
	})();

	let kpBars = $derived(Math.min(9, Math.max(1, Math.round(spaceWeather?.kpIndex ?? 2))));
	let auroraCols = $derived(
		Array.from({ length: 13 }, (_, i) => ({
			x: 4 + i * 9,
			h: 14 + ((i * 11 + kpBars * 5) % 24),
			opacity: 0.22 + (i % 3) * 0.16
		}))
	);
	let auroraColor = $derived(
		spaceWeather?.level === 'storm'
			? '#FF4D79'
			: spaceWeather?.level === 'active'
				? '#D4FF00'
				: '#00E5D1'
	);
</script>

<section class="card">
	<div class="card-head">
		<span class="card-head-title">
			<PixelIcon name="moon" size={13} />
			<span>SOLAR KP &amp; LUNAR</span>
		</span>
		<span>NOAA</span>
	</div>

	<div class="card-body sw-grid">
		<!-- Left Graphic Tile: Aurora Curtain & Kp Storm Meter -->
		<div class="sw-tile">
			<svg viewBox="0 0 130 56" shape-rendering="crispEdges" class="sw-svg" role="img" aria-label="Geomagnetic aurora graphic">
				<rect width="130" height="56" fill="#090E17" />
				<!-- Pixel aurora curtain columns -->
				{#each auroraCols as col}
					<rect
						x={col.x}
						y={42 - col.h}
						width="5"
						height={col.h}
						fill={auroraColor}
						opacity={col.opacity}
					/>
				{/each}
				<!-- Horizon silhouette -->
				<rect x="0" y="44" width="130" height="12" fill="#111A28" />
				<text x="6" y="14" fill="#F2F0E8" font-size="9" font-weight="700" font-family="Departure Mono, monospace">
					KP {spaceWeather ? spaceWeather.kpIndex.toFixed(1) : loading ? '...' : '--'}
				</text>
				<text x="6" y="53" fill={auroraColor} font-size="8" font-family="Departure Mono, monospace">
					{spaceWeather ? spaceWeather.scale : 'SOLAR WIND'}
				</text>
			</svg>

			<div class="kp-meter" aria-hidden="true">
				{#each Array(9) as _, i}
					<span
						class={[
							'kp-seg',
							i < kpBars && (i >= 5 ? 'storm' : i >= 3 ? 'active' : 'quiet')
						]}
					></span>
				{/each}
			</div>

			<div class="sw-meta">
				<strong>STHLM AURORA</strong>
				<span class="sw-sub">{spaceWeather?.stockholmAurora ?? 'CHECKING'}</span>
			</div>
		</div>

		<!-- Right Graphic Tile: Shaded Pixel Moon Disc -->
		<div class="sw-tile">
			<svg viewBox="0 0 130 56" shape-rendering="crispEdges" class="sw-svg" role="img" aria-label={`Moon phase: ${moon.name}`}>
				<rect width="130" height="56" fill="#090E17" />
				<!-- Tiny pixel stars -->
				<rect x="12" y="10" width="2" height="2" fill="#5CE1E6" opacity="0.6" />
				<rect x="112" y="14" width="2" height="2" fill="#D4FF00" opacity="0.6" />
				<rect x="22" y="42" width="2" height="2" fill="#F2F0E8" opacity="0.5" />
				<rect x="104" y="40" width="2" height="2" fill="#5CE1E6" opacity="0.5" />

				<!-- 11x11 Shaded Pixel Moon centered at (65, 28) -->
				<g transform="translate(43, 6)">
					{#each moonPixels as px}
						<rect
							x={px.x * 4}
							y={px.y * 4}
							width="4"
							height="4"
							fill={px.lit ? (px.crater ? '#D8CFA8' : '#FBF5D6') : (px.crater ? '#1A2334' : '#253147')}
						/>
					{/each}
				</g>
			</svg>

			<div class="sw-meta" style="margin-top:6px;">
				<strong>{moon.name}</strong>
				<span class="sw-sub">{moon.illumination}% LIT</span>
			</div>
		</div>
	</div>
</section>

<style>
	.sw-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
	}
	.sw-tile {
		background: var(--panel-2);
		border: 1px solid var(--hairline);
		border-radius: var(--radius-chip);
		padding: 6px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		min-width: 0;
	}
	.sw-svg {
		width: 100%;
		height: auto;
		display: block;
		border-radius: 2px;
	}
	.kp-meter {
		display: grid;
		grid-template-columns: repeat(9, 1fr);
		gap: 2px;
		margin: 6px 0;
	}
	.kp-seg {
		height: 6px;
		background: var(--hairline);
		border-radius: 1px;
	}
	.kp-seg.quiet {
		background: var(--accent-2);
	}
	.kp-seg.active {
		background: var(--accent-3);
	}
	.kp-seg.storm {
		background: var(--accent-1);
	}
	.sw-meta {
		display: grid;
		gap: 1px;
		font-size: 10px;
	}
	.sw-meta strong {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.sw-sub {
		font-size: 9px;
		color: var(--accent-2);
		font-weight: 700;
	}
</style>
