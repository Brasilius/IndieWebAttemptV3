<script lang="ts">
	import { page } from '$app/stores';
	import { onMount, tick } from 'svelte';

	interface ColorSchemeOption {
		id: string;
		name: string;
		subtitle: string;
		group: 'default' | 'editorial' | 'accessibility';
		swatches: [string, string, string, string];
	}

	const schemes: ColorSchemeOption[] = [
		{
			id: 'auto',
			name: 'Auto (System)',
			subtitle: 'Follows OS Day & Night preference',
			group: 'default',
			swatches: ['#0D0B18', '#F5E9D3', '#F25C3B', '#5CE1E6']
		},
		{
			id: 'night',
			name: 'Night — Deep Space',
			subtitle: 'Default dark · cosmic indigo & starlight',
			group: 'default',
			swatches: ['#0D0B18', '#161327', '#F25C3B', '#B469FF']
		},
		{
			id: 'day',
			name: 'Day — Solar Amber',
			subtitle: 'Default light · warm sunlit vellum & amber',
			group: 'default',
			swatches: ['#F5E9D3', '#EBD8B7', '#C83E1D', '#176878']
		},
		{
			id: 'solar',
			name: 'Solar Flare',
			subtitle: 'Rich golden amber & solar orange',
			group: 'editorial',
			swatches: ['#F2DEC0', '#E6CA9E', '#C23514', '#9A5404']
		},
		{
			id: 'manual',
			name: 'Archival Flight Manual',
			subtitle: '1960s NASA vellum & blueprint teal',
			group: 'editorial',
			swatches: ['#F4F1EA', '#EAE5D9', '#D94E34', '#246A73']
		},
		{
			id: 'cb-rg-dark',
			name: 'Red-Green Safe (Dark)',
			subtitle: 'Deuteranopia / Protanopia · amber & sky blue',
			group: 'accessibility',
			swatches: ['#0B111E', '#141D30', '#F0A830', '#56B4E9']
		},
		{
			id: 'cb-rg-light',
			name: 'Red-Green Safe (Light)',
			subtitle: 'Deuteranopia / Protanopia · cobalt & vermilion',
			group: 'accessibility',
			swatches: ['#F3ECE0', '#E6DCC9', '#005AB5', '#D55E00']
		},
		{
			id: 'cb-by-dark',
			name: 'Blue-Yellow Safe (Dark)',
			subtitle: 'Tritanopia · crimson-magenta & teal',
			group: 'accessibility',
			swatches: ['#0F1216', '#1A1F26', '#FF4D79', '#2EC4B6']
		},
		{
			id: 'high-contrast',
			name: 'High Contrast',
			subtitle: 'Maximum legibility · black, white & signal gold',
			group: 'accessibility',
			swatches: ['#000000', '#121212', '#FFD43B', '#4DD0E1']
		}
	];

	const groups = [
		{ id: 'default' as const, label: '01 // DAY & NIGHT DEFAULTS' },
		{ id: 'editorial' as const, label: '02 // SOLAR & ARCHIVAL' },
		{ id: 'accessibility' as const, label: '03 // COLOR-BLIND & ACCESSIBILITY' }
	];

	const validIds = new Set(schemes.map((s) => s.id));

	let open = $state(false);
	let current = $state('auto');
	let triggerBtn: HTMLButtonElement | undefined;
	let dialogEl = $state<HTMLDivElement | undefined>();

	let onGamesRoute = $derived($page.url.pathname === '/games' || $page.url.pathname.startsWith('/games/'));
	let activeScheme = $derived(schemes.find((s) => s.id === current) ?? schemes[0]);

	function normalizeTheme(raw: string | null): string {
		if (!raw) return 'auto';
		if (raw === 'light') return 'day';
		if (raw === 'dark') return 'night';
		return validIds.has(raw) ? raw : 'auto';
	}

	function applyScheme(id: string) {
		current = id;
		if (id === 'auto') {
			document.documentElement.removeAttribute('data-theme');
		} else {
			document.documentElement.setAttribute('data-theme', id);
		}
		try {
			localStorage.setItem('theme', id);
		} catch {
			// Storage can be blocked by browser privacy settings.
		}
	}

	async function openPicker() {
		open = true;
		await tick();
		const activeBtn = dialogEl?.querySelector<HTMLButtonElement>('button[aria-checked="true"]');
		activeBtn?.focus();
	}

	function closePicker() {
		open = false;
		triggerBtn?.focus();
	}

	function selectScheme(id: string) {
		applyScheme(id);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;

		if (open && event.key === 'Escape') {
			event.preventDefault();
			closePicker();
			return;
		}

		// Invoke with 'c' — disabled on /games (D2 Wordle) and while typing in form controls
		if (event.key.toLowerCase() === 'c') {
			if (onGamesRoute) return;
			const target = event.target;
			if (target instanceof HTMLElement) {
				if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
			}
			event.preventDefault();
			if (open) closePicker();
			else openPicker();
		}
	}

	onMount(() => {
		let saved: string | null = null;
		try {
			saved = localStorage.getItem('theme');
		} catch {
			// Ignore storage errors
		}
		const normalized = normalizeTheme(saved);
		current = normalized;
		if (normalized === 'auto') {
			document.documentElement.removeAttribute('data-theme');
		} else {
			document.documentElement.setAttribute('data-theme', normalized);
		}
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<button
	bind:this={triggerBtn}
	type="button"
	class="picker-trigger"
	onclick={() => (open ? closePicker() : openPicker())}
	aria-haspopup="dialog"
	aria-expanded={open}
	aria-label={`Color scheme: ${activeScheme.name}. ${onGamesRoute ? 'Click to change.' : 'Press C to change.'}`}
	title={onGamesRoute ? `Color scheme: ${activeScheme.name}` : `Color scheme: ${activeScheme.name} (press C)`}
>
	<span class="trigger-swatches" aria-hidden="true">
		<span style={`background: ${activeScheme.swatches[0]}`}></span>
		<span style={`background: ${activeScheme.swatches[2]}`}></span>
		<span style={`background: ${activeScheme.swatches[3]}`}></span>
	</span>
	{#if !onGamesRoute}
		<kbd class="keycap" aria-hidden="true">C</kbd>
	{/if}
</button>

{#if open}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="backdrop"
		onclick={(e) => { if (e.target === e.currentTarget) closePicker(); }}
		onkeydown={(e) => { if (e.key === 'Escape') closePicker(); }}
	>
		<div
			bind:this={dialogEl}
			class="dialog"
			role="dialog"
			aria-modal="true"
			aria-labelledby="scheme-picker-title"
		>
			<div class="dialog-header">
				<div class="header-title">
					<span class="dot" aria-hidden="true"></span>
					<h2 id="scheme-picker-title">COLOR SCHEME</h2>
				</div>
				<div class="header-actions">
					<span class="esc-hint">ESC</span>
					<button type="button" class="close-btn" onclick={closePicker} aria-label="Close color scheme picker">
						×
					</button>
				</div>
			</div>

			<div class="dialog-body" role="radiogroup" aria-label="Available color schemes">
				{#each groups as group}
					<div class="scheme-group">
						<p class="group-label">{group.label}</p>
						<div class="scheme-grid">
							{#each schemes.filter((s) => s.group === group.id) as scheme}
								{@const selected = current === scheme.id}
								<button
									type="button"
									role="radio"
									aria-checked={selected}
									class="scheme-option"
									class:selected
									onclick={() => selectScheme(scheme.id)}
								>
									<span class="swatches" aria-hidden="true">
										{#each scheme.swatches as color}
											<span class="swatch" style={`background: ${color}`}></span>
										{/each}
									</span>
									<span class="option-text">
										<span class="option-name">{scheme.name}</span>
										<span class="option-sub">{scheme.subtitle}</span>
									</span>
									{#if selected}
										<span class="active-mark" aria-hidden="true">●</span>
									{/if}
								</button>
							{/each}
						</div>
					</div>
				{/each}
			</div>

			<div class="dialog-footer">
				<span>
					{#if onGamesRoute}
						Shortcut <kbd>C</kbd> paused during D2 Wordle
					{:else}
						Press <kbd>C</kbd> anywhere to toggle · saved locally
					{/if}
				</span>
			</div>
		</div>
	</div>
{/if}

<style>
	.picker-trigger {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		min-width: 44px;
		min-height: 44px;
		padding: 0 0.55rem;
		background: transparent;
		border: 1px solid var(--rule-hairline);
		color: var(--ink-muted);
		cursor: pointer;
		transition: border-color var(--t), color var(--t), background var(--t);
		flex-shrink: 0;
	}

	.picker-trigger:hover {
		border-color: var(--accent-signal);
		color: var(--ink-primary);
		background: var(--bg-surface);
	}

	.trigger-swatches {
		display: inline-flex;
		gap: 2px;
		align-items: center;
	}

	.trigger-swatches span {
		width: 7px;
		height: 12px;
		border: 1px solid var(--rule-strong);
		display: block;
	}

	.keycap {
		font-family: var(--font-mono);
		font-size: 0.62rem;
		line-height: 1;
		padding: 0.18rem 0.3rem;
		border: 1px solid var(--rule-strong);
		background: var(--bg-surface);
		color: var(--ink-muted);
	}

	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 999;
		background: rgba(8, 6, 16, 0.68);
		backdrop-filter: blur(6px);
		-webkit-backdrop-filter: blur(6px);
		display: grid;
		place-items: center;
		padding: 1rem;
	}

	.dialog {
		width: min(100%, 640px);
		max-height: min(86dvh, 720px);
		display: flex;
		flex-direction: column;
		background: var(--bg-paper);
		border: 1px solid var(--rule-strong);
		border-top: 3px solid var(--accent-signal);
		color: var(--ink-primary);
		font-family: var(--font-mono);
	}

	.dialog-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.85rem 1.1rem;
		background: var(--bg-surface);
		border-bottom: 1px solid var(--rule-hairline);
	}

	.header-title {
		display: flex;
		align-items: center;
		gap: 0.55rem;
	}

	.dot {
		width: 7px;
		height: 7px;
		background: var(--accent-data);
	}

	h2 {
		font-size: 0.82rem;
		letter-spacing: 0.1em;
		margin: 0;
		color: var(--ink-primary);
	}

	.header-actions {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}

	.esc-hint {
		font-size: 0.62rem;
		color: var(--ink-muted);
		border: 1px solid var(--rule-hairline);
		padding: 0.12rem 0.35rem;
	}

	.close-btn {
		background: none;
		border: 1px solid var(--rule-hairline);
		color: var(--ink-muted);
		width: 30px;
		height: 30px;
		display: grid;
		place-items: center;
		cursor: pointer;
		font-size: 1rem;
		line-height: 1;
	}

	.close-btn:hover {
		color: var(--ink-primary);
		border-color: var(--accent-signal);
	}

	.dialog-body {
		padding: 1rem 1.1rem;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.group-label {
		font-size: 0.64rem;
		letter-spacing: 0.1em;
		color: var(--accent-data);
		margin-bottom: 0.55rem;
	}

	.scheme-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 0.55rem;
	}

	.scheme-option {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		text-align: left;
		padding: 0.65rem 0.75rem;
		background: var(--bg-surface);
		border: 1px solid var(--rule-hairline);
		color: var(--ink-primary);
		cursor: pointer;
		transition: border-color var(--t), background var(--t);
	}

	.scheme-option:hover {
		border-color: var(--accent-signal);
		background: var(--bg-surface-2);
	}

	.scheme-option.selected {
		border-color: var(--accent-signal);
		background: var(--signal-glow);
	}

	.swatches {
		display: grid;
		grid-template-columns: repeat(2, 11px);
		grid-template-rows: repeat(2, 11px);
		gap: 2px;
		flex-shrink: 0;
	}

	.swatch {
		display: block;
		width: 11px;
		height: 11px;
		border: 1px solid var(--rule-strong);
	}

	.option-text {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		min-width: 0;
		flex: 1;
	}

	.option-name {
		font-size: 0.75rem;
		color: var(--ink-primary);
		line-height: 1.3;
	}

	.option-sub {
		font-size: 0.62rem;
		color: var(--ink-muted);
		line-height: 1.35;
	}

	.active-mark {
		color: var(--accent-signal);
		font-size: 0.7rem;
		flex-shrink: 0;
	}

	.dialog-footer {
		padding: 0.65rem 1.1rem;
		border-top: 1px solid var(--rule-hairline);
		background: var(--bg-surface);
		font-size: 0.64rem;
		color: var(--ink-muted);
	}

	.dialog-footer kbd {
		font-family: var(--font-mono);
		border: 1px solid var(--rule-strong);
		padding: 0.08rem 0.3rem;
		background: var(--bg-paper);
		color: var(--ink-primary);
	}

	@media (max-width: 600px) {
		.keycap { display: none; }
		.picker-trigger { padding: 0 0.45rem; }
		.scheme-grid { grid-template-columns: 1fr; }
	}
</style>
