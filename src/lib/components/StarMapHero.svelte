<script lang="ts">
	import PixelLogo from './PixelLogo.svelte';

	interface Waypoint {
		id: string;
		short: string;
		name: string;
		spectral: string;
		dist: string;
		ra: string;
		dec: string;
		note: string;
		x: number;
		y: number;
		labelX: number;
		labelY: number;
		align?: 'start' | 'end' | 'middle';
	}

	interface CatalogStar {
		name: string;
		meta: string;
		x: number;
		y: number;
		r: number;
		tone: 'cyan' | 'violet' | 'amber' | 'white';
		labelDx?: number;
		labelDy?: number;
		align?: 'start' | 'end' | 'middle';
	}

	const waypoints: Waypoint[] = [
		{
			id: 'WPT-00',
			short: 'SOL',
			name: 'SOL',
			spectral: 'G2V',
			dist: '0.00 LY',
			ra: '00h 00m',
			dec: '+00° 00′',
			note: 'Origin · Earth-Luna departure orbit',
			x: 495,
			y: 485,
			labelX: 495,
			labelY: 513,
			align: 'middle'
		},
		{
			id: 'WPT-01',
			short: 'α CEN',
			name: 'ALPHA CENTAURI',
			spectral: 'G2V',
			dist: '4.37 LY',
			ra: '14h 39m',
			dec: '-60° 50′',
			note: 'Gravity-assist check · closest trinary',
			x: 618,
			y: 392,
			labelX: 632,
			labelY: 406,
			align: 'start'
		},
		{
			id: 'WPT-02',
			short: 'ε ERI',
			name: 'EPSILON ERIDANI',
			spectral: 'K2V',
			dist: '10.50 LY',
			ra: '03h 32m',
			dec: '-09° 27′',
			note: 'Mid-course turnover · debris belt',
			x: 736,
			y: 308,
			labelX: 722,
			labelY: 294,
			align: 'end'
		},
		{
			id: 'WPT-03',
			short: '40 ERI',
			name: '40 ERIDANI A',
			spectral: 'K1V',
			dist: '16.34 LY',
			ra: '04h 15m',
			dec: '-07° 39′',
			note: 'Navigation fix · deep-space relay',
			x: 842,
			y: 236,
			labelX: 856,
			labelY: 250,
			align: 'start'
		},
		{
			id: 'WPT-04',
			short: 'τ CET',
			name: 'TAU CETI',
			spectral: 'G8V',
			dist: '11.91 LY',
			ra: '01h 44m',
			dec: '-15° 56′',
			note: 'Destination · Hail Mary rendezvous',
			x: 966,
			y: 146,
			labelX: 950,
			labelY: 126,
			align: 'end'
		}
	];

	const routeLegs = waypoints.slice(0, -1).map((from, index) => {
		const to = waypoints[index + 1];
		const midX = (from.x + to.x) / 2;
		const midY = (from.y + to.y) / 2;
		const angle = (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
		const legLabel = ['4.37 LY', '6.13 LY', '5.84 LY', '5.42 LY'][index];
		return { from, to, midX, midY, angle, legLabel };
	});

	const catalogStars: CatalogStar[] = [
		{ name: 'VEGA', meta: 'A0V · 25.0 LY', x: 545, y: 112, r: 2.6, tone: 'cyan', labelDx: 10, labelDy: -6 },
		{ name: 'DENEB', meta: 'A2Ia', x: 682, y: 88, r: 2.2, tone: 'violet', labelDx: 10, labelDy: 4 },
		{ name: 'ALTAIR', meta: 'A7V · 16.7 LY', x: 785, y: 128, r: 2.4, tone: 'cyan', labelDx: 10, labelDy: -6 },
		{ name: 'SIRIUS', meta: 'A1V · 8.6 LY', x: 562, y: 248, r: 3.0, tone: 'cyan', labelDx: 11, labelDy: -5 },
		{ name: 'PROCYON', meta: 'F5IV · 11.5 LY', x: 468, y: 318, r: 2.2, tone: 'amber', labelDx: 10, labelDy: 4 },
		{ name: "BARNARD'S STAR", meta: 'M4V · 6.0 LY', x: 668, y: 204, r: 2.0, tone: 'amber', labelDx: 10, labelDy: -5 },
		{ name: 'BETELGEUSE', meta: 'M1-2', x: 922, y: 356, r: 2.8, tone: 'amber', labelDx: 10, labelDy: -6 },
		{ name: 'RIGEL', meta: 'B8Ia', x: 834, y: 454, r: 2.5, tone: 'cyan', labelDx: 10, labelDy: 4 },
		{ name: 'LALANDE 21185', meta: 'M2V · 8.3 LY', x: 716, y: 486, r: 2.0, tone: 'violet', labelDx: 10, labelDy: 4 },
		{ name: 'ROSS 128', meta: 'M4V · 11.0 LY', x: 1044, y: 278, r: 2.0, tone: 'violet', labelDx: -10, labelDy: 4, align: 'end' },
		{ name: 'LUYTEN 726-8', meta: 'M5.5V · 8.7 LY', x: 1018, y: 432, r: 1.9, tone: 'white', labelDx: -10, labelDy: 4, align: 'end' },
		{ name: 'CAPELLA', meta: 'G8III', x: 422, y: 158, r: 2.2, tone: 'amber', labelDx: 10, labelDy: 4 }
	];

	const constellationLines: [string, string][] = [
		['VEGA', 'DENEB'],
		['DENEB', 'ALTAIR'],
		['VEGA', 'ALTAIR'],
		['CAPELLA', 'SIRIUS'],
		['SIRIUS', 'PROCYON'],
		['SIRIUS', "BARNARD'S STAR"],
		['BETELGEUSE', 'RIGEL'],
		['RIGEL', 'LALANDE 21185'],
		['BETELGEUSE', 'ROSS 128'],
		['ROSS 128', 'LUYTEN 726-8']
	];

	const starByName = Object.fromEntries(catalogStars.map((s) => [s.name, s]));

	const fieldStars = Array.from({ length: 135 }, (_, i) => {
		const x = (i * 173 + 47) % 1120;
		const y = (i * 97 + 29) % 580;
		const size = i % 13 === 0 ? 2.2 : i % 4 === 0 ? 1.5 : 1.0;
		const tones = ['white', 'cyan', 'violet', 'amber'] as const;
		const tone = tones[i % tones.length];
		const opacity = 0.25 + ((i * 29) % 60) / 100;
		const delay = -((i * 1.3) % 9);
		const duration = 3.5 + (i % 5);
		return { x, y, size, tone, opacity, delay, duration };
	});

	const raLines = [
		{ x: 120, label: '00h' },
		{ x: 280, label: '04h' },
		{ x: 440, label: '08h' },
		{ x: 600, label: '12h' },
		{ x: 760, label: '16h' },
		{ x: 920, label: '20h' },
		{ x: 1080, label: '24h' }
	];

	const decLines = [
		{ y: 110, label: '+30°' },
		{ y: 290, label: '00°' },
		{ y: 470, label: '-30°' }
	];

	let activeIndex = $state(4);
	let activeWaypoint = $derived(waypoints[activeIndex]);
	const routePath = waypoints.map((w, i) => `${i === 0 ? 'M' : 'L'} ${w.x} ${w.y}`).join(' ');
</script>

<section class="star-hero" aria-label="Celestial star map and introduction">
	<!-- Chromatic relativistic starlight wash inspired by reference palette -->
	<div class="chromatic-wash" aria-hidden="true"></div>

	<!-- Astronomer's Star Chart SVG -->
	<div class="chart-layer" aria-hidden="true">
		<svg class="star-chart" viewBox="0 0 1120 600" preserveAspectRatio="xMidYMid slice">
			<defs>
				<linearGradient id="route-grad" x1="0%" y1="100%" x2="100%" y2="0%">
					<stop offset="0%" stop-color="var(--accent-amber)" />
					<stop offset="55%" stop-color="var(--accent-signal)" />
					<stop offset="100%" stop-color="var(--accent-violet)" />
				</linearGradient>
				<radialGradient id="dest-halo" cx="50%" cy="50%" r="50%">
					<stop offset="0%" stop-color="var(--accent-signal)" stop-opacity="0.45" />
					<stop offset="55%" stop-color="var(--accent-violet)" stop-opacity="0.16" />
					<stop offset="100%" stop-color="var(--accent-violet)" stop-opacity="0" />
				</radialGradient>
				<radialGradient id="origin-halo" cx="50%" cy="50%" r="50%">
					<stop offset="0%" stop-color="var(--accent-amber)" stop-opacity="0.4" />
					<stop offset="100%" stop-color="var(--accent-amber)" stop-opacity="0" />
				</radialGradient>
			</defs>

			<!-- Celestial coordinate grid (RA / DEC) -->
			<g class="celestial-grid">
				{#each raLines as line}
					<line x1={line.x} y1="0" x2={line.x} y2="600" />
					<text class="grid-tick" x={line.x + 5} y="586">{line.label}</text>
				{/each}
				{#each decLines as line}
					<line x1="0" y1={line.y} x2="1120" y2={line.y} />
					<text class="grid-tick" x="1088" y={line.y - 6} text-anchor="end">{line.label}</text>
				{/each}
				<!-- Ecliptic arc & orbital range rings -->
				<circle class="range-ring" cx="495" cy="485" r="145" />
				<circle class="range-ring" cx="495" cy="485" r="295" />
				<circle class="range-ring" cx="966" cy="146" r="88" />
				<path class="ecliptic-arc" d="M 300 580 Q 670 360 1120 75" />
			</g>

			<!-- Deep background starfield -->
			<g class="field-stars">
				{#each fieldStars as star}
					<circle
						class={`field-star tone-${star.tone}`}
						cx={star.x}
						cy={star.y}
						r={star.size}
						style={`opacity: ${star.opacity}; --delay: ${star.delay}s; --duration: ${star.duration}s;`}
					/>
				{/each}
			</g>

			<!-- Constellation guide lines -->
			<g class="constellations">
				{#each constellationLines as [a, b]}
					{@const s1 = starByName[a]}
					{@const s2 = starByName[b]}
					{#if s1 && s2}
						<line x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y} />
					{/if}
				{/each}
			</g>

			<!-- Named catalog stars (small Monocraft labels) -->
			<g class="catalog-stars">
				{#each catalogStars as star}
					<g class="catalog-star">
						<circle class={`star-dot tone-${star.tone}`} cx={star.x} cy={star.y} r={star.r} />
						<path
							class={`star-cross tone-${star.tone}`}
							d={`M${star.x - 5} ${star.y}h10M${star.x} ${star.y - 5}v10`}
						/>
						<text
							class="star-name"
							x={star.x + (star.labelDx ?? 10)}
							y={star.y + (star.labelDy ?? 0)}
							text-anchor={star.align ?? 'start'}
						>
							{star.name}
						</text>
						<text
							class="star-meta"
							x={star.x + (star.labelDx ?? 10)}
							y={star.y + (star.labelDy ?? 0) + 11}
							text-anchor={star.align ?? 'start'}
						>
							{star.meta}
						</text>
					</g>
				{/each}
			</g>

			<!-- Planned Interstellar Route: SOL -> TAU CETI -->
			<g class="planned-route">
				<!-- Soft glow under-path -->
				<path class="route-glow" d={routePath} />
				<!-- Primary dashed course line -->
				<path class="route-line" d={routePath} />

				<!-- Leg distance annotations & directional chevrons -->
				{#each routeLegs as leg}
					<g transform={`translate(${leg.midX} ${leg.midY}) rotate(${leg.angle})`}>
						<path class="route-chevron" d="M -5 -4 L 3 0 L -5 4" />
					</g>
					<text class="leg-label" x={leg.midX - 6} y={leg.midY - 12} text-anchor="end">
						{leg.legLabel}
					</text>
				{/each}

				<!-- Origin & destination subtle halos -->
				<circle cx={waypoints[0].x} cy={waypoints[0].y} r="32" fill="url(#origin-halo)" />
				<circle cx={waypoints[4].x} cy={waypoints[4].y} r="44" fill="url(#dest-halo)" />

				<!-- Waypoint nodes & Monocraft labels -->
				{#each waypoints as wp, idx}
					{@const isSelected = idx === activeIndex}
					{@const isEndpoint = idx === 0 || idx === waypoints.length - 1}
					<g
						class="waypoint"
						class:selected={isSelected}
						class:endpoint={isEndpoint}
					>
						{#if isSelected}
							<circle class="reticle-outer" cx={wp.x} cy={wp.y} r="17" />
							<path
								class="reticle-ticks"
								d={`M${wp.x - 22} ${wp.y}h5M${wp.x + 17} ${wp.y}h5M${wp.x} ${wp.y - 22}v5M${wp.x} ${wp.y + 17}v5`}
							/>
						{/if}
						<circle class="wp-ring" cx={wp.x} cy={wp.y} r={isEndpoint ? 8 : 6} />
						<circle class="wp-core" cx={wp.x} cy={wp.y} r={isEndpoint ? 3.5 : 2.8} />

						<text
							class="wp-name"
							x={wp.labelX}
							y={wp.labelY}
							text-anchor={wp.align ?? 'start'}
						>
							{wp.name}
						</text>
						<text
							class="wp-sub"
							x={wp.labelX}
							y={wp.labelY + 11}
							text-anchor={wp.align ?? 'start'}
						>
							{wp.id} · {wp.spectral} · {wp.dist}
						</text>
					</g>
				{/each}
			</g>
		</svg>
	</div>

	<!-- Foreground Editorial Content -->
	<div class="hero-overlay">
		<div class="hero-topline">
			<span class="chip">
				<span class="status-dot" aria-hidden="true"></span>
				NIELS LEO LARSEN<span class="descriptor"> // CELESTIAL CHART 04</span>
			</span>
			<span class="chip edition">EPOCH J2000.0 · COURSE: SOL → TAU CETI</span>
		</div>

		<div class="intro h-card">
			<p class="greeting">“Amaze, amaze, amaze!”</p>
			<a href="/about" class="pixel-logo" aria-label="Leo — more about me">
				<PixelLogo animated />
			</a>
			<h1>Making things fly<span>.</span></h1>
			<p class="bio p-note">
				I’m <a href="/about" class="p-name u-url">Niels Leo Larsen</a>.<br />
				Aerospace engineer by trade.<br />
				Computer enthusiast by passion.
			</p>
			<div class="intro-links">
				<a href="/about">Meet the engineer <span aria-hidden="true">↗</span></a>
				<a href="https://github.com/brasilius" rel="me noopener" target="_blank">GitHub <span aria-hidden="true">↗</span></a>
			</div>
		</div>

		<div class="telemetry-bar">
			<div class="waypoint-tabs" role="tablist" aria-label="Planned route waypoints">
				{#each waypoints as wp, idx}
					<button
						type="button"
						role="tab"
						aria-selected={idx === activeIndex}
						class:active={idx === activeIndex}
						onclick={() => (activeIndex = idx)}
						onmouseenter={() => (activeIndex = idx)}
					>
						{wp.short}
					</button>
				{/each}
			</div>

			<div class="waypoint-readout" aria-live="polite">
				<span class="readout-id">{activeWaypoint.id}</span>
				<span class="readout-name">{activeWaypoint.name}</span>
				<span class="readout-coords">RA {activeWaypoint.ra} · DEC {activeWaypoint.dec}</span>
				<span class="readout-note">{activeWaypoint.note}</span>
			</div>

			<a href="#on-the-ground" class="ground-jump">On the ground ↓</a>
		</div>
	</div>
</section>

<style>
	.star-hero {
		position: relative;
		margin-top: -3rem;
		min-height: clamp(580px, 78svh, 760px);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		background: var(--bg-paper);
		border-bottom: 1px solid var(--rule-hairline);
		--inset: clamp(1rem, 5vw, 7rem);
		--panel-bg: color-mix(in srgb, var(--bg-surface) 88%, transparent);
	}

	/* Relativistic chromatic streak wash — adapts to every color scheme */
	.chromatic-wash {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background:
			radial-gradient(ellipse 60% 45% at 86% 18%, color-mix(in srgb, var(--accent-violet) 18%, transparent), transparent 70%),
			radial-gradient(ellipse 52% 42% at 62% 76%, color-mix(in srgb, var(--accent-signal) 14%, transparent), transparent 72%),
			radial-gradient(ellipse 42% 36% at 45% 88%, color-mix(in srgb, var(--accent-amber) 14%, transparent), transparent 70%),
			linear-gradient(
				132deg,
				transparent 18%,
				color-mix(in srgb, var(--accent-amber) 6%, transparent) 38%,
				color-mix(in srgb, var(--accent-signal) 7%, transparent) 52%,
				color-mix(in srgb, var(--accent-violet) 8%, transparent) 68%,
				color-mix(in srgb, var(--accent-data) 6%, transparent) 82%,
				transparent 94%
			);
	}

	.chart-layer {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.star-chart {
		width: 100%;
		height: 100%;
		display: block;
	}

	/* Celestial grid */
	.celestial-grid line {
		stroke: var(--rule-hairline);
		stroke-width: 1;
	}

	.range-ring {
		fill: none;
		stroke: var(--rule-hairline);
		stroke-width: 1;
		stroke-dasharray: 3 6;
	}

	.ecliptic-arc {
		fill: none;
		stroke: var(--violet-ring);
		stroke-width: 1;
		stroke-dasharray: 2 5;
		opacity: 0.65;
	}

	.grid-tick {
		font-family: var(--font-mono);
		font-size: 8px;
		fill: var(--ink-faint);
		letter-spacing: 0.06em;
	}

	/* Stars & constellations */
	.field-star {
		animation: star-twinkle var(--duration) ease-in-out infinite;
		animation-delay: var(--delay);
	}

	.tone-white { fill: var(--ink-primary); stroke: var(--ink-primary); }
	.tone-cyan { fill: var(--accent-data); stroke: var(--accent-data); }
	.tone-violet { fill: var(--accent-violet); stroke: var(--accent-violet); }
	.tone-amber { fill: var(--accent-amber); stroke: var(--accent-amber); }

	.constellations line {
		stroke: var(--data-ring);
		stroke-width: 0.9;
		stroke-dasharray: 2 4;
		opacity: 0.7;
	}

	.star-dot { stroke: none; }
	.star-cross { stroke-width: 0.75; opacity: 0.45; }

	.star-name {
		font-family: var(--font-mono);
		font-size: 8.5px;
		fill: var(--ink-muted);
		letter-spacing: 0.06em;
	}

	.star-meta {
		font-family: var(--font-mono);
		font-size: 7px;
		fill: var(--ink-faint);
		letter-spacing: 0.04em;
	}

	/* Planned route */
	.route-glow {
		fill: none;
		stroke: url(#route-grad);
		stroke-width: 6;
		opacity: 0.16;
		stroke-linecap: round;
	}

	.route-line {
		fill: none;
		stroke: url(#route-grad);
		stroke-width: 1.75;
		stroke-dasharray: 7 5;
		animation: course-flow 26s linear infinite;
	}

	.route-chevron {
		fill: none;
		stroke: var(--accent-signal);
		stroke-width: 1.5;
	}

	.leg-label {
		font-family: var(--font-mono);
		font-size: 7.5px;
		fill: var(--accent-amber);
		letter-spacing: 0.05em;
	}

	.wp-ring {
		fill: var(--bg-paper);
		stroke: var(--accent-signal);
		stroke-width: 1.5;
	}

	.waypoint.endpoint .wp-ring {
		stroke: var(--accent-amber);
		stroke-width: 2;
	}

	.wp-core {
		fill: var(--accent-signal);
	}

	.waypoint.selected .wp-ring {
		stroke: var(--accent-data);
	}

	.waypoint.selected .wp-core {
		fill: var(--accent-data);
	}

	.reticle-outer {
		fill: none;
		stroke: var(--accent-data);
		stroke-width: 1;
		stroke-dasharray: 4 3;
		animation: reticle-spin 18s linear infinite;
		transform-box: fill-box;
		transform-origin: center;
	}

	.reticle-ticks {
		fill: none;
		stroke: var(--accent-data);
		stroke-width: 1.25;
	}

	.wp-name {
		font-family: var(--font-mono);
		font-size: 9.5px;
		fill: var(--ink-primary);
		letter-spacing: 0.07em;
	}

	.waypoint.selected .wp-name {
		fill: var(--accent-signal);
	}

	.wp-sub {
		font-family: var(--font-mono);
		font-size: 7px;
		fill: var(--ink-muted);
		letter-spacing: 0.04em;
	}

	/* Foreground overlay layout */
	.hero-overlay {
		position: relative;
		z-index: 2;
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 1.25rem var(--inset) 1.5rem;
		gap: 2rem;
	}

	.hero-topline {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		background: var(--panel-bg);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		border: 1px solid var(--rule-hairline);
		padding: 0.35rem 0.65rem;
		font: 0.68rem/1.4 var(--font-mono);
		letter-spacing: 0.06em;
		color: var(--ink-muted);
	}

	.status-dot {
		width: 6px;
		height: 6px;
		background: var(--accent-data);
		flex-shrink: 0;
	}

	.intro {
		width: min(100%, 470px);
		padding: clamp(1.25rem, 2.5vw, 2rem);
		background: var(--panel-bg);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		border: 1px solid var(--rule-hairline);
		border-left: 3px solid var(--accent-signal);
	}

	.greeting {
		color: var(--accent-amber);
		font: 0.8rem/1.5 var(--font-mono);
		margin-bottom: 0.9rem;
	}

	.pixel-logo {
		display: block;
		width: clamp(180px, 22vw, 280px);
		max-width: 100%;
		margin-bottom: 1.1rem;
	}

	h1 {
		font-size: clamp(1.45rem, 2.5vw, 2.25rem);
		letter-spacing: -0.04em;
		color: var(--ink-primary);
		margin-bottom: 0.85rem;
	}

	h1 span { color: var(--accent-signal); }

	.bio {
		color: var(--ink-muted);
		font-size: clamp(0.84rem, 1.05vw, 0.98rem);
		line-height: 1.8;
	}

	.bio a {
		color: var(--ink-primary);
		border-bottom: 1px solid var(--signal-ring);
	}
	.bio a:hover { color: var(--accent-signal); }

	.intro-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.5rem;
		margin-top: 1.1rem;
		font: 0.78rem/1.5 var(--font-mono);
	}

	.intro-links a {
		color: var(--accent-signal);
		padding-block: 0.45rem;
		border-bottom: 1px solid var(--rule-hairline);
	}

	.intro-links a:hover {
		color: var(--ink-primary);
		border-color: var(--accent-signal);
	}

	/* Bottom telemetry & waypoint selector */
	.telemetry-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1.25rem;
		flex-wrap: wrap;
		background: var(--panel-bg);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		border: 1px solid var(--rule-hairline);
		padding: 0.55rem 0.9rem;
		font-family: var(--font-mono);
	}

	.waypoint-tabs {
		display: flex;
		align-items: center;
		gap: 0.3rem;
		flex-wrap: wrap;
	}

	.waypoint-tabs button {
		cursor: pointer;
		background: transparent;
		border: 1px solid var(--rule-hairline);
		color: var(--ink-muted);
		padding: 0.25rem 0.5rem;
		font-size: 0.66rem;
		letter-spacing: 0.05em;
		transition: color var(--t), border-color var(--t), background var(--t);
	}

	.waypoint-tabs button:hover {
		color: var(--ink-primary);
		border-color: var(--accent-violet);
	}

	.waypoint-tabs button.active {
		color: var(--ink-primary);
		background: var(--signal-glow);
		border-color: var(--accent-signal);
	}

	.waypoint-readout {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		flex-wrap: wrap;
		font-size: 0.68rem;
		color: var(--ink-muted);
		margin-right: auto;
	}

	.readout-id { color: var(--accent-data); }
	.readout-name { color: var(--ink-primary); }
	.readout-coords { color: var(--accent-violet); }
	.readout-note { color: var(--ink-muted); }

	.ground-jump {
		font-size: 0.72rem;
		color: var(--accent-signal);
		white-space: nowrap;
		padding: 0.25rem 0;
	}
	.ground-jump:hover { color: var(--ink-primary); }

	@keyframes star-twinkle {
		0%, 100% { opacity: 0.85; }
		50% { opacity: 0.25; }
	}

	@keyframes course-flow {
		from { stroke-dashoffset: 0; }
		to { stroke-dashoffset: -120; }
	}

	@keyframes reticle-spin {
		from { transform: rotate(0deg); }
		to { transform: rotate(360deg); }
	}

	@media (max-width: 900px) {
		.star-hero { min-height: auto; }
		.chart-layer {
			position: relative;
			order: 1;
			height: 300px;
			border-bottom: 1px solid var(--rule-hairline);
		}
		.star-chart {
			height: 100%;
		}
		.hero-overlay {
			order: 2;
			padding: 1rem var(--inset) 1.25rem;
			gap: 1.15rem;
		}
		.intro { width: 100%; }
		.readout-coords, .readout-note { display: none; }
	}

	@media (max-width: 600px) {
		.descriptor, .edition { display: none; }
		.chart-layer { height: 250px; }
	}

	@media (prefers-reduced-motion: reduce) {
		.field-star, .route-line, .reticle-outer { animation: none; }
	}
</style>
