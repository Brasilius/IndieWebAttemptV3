<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { page } from '$app/stores';
	import { onMount, tick } from 'svelte';
	import PixelIcon from './PixelIcon.svelte';

	interface ThemeOption {
		id: string;
		name: string;
		subtitle: string;
		swatches: [string, string, string, string];
	}

	const themes: ThemeOption[] = [
		{
			id: 'day',
			name: '1. Day',
			subtitle: 'Paper ground + vermilion + teal + acid lime',
			swatches: ['#EAE6DC', '#E6451E', '#007A87', '#C9F000']
		},
		{
			id: 'night',
			name: '2. Night',
			subtitle: 'Ink charcoal + vivid coral + cyan + lime',
			swatches: ['#0E1014', '#FF5B36', '#00E5D1', '#D4FF00']
		},
		{
			id: 'cb-rg-dark',
			name: '3. Colorblind Safe: Red-Green (Dark)',
			subtitle: 'Deuteranopia / Protanopia | amber & sky blue',
			swatches: ['#0A101B', '#F0A830', '#56B4E9', '#FFE169']
		},
		{
			id: 'cb-rg-light',
			name: '4. Colorblind Safe: Red-Green (Light)',
			subtitle: 'Deuteranopia / Protanopia | cobalt & vermilion',
			swatches: ['#E8E1D3', '#005AB5', '#D55E00', '#F0B429']
		},
		{
			id: 'cb-by-dark',
			name: '5. Colorblind Safe: Blue-Yellow (Dark)',
			subtitle: 'Tritanopia | crimson-magenta & vivid teal',
			swatches: ['#0D1014', '#FF4D79', '#2EC4B6', '#7CF2E6']
		}
	];

	const allowedIds = new Set(themes.map((t) => t.id));

	let open = $state(false);
	let activeTheme = $state('day');
	let fontMode = $state<'pixel' | 'clean'>('pixel');
	let themeButtons = $state<(HTMLButtonElement | null)[]>([]);

	onMount(() => {
		const savedTheme = localStorage.getItem('theme');
		if (savedTheme && allowedIds.has(savedTheme)) {
			activeTheme = savedTheme;
		} else {
			const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
			activeTheme = dark ? 'night' : 'day';
		}
		document.documentElement.dataset.theme = activeTheme;

		const savedFont = localStorage.getItem('font-mode');
		if (savedFont === 'clean' || savedFont === 'pixel') {
			fontMode = savedFont;
		}
		document.documentElement.dataset.font = fontMode;
	});

	$effect(() => {
		if (!open) return;
		tick().then(() => {
			const idx = themes.findIndex((t) => t.id === activeTheme);
			themeButtons[idx >= 0 ? idx : 0]?.focus();
		});
	});

	function applyTheme(id: string) {
		activeTheme = id;
		document.documentElement.dataset.theme = id;
		try {
			localStorage.setItem('theme', id);
		} catch {}
	}

	function selectTheme(id: string, closeModal = true) {
		applyTheme(id);
		if (closeModal) open = false;
	}

	function moveThemeSelection(nextIndex: number) {
		const wrapped = ((nextIndex % themes.length) + themes.length) % themes.length;
		applyTheme(themes[wrapped].id);
		themeButtons[wrapped]?.focus();
	}

	function setFontMode(mode: 'pixel' | 'clean') {
		fontMode = mode;
		document.documentElement.dataset.font = mode;
		try {
			localStorage.setItem('font-mode', mode);
		} catch {}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
		const target = event.target;
		if (target instanceof HTMLElement) {
			const tag = target.tagName.toLowerCase();
			if (tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable) return;
		}

		// Disable 'c' on /games so Destiny Wordle keyboard input is never intercepted
		if ((event.key === 'c' || event.key === 'C') && !$page.url.pathname.startsWith('/games')) {
			event.preventDefault();
			open = !open;
			return;
		}

		if (!open) return;

		const currentIdx = Math.max(
			0,
			themes.findIndex((t) => t.id === activeTheme)
		);

		if (event.key === 'ArrowDown') {
			event.preventDefault();
			moveThemeSelection(currentIdx + 1);
			return;
		}

		if (event.key === 'ArrowUp') {
			event.preventDefault();
			moveThemeSelection(currentIdx - 1);
			return;
		}

		if (event.key === 'Home') {
			event.preventDefault();
			moveThemeSelection(0);
			return;
		}

		if (event.key === 'End') {
			event.preventDefault();
			moveThemeSelection(themes.length - 1);
			return;
		}

		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			setFontMode('pixel');
			return;
		}

		if (event.key === 'ArrowRight') {
			event.preventDefault();
			setFontMode('clean');
			return;
		}

		if (event.key === 't' || event.key === 'T') {
			event.preventDefault();
			setFontMode(fontMode === 'clean' ? 'pixel' : 'clean');
			return;
		}

		if (['1', '2', '3', '4', '5'].includes(event.key)) {
			const chosen = themes[Number(event.key) - 1];
			if (chosen) {
				event.preventDefault();
				selectTheme(chosen.id, true);
			}
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<Dialog.Root bind:open>
	<Dialog.Trigger class="theme-trigger-btn">
		<PixelIcon name="palette" size={14} />
		<span>theme</span>
	</Dialog.Trigger>

	<Dialog.Portal>
		<Dialog.Overlay class="theme-overlay" />
		<Dialog.Content class="theme-modal">
			<div class="theme-head">
				<Dialog.Title class="theme-title">
					<PixelIcon name="palette" size={13} />
					<span>THEME</span>
				</Dialog.Title>
				<Dialog.Close class="theme-close" aria-label="Close theme picker">ESC</Dialog.Close>
			</div>

			<div class="theme-body" role="radiogroup" aria-label="Color themes">
				{#each themes as opt, idx}
					<button
						type="button"
						role="radio"
						aria-checked={activeTheme === opt.id}
						bind:this={themeButtons[idx]}
						class={['theme-opt', activeTheme === opt.id && 'active']}
						onclick={() => selectTheme(opt.id, true)}
					>
						<div>
							<span class="opt-name">{opt.name}</span>
							<span class="opt-sub">{opt.subtitle}</span>
						</div>
						<div class="swatches" aria-hidden="true">
							{#each opt.swatches as color}
								<span class="swatch" style:background={color}></span>
							{/each}
						</div>
					</button>
				{/each}

				<div class="font-mode-bar">
					<div>
						<span class="opt-name">Font Mode</span>
						<span class="opt-sub">Pixel mono or clean Libron</span>
					</div>
					<div class="font-seg" role="group" aria-label="Font mode">
						<button
							type="button"
							class={['font-seg-btn', fontMode === 'pixel' && 'active']}
							onclick={() => setFontMode('pixel')}
						>
							Pixel
						</button>
						<button
							type="button"
							class={['font-seg-btn', fontMode === 'clean' && 'active']}
							onclick={() => setFontMode('clean')}
						>
							Clean
						</button>
					</div>
				</div>
			</div>

			<div class="theme-foot">
				<span>Arrows or 1-5 select</span>
				<span>Enter / ESC closes</span>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	:global(.theme-trigger-btn) {
		min-height: 38px;
		padding: 0 11px;
		background: var(--accent-3);
		color: var(--on-accent-3);
		border: 2px solid var(--accent-3);
		border-radius: var(--radius-chip);
		font-size: 11px;
		font-weight: 700;
		text-transform: uppercase;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		white-space: nowrap;
	}
	:global(.theme-trigger-btn:hover) {
		background: var(--accent-1);
		border-color: var(--accent-1);
		color: var(--on-accent-1);
	}

	:global(.theme-overlay) {
		position: fixed;
		inset: 0;
		background: rgba(8, 10, 14, 0.62);
		z-index: 1000;
	}

	:global(.theme-modal) {
		position: fixed;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		z-index: 1001;
		width: calc(100% - 28px);
		max-width: 440px;
		background: var(--panel);
		border: 2px solid var(--frame-accent);
		border-radius: var(--radius-frame);
		overflow: hidden;
	}

	.theme-head {
		background: var(--panel-2);
		border-bottom: 1px solid var(--hairline);
		padding: 10px 12px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 12px;
		font-weight: 700;
		text-transform: uppercase;
	}

	:global(.theme-title) {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		font-weight: 700;
	}

	:global(.theme-close) {
		font-size: 11px;
		font-weight: 700;
		color: var(--ink-muted);
		padding: 2px 6px;
	}
	:global(.theme-close:hover) {
		color: var(--accent-1);
	}

	.theme-body {
		padding: 10px;
		display: grid;
		gap: 6px;
	}

	.theme-opt {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding: 8px 10px;
		min-height: 46px;
		border-radius: var(--radius-chip);
		border: 2px solid transparent;
		background: var(--panel-2);
		text-align: left;
		width: 100%;
	}
	.theme-opt:hover {
		border-color: var(--frame-secondary);
	}
	.theme-opt.active {
		border-color: var(--frame-accent);
		background: var(--accent-3);
		color: var(--on-accent-3);
	}

	.opt-name {
		font-weight: 700;
		font-size: 12px;
		display: block;
	}
	.opt-sub {
		font-size: 10px;
		opacity: 0.82;
		display: block;
	}

	.swatches {
		display: flex;
		gap: 3px;
		flex-shrink: 0;
	}
	.swatch {
		width: 14px;
		height: 14px;
		border: 1px solid rgba(0, 0, 0, 0.25);
		border-radius: 2px;
	}

	.font-mode-bar {
		margin-top: 4px;
		padding-top: 8px;
		border-top: 1px solid var(--hairline);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.font-seg {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 4px;
		background: var(--panel-2);
		padding: 3px;
		border-radius: var(--radius-chip);
		border: 1px solid var(--hairline);
	}

	.font-seg-btn {
		padding: 5px 10px;
		font-size: 11px;
		font-weight: 700;
		border-radius: var(--radius-chip);
		color: var(--ink-muted);
	}
	.font-seg-btn.active {
		background: var(--accent-2);
		color: var(--on-accent-2);
	}

	.theme-foot {
		border-top: 1px solid var(--hairline);
		padding: 7px 12px;
		font-size: 10px;
		color: var(--ink-muted);
		display: flex;
		justify-content: space-between;
	}

	@media (max-width: 520px) {
		:global(.theme-trigger-btn) {
			min-height: 34px;
			padding: 0 8px;
			font-size: 10px;
			gap: 4px;
		}
	}

	@media (max-width: 380px) {
		:global(.theme-trigger-btn) {
			min-height: 32px;
			padding: 0 6px;
			font-size: 9.5px;
			gap: 3px;
		}
	}

	@media (max-width: 340px) {
		:global(.theme-trigger-btn svg) {
			display: none;
		}
		:global(.theme-trigger-btn) {
			padding: 0 6px;
			font-size: 9px;
		}
	}
</style>
