<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { siteMode, type SiteMode } from '$lib/mode.svelte';
	import PixelIcon from './PixelIcon.svelte';
	import ThemePicker from './ThemePicker.svelte';

	// 7-row chunky pixel font matching PixelLogo.svelte proportions
	const GLYPHS: Record<string, string[]> = {
		L: ['11000', '11000', '11000', '11000', '11000', '11111', '11111'],
		E: ['11111', '11111', '11000', '11110', '11000', '11111', '11111'],
		O: ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
		"'": ['11', '11', '01', '00', '00', '00', '00'],
		S: ['01111', '11000', '11000', '01110', '00011', '00011', '11110'],
		I: ['1111', '1111', '0110', '0110', '0110', '1111', '1111'],
		T: ['111111', '111111', '001100', '001100', '001100', '001100', '001100'],
		'.': ['0', '0', '0', '0', '0', '0', '1'],
		' ': ['00', '00', '00', '00', '00', '00', '00']
	};

	const PHRASE = "LEO'S SITE.";
	const PAD_X = 4;
	const PAD_Y = 5;
	const GLYPH_H = 7;

	interface TargetPixel {
		tx: number;
		ty: number;
		startY: number;
		startDelay: number;
		duration: number;
		group: 'leo' | 'site' | 'dot';
		phase: number;
	}

	interface Spark {
		x: number;
		y: number;
		vx: number;
		vy: number;
		life: number;
		maxLife: number;
		colorKey: 'accent2' | 'accent3' | 'accent4';
	}

	interface RainDrop {
		col: number;
		y: number;
		speed: number;
		len: number;
	}

	interface ThemePalette {
		bg: string;
		panel: string;
		panel2: string;
		ink: string;
		inkFaint: string;
		hairline: string;
		accent1: string;
		accent2: string;
		accent3: string;
		accent4: string;
	}

	function buildWordmark(): { pixels: TargetPixel[]; gridW: number; gridH: number } {
		const pixels: TargetPixel[] = [];
		let cursorX = PAD_X;
		let inSiteWord = false;

		for (let i = 0; i < PHRASE.length; i++) {
			const ch = PHRASE[i];
			if (ch === ' ') {
				inSiteWord = true;
				cursorX += 3;
				continue;
			}
			const rows = GLYPHS[ch];
			if (!rows) continue;
			const w = rows[0].length;
			const group: TargetPixel['group'] = ch === '.' ? 'dot' : inSiteWord ? 'site' : 'leo';

			for (let row = 0; row < rows.length; row++) {
				for (let col = 0; col < w; col++) {
					if (rows[row][col] !== '1') continue;
					const tx = cursorX + col;
					const ty = PAD_Y + row;
					// Deterministic pseudo-random seed per pixel
					const seed = ((tx * 73 + ty * 137 + i * 31) % 97) / 97;
					const fromTop = (tx + ty) % 3 !== 0;
					const startY = fromTop ? -2 - Math.floor(seed * 7) : PAD_Y * 2 + GLYPH_H + 2 + Math.floor(seed * 6);
					const startDelay = 160 + tx * 15 + seed * 140;
					const duration = 340 + seed * 180;
					pixels.push({
						tx,
						ty,
						startY,
						startDelay,
						duration,
						group,
						phase: seed * Math.PI * 2
					});
				}
			}
			cursorX += w + 1;
		}

		const gridW = cursorX - 1 + PAD_X;
		const gridH = PAD_Y * 2 + GLYPH_H;
		return { pixels, gridW, gridH };
	}

	const WORDMARK = buildWordmark();
	const ANIM_REVEAL_MS = 1950;
	const BEAM_DURATION_MS = 1350;
	const SHEEN_START_MS = 1380;
	const SHEEN_DURATION_MS = 520;

	let canvasEl = $state<HTMLCanvasElement | undefined>();
	let normalBtnEl = $state<HTMLButtonElement | undefined>();
	let phase = $state<'boot' | 'lock' | 'ready'>('boot');
	let choiceVisible = $state(false);
	let exiting = $state(false);
	let reducedMotion = $state(false);

	let skipAnimationFn: (() => void) | null = null;

	function readThemePalette(): ThemePalette {
		const s = getComputedStyle(document.documentElement);
		const get = (name: string, fallback: string) => s.getPropertyValue(name).trim() || fallback;
		return {
			bg: get('--bg', '#0E1014'),
			panel: get('--panel', '#171A21'),
			panel2: get('--panel-2', '#1F242D'),
			ink: get('--ink', '#F2F0E8'),
			inkFaint: get('--ink-faint', '#6D7078'),
			hairline: get('--hairline', 'rgba(242,240,232,0.12)'),
			accent1: get('--accent-1', '#FF5B36'),
			accent2: get('--accent-2', '#00E5D1'),
			accent3: get('--accent-3', '#D4FF00'),
			accent4: get('--accent-4', '#FFC928')
		};
	}

	function revealChoice() {
		if (choiceVisible) return;
		phase = 'ready';
		choiceVisible = true;
		tick().then(() => {
			normalBtnEl?.focus();
		});
	}

	function skipAnimation() {
		skipAnimationFn?.();
		revealChoice();
	}

	function selectMode(mode: SiteMode) {
		if (exiting) return;
		exiting = true;

		const currentPath = $page.url.pathname;
		const shouldRedirectToHome =
			mode === 'recruiter' &&
			currentPath !== '/' &&
			!currentPath.startsWith('/projects') &&
			currentPath !== '/resume';

		window.setTimeout(() => {
			siteMode.choose(mode);
			// Strip preview query params if present
			if (window.location.search.includes('intro=1')) {
				const cleanUrl = new URL(window.location.href);
				cleanUrl.searchParams.delete('intro');
				window.history.replaceState({}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
			}
			if (shouldRedirectToHome) {
				goto('/');
			}
		}, 150);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
		// Do not intercept keys while ThemePicker modal is open
		if (document.querySelector('.theme-modal')) return;

		if (!choiceVisible) {
			if (event.key === ' ' || event.key === 'Enter' || event.key === 'Escape') {
				event.preventDefault();
				skipAnimation();
			}
			return;
		}

		if (event.key === '1' || event.key === 'n' || event.key === 'N') {
			event.preventDefault();
			selectMode('normal');
		} else if (event.key === '2' || event.key === 'r' || event.key === 'R') {
			event.preventDefault();
			selectMode('recruiter');
		}
	}

	onMount(() => {
		reducedMotion = Boolean(
			window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
		);

		let palette = readThemePalette();
		const themeObserver = new MutationObserver(() => {
			palette = readThemePalette();
		});
		themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme', 'data-font']
		});

		const canvas = canvasEl;
		if (!canvas) {
			revealChoice();
			return () => themeObserver.disconnect();
		}
		const ctx = canvas.getContext('2d');
		if (!ctx) {
			revealChoice();
			return () => themeObserver.disconnect();
		}

		const { pixels, gridW, gridH } = WORDMARK;
		const lockedSet = new Set<number>();
		const sparks: Spark[] = [];

		// Ambient Omarchy-style stepped pixel rain columns
		const rain: RainDrop[] = Array.from({ length: 16 }, (_, i) => ({
			col: (i * 4 + (i % 3)) % gridW,
			y: -((i * 5) % gridH),
			speed: 0.011 + (i % 4) * 0.004,
			len: 3 + (i % 3)
		}));

		let rafId = 0;
		let startTime = performance.now();
		let lastTime = startTime;
		let skipped = reducedMotion;

		if (reducedMotion) {
			revealChoice();
		}

		skipAnimationFn = () => {
			skipped = true;
			for (let i = 0; i < pixels.length; i++) lockedSet.add(i);
			sparks.length = 0;
		};

		function syncCanvasSize() {
			if (!canvas) return { cell: 10, offsetX: 0, offsetY: 0, cssW: 620, cssH: 170 };
			const rect = canvas.getBoundingClientRect();
			const cssW = Math.max(280, Math.floor(rect.width));
			const cell = Math.max(4, Math.floor(cssW / gridW));
			const cssH = cell * gridH;
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const targetW = Math.floor(cssW * dpr);
			const targetH = Math.floor(cssH * dpr);

			if (canvas.width !== targetW || canvas.height !== targetH) {
				canvas.width = targetW;
				canvas.height = targetH;
				canvas.style.height = `${cssH}px`;
			}

			const offsetX = Math.floor((cssW - cell * gridW) / 2);
			return { cell, offsetX, offsetY: 0, cssW, cssH, dpr };
		}

		function drawFrame(now: number) {
			if (!ctx || !canvas) return;
			const dt = Math.min(now - lastTime, 48);
			lastTime = now;

			const elapsed = skipped ? ANIM_REVEAL_MS + (now - startTime) : now - startTime;
			const { cell, offsetX, offsetY, cssW, cssH, dpr = 1 } = syncCanvasSize();

			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

			// Solid panel backdrop
			ctx.fillStyle = palette.panel;
			ctx.fillRect(0, 0, cssW, cssH);

			const gap = cell >= 9 ? 1 : 0;
			const blockSize = Math.max(1, cell - gap);

			// Ambient Omarchy-style stepped pixel rain (muted once locked)
			if (!reducedMotion) {
				const rainAlpha = elapsed < ANIM_REVEAL_MS ? 0.34 : 0.12;
				for (const drop of rain) {
					drop.y += drop.speed * dt;
					if (drop.y - drop.len > gridH) {
						drop.y = -2;
						drop.col = (drop.col + 7) % gridW;
					}
					const headRow = Math.floor(drop.y);
					for (let k = 0; k < drop.len; k++) {
						const ry = headRow - k;
						if (ry < 0 || ry >= gridH) continue;
						ctx.globalAlpha = rainAlpha * (1 - k / drop.len);
						ctx.fillStyle = k === 0 ? palette.accent2 : palette.inkFaint;
						ctx.fillRect(offsetX + drop.col * cell, offsetY + ry * cell, blockSize, blockSize);
					}
				}
				ctx.globalAlpha = 1;
			}

			// Phase 1: Vertical laser-etch scan beam sweeping left-to-right
			if (!skipped && elapsed < BEAM_DURATION_MS + 160) {
				const progress = Math.min(1, elapsed / BEAM_DURATION_MS);
				const beamCol = Math.floor(progress * (gridW + 2)) - 1;
				if (beamCol >= 0 && beamCol < gridW) {
					ctx.globalAlpha = 0.22;
					ctx.fillStyle = palette.accent2;
					if (beamCol > 0) {
						ctx.fillRect(offsetX + (beamCol - 1) * cell, offsetY, blockSize, gridH * cell);
					}
					ctx.globalAlpha = 0.42;
					ctx.fillStyle = palette.accent3;
					ctx.fillRect(offsetX + beamCol * cell, offsetY, blockSize, gridH * cell);
					ctx.globalAlpha = 1;
				}
			}

			// Update phase labels
			if (!skipped) {
				if (elapsed >= ANIM_REVEAL_MS && !choiceVisible) {
					revealChoice();
				} else if (elapsed >= SHEEN_START_MS && phase === 'boot') {
					phase = 'lock';
				}
			}

			// Diagonal sheen position (Phase 2)
			const sheenActive =
				!skipped && elapsed >= SHEEN_START_MS && elapsed <= SHEEN_START_MS + SHEEN_DURATION_MS;
			const sheenPos = sheenActive
				? ((elapsed - SHEEN_START_MS) / SHEEN_DURATION_MS) * (gridW + gridH + 10) - 5
				: -999;

			// Render pixels of "LEO'S SITE."
			const shadowOffset = Math.max(1, Math.floor(cell * 0.2));

			for (let i = 0; i < pixels.length; i++) {
				const p = pixels[i];

				let drawX = p.tx;
				let drawY = p.ty;
				let color =
					p.group === 'dot'
						? palette.accent2
						: p.group === 'leo'
							? palette.accent1
							: palette.ink;
				let isLocked = true;
				let flash = false;

				if (!skipped) {
					if (elapsed < p.startDelay) {
						continue;
					}
					const localT = (elapsed - p.startDelay) / p.duration;
					if (localT < 1) {
						isLocked = false;
						// Ease-out cubic snapped to integer grid cells
						const eased = 1 - Math.pow(1 - localT, 3);
						drawY = Math.round(p.startY + (p.ty - p.startY) * eased);
						if (localT < 0.35) color = palette.accent3;
						else if (localT < 0.72) color = palette.accent2;
						else color = palette.accent4;
					} else if (!lockedSet.has(i)) {
						lockedSet.add(i);
						flash = true;
						if (sparks.length < 70 && i % 2 === 0) {
							sparks.push({
								x: p.tx,
								y: p.ty,
								vx: (i % 2 === 0 ? 1 : -1) * (0.012 + (i % 3) * 0.005),
								vy: -0.014 - (i % 4) * 0.004,
								life: 0,
								maxLife: 220 + (i % 3) * 70,
								colorKey: i % 3 === 0 ? 'accent3' : i % 3 === 1 ? 'accent2' : 'accent4'
							});
						}
					}
				}

				if (isLocked && sheenActive) {
					const dist = p.tx + p.ty * 0.6 - sheenPos;
					if (Math.abs(dist) < 2.2) {
						color = palette.accent3;
					} else if (Math.abs(dist) < 4.5) {
						color = palette.accent2;
					}
				} else if (isLocked && !reducedMotion && elapsed >= ANIM_REVEAL_MS) {
					// Subtle ambient phosphor twinkle matching PixelLogo.svelte
					const cycle = ((now * 0.00085 + p.phase) % 6 + 6) % 6;
					if (p.group === 'dot') {
						color = cycle > 5.4 ? palette.accent3 : palette.accent2;
					} else if (cycle > 5.75) {
						color = palette.accent2;
					} else if (cycle > 5.5) {
						color = palette.accent4;
					}
				}

				if (flash) {
					color = palette.accent3;
				}

				const px = offsetX + drawX * cell;
				const py = offsetY + drawY * cell;

				// Crisp flat stepped offset block behind locked pixels (no blur/drop-shadow)
				if (isLocked) {
					ctx.fillStyle = palette.panel2;
					ctx.fillRect(px + shadowOffset, py + shadowOffset, blockSize, blockSize);
				}

				ctx.fillStyle = color;
				ctx.fillRect(px, py, blockSize, blockSize);
			}

			// Render stepped lock-in sparks
			for (let i = sparks.length - 1; i >= 0; i--) {
				const sp = sparks[i];
				sp.life += dt;
				if (sp.life >= sp.maxLife) {
					sparks.splice(i, 1);
					continue;
				}
				sp.x += sp.vx * dt;
				sp.y += sp.vy * dt;
				sp.vy += 0.00005 * dt;
				const gx = Math.round(sp.x);
				const gy = Math.round(sp.y);
				if (gx < 0 || gx >= gridW || gy < 0 || gy >= gridH) continue;
				const alpha = 1 - sp.life / sp.maxLife;
				ctx.globalAlpha = Math.ceil(alpha * 3) / 3;
				ctx.fillStyle =
					sp.colorKey === 'accent3'
						? palette.accent3
						: sp.colorKey === 'accent2'
							? palette.accent2
							: palette.accent4;
				const sparkSize = Math.max(2, Math.floor(blockSize * 0.55));
				ctx.fillRect(offsetX + gx * cell, offsetY + gy * cell, sparkSize, sparkSize);
			}
			ctx.globalAlpha = 1;

			if (!reducedMotion) {
				rafId = requestAnimationFrame(drawFrame);
			}
		}

		rafId = requestAnimationFrame(drawFrame);

		const handleResize = () => {
			if (reducedMotion) drawFrame(performance.now());
		};
		window.addEventListener('resize', handleResize);

		return () => {
			cancelAnimationFrame(rafId);
			window.removeEventListener('resize', handleResize);
			themeObserver.disconnect();
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<div
	class={['intro-backdrop', exiting && 'exiting']}
	role="dialog"
	aria-modal="true"
	aria-labelledby="intro-heading"
>
	<div class="intro-shell">
		<div class="intro-topbar">
			<div class="boot-tag">
				<span>nielslarsen.dev</span>
			</div>
			<div class="topbar-actions">
				{#if !choiceVisible}
					<button type="button" class="action-btn skip-btn" onclick={skipAnimation}>
						<span>SKIP</span>
						<span class="kbd">SPACE</span>
					</button>
				{/if}
				<ThemePicker />
			</div>
		</div>

		<!-- Pixel Art Animation Stage -->
		<section class="card framed-primary stage-card">
			<div class="card-head">
				<span class="card-head-title">
					<PixelIcon name="term" size={13} />
					<span>LEO'S SITE</span>
				</span>
				<span class={`sticker ${phase === 'ready' ? 's3' : phase === 'lock' ? 's2' : 's1'}`}>
					{phase === 'ready' ? 'READY' : phase === 'lock' ? 'LOCKING' : 'INIT'}
				</span>
			</div>
			<button
				type="button"
				class="stage-canvas-btn"
				onclick={() => {
					if (!choiceVisible) skipAnimation();
				}}
				aria-label={choiceVisible ? "Leo's Site pixel art banner" : 'Skip intro animation'}
				tabindex={choiceVisible ? -1 : 0}
			>
				<h1 id="intro-heading" class="sr-only">Leo's Site</h1>
				<canvas bind:this={canvasEl} class="pixel-canvas"></canvas>
			</button>
		</section>

		<!-- Post-Animation Mode Chooser -->
		{#if choiceVisible}
			<section class="choice-section" aria-label="Choose site mode">
				<div class="mode-grid">
					<button
						bind:this={normalBtnEl}
						type="button"
						class="card framed-primary mode-card normal-card"
						onclick={() => selectMode('normal')}
					>
						<div class="card-head accent-1">
							<span class="card-head-title">
								<PixelIcon name="star" size={13} />
								<span>NORMAL MODE</span>
							</span>
							<span class="kbd-badge">[1]</span>
						</div>
						<div class="card-body mode-body">
							<div class="tag-rack">
								<span class="sticker">PROJECTS</span>
								<span class="sticker">BLOG</span>
								<span class="sticker">WIDGETS</span>
								<span class="sticker">GAMES</span>
								<span class="sticker">/NOW</span>
							</div>
							<div class="mode-cta">
								<span>ENTER</span>
								<PixelIcon name="arrow" size={12} />
							</div>
						</div>
					</button>

					<button
						type="button"
						class="card framed-secondary mode-card recruiter-card"
						onclick={() => selectMode('recruiter')}
					>
						<div class="card-head accent-2">
							<span class="card-head-title">
								<PixelIcon name="doc" size={13} />
								<span>RECRUITER MODE</span>
							</span>
							<span class="kbd-badge">[2]</span>
						</div>
						<div class="card-body mode-body">
							<div class="tag-rack">
								<span class="sticker s2">PROJECTS</span>
								<span class="sticker s2">RESUME.PDF</span>
								<span class="sticker">LINKS</span>
							</div>
							<div class="mode-cta recruiter-cta">
								<span>ENTER</span>
								<PixelIcon name="arrow" size={12} />
							</div>
						</div>
					</button>
				</div>
			</section>
		{/if}
	</div>
</div>

<style>
	.intro-backdrop {
		position: fixed;
		inset: 0;
		z-index: 900;
		overflow-y: auto;
		background: transparent;
		display: grid;
		place-items: center;
		padding: max(16px, env(safe-area-inset-top)) 14px max(20px, env(safe-area-inset-bottom));
		transition: opacity 150ms var(--ease);
	}

	.intro-backdrop.exiting {
		opacity: 0;
	}

	.intro-shell {
		width: 100%;
		max-width: 820px;
		display: grid;
		gap: 12px;
	}

	.intro-topbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		flex-wrap: wrap;
	}

	.boot-tag {
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.04em;
		color: var(--ink-muted);
	}

	.topbar-actions {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.skip-btn {
		min-height: 38px;
	}

	.kbd {
		padding: 1px 4px;
		font-size: 9px;
		background: var(--panel);
		border: 1px solid var(--hairline);
		border-radius: 2px;
		color: var(--ink-muted);
	}

	.stage-card {
		background: var(--panel);
	}

	.stage-canvas-btn {
		display: block;
		width: 100%;
		padding: 10px 12px;
		background: var(--panel);
		cursor: default;
	}

	.pixel-canvas {
		display: block;
		width: 100%;
		image-rendering: pixelated;
		image-rendering: crisp-edges;
	}

	.choice-section {
		display: grid;
		gap: 10px;
		animation: reveal-in 240ms var(--ease) both;
	}

	@keyframes reveal-in {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.mode-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	.mode-card {
		display: flex;
		flex-direction: column;
		text-align: left;
		width: 100%;
		transition: background var(--t), border-color var(--t), transform var(--t);
	}

	.mode-card:hover {
		background: var(--panel-hover);
		transform: translateY(-2px);
	}

	.mode-card:focus-visible {
		outline: 3px solid var(--accent-3);
		outline-offset: 2px;
	}

	.kbd-badge {
		font-size: 10px;
		opacity: 0.9;
	}

	.mode-body {
		display: flex;
		flex-direction: column;
		gap: 12px;
		flex: 1;
		padding: 12px;
	}

	.mode-cta {
		margin-top: auto;
		padding-top: 8px;
		border-top: 1px solid var(--hairline);
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 11px;
		font-weight: 700;
		color: var(--accent-1);
		letter-spacing: 0.03em;
	}

	.recruiter-cta {
		color: var(--accent-2);
	}

	@media (max-width: 680px) {
		.mode-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.choice-section {
			animation: none;
		}
		.mode-card:hover {
			transform: none;
		}
	}
</style>
