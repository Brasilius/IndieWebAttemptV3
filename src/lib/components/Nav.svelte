<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { siteMode } from '$lib/mode.svelte';
	import PixelLogo from './PixelLogo.svelte';
	import PixelIcon, { type PixelIconName } from './PixelIcon.svelte';
	import ThemePicker from './ThemePicker.svelte';

	export interface SearchIndexItem {
		href: string;
		title: string;
		kind: 'BLOG' | 'PROJ';
		tags: string[];
	}

	let { searchItems = [] }: { searchItems?: SearchIndexItem[] } = $props();

	const serviceLinks: { href: string; label: string; icon: PixelIconName }[] = [
		{ href: '/', label: 'TOP', icon: 'star' },
		{ href: '/projects', label: 'PROJECTS', icon: 'rocket' },
		{ href: '/blog', label: 'BLOG', icon: 'book' },
		{ href: '/now', label: 'NOW', icon: 'clock' },
		{ href: '/games', label: 'GAMES', icon: 'gamepad' },
		{ href: '/about', label: 'ABOUT', icon: 'user' },
		{ href: '/resume', label: 'RESUME', icon: 'doc' },
		{ href: '/search', label: 'INDEX', icon: 'search' }
	];

	let query = $state('');
	let dropdownOpen = $state(false);
	let emptyHint = $state(false);
	let searchWrap: HTMLDivElement | undefined;

	function isActive(href: string) {
		const path = $page.url.pathname;
		if (href === '/') return path === '/';
		return path === href || path.startsWith(href + '/');
	}

	let displayQuery = $derived(query.trim().length > 32 ? query.trim().slice(0, 32) + '...' : query.trim());

	let matches = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return [];
		return searchItems
			.filter((item) => {
				const hay = [item.title, item.kind, ...item.tags].join(' ').toLowerCase();
				return hay.includes(q);
			})
			.slice(0, 10);
	});

	function handleInput() {
		emptyHint = false;
		dropdownOpen = query.trim().length > 0;
	}

	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		const trimmed = query.trim();
		if (!trimmed) {
			emptyHint = true;
			dropdownOpen = true;
			return;
		}
		dropdownOpen = false;
		goto(`/search?q=${encodeURIComponent(trimmed)}`);
	}

	function clearSearch() {
		query = '';
		emptyHint = false;
		dropdownOpen = false;
	}

	function handleWindowClick(event: MouseEvent) {
		if (searchWrap && event.target instanceof Node && !searchWrap.contains(event.target)) {
			dropdownOpen = false;
		}
	}

	function handleWindowKey(event: KeyboardEvent) {
		if (event.key === 'Escape' && dropdownOpen) {
			dropdownOpen = false;
		}
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKey} />

<header class="portal-header">
	<div class="portal-wrap header-stack">
		<div class="masthead">
			<a href="/" class="logo-link" aria-label="Home">
				<span class="logo-box">
					<PixelLogo animated />
				</span>
			</a>

			<div class="search-wrap" bind:this={searchWrap}>
				<form class="search-bar" role="search" onsubmit={handleSubmit}>
					<input
						type="search"
						placeholder="Search /projects, /blog, /games, /now..."
						aria-label="Search site"
						autocomplete="off"
						bind:value={query}
						oninput={handleInput}
						onfocus={() => {
							if (query.trim().length > 0) dropdownOpen = true;
						}}
					/>
					{#if query.length > 0}
						<button type="button" class="search-clear" onclick={clearSearch} aria-label="Clear search">
							CLR
						</button>
					{/if}
					<button type="submit" class="search-submit">
						<PixelIcon name="search" size={14} />
						<span>SEARCH</span>
					</button>
				</form>

				{#if dropdownOpen}
					<div class="search-results" role="region" aria-live="polite">
						{#if emptyHint && !query.trim()}
							<div class="search-empty">Enter a keyword (example: linux, nasa, bell, svelte).</div>
						{:else}
							<div class="search-res-head">
								<span>{matches.length} match{matches.length === 1 ? '' : 'es'} for "{displayQuery}"</span>
								<button type="button" onclick={() => (dropdownOpen = false)}>CLOSE</button>
							</div>
							{#if matches.length === 0}
								<div class="search-empty">
									No quick matches for "{displayQuery}". Press Enter for full-text search.
								</div>
							{:else}
								{#each matches as hit}
									<a
										href={hit.href}
										class="search-res-item"
										onclick={() => (dropdownOpen = false)}
									>
										<span class="search-res-title">{hit.title}</span>
										<span class="sticker">{hit.kind}</span>
									</a>
								{/each}
							{/if}
						{/if}
					</div>
				{/if}
			</div>

			<div class="mast-actions">
				<button
					type="button"
					class="action-btn recruiter-btn"
					onclick={() => {
						siteMode.choose('recruiter');
						const p = $page.url.pathname;
						if (p !== '/' && !p.startsWith('/projects') && p !== '/resume') {
							goto('/');
						}
					}}
					title="Switch to condensed Recruiter Mode"
				>
					<PixelIcon name="user" size={14} />
					<span>recruiter</span>
				</button>
				<a class="action-btn resume-btn" href="/resume">
					<PixelIcon name="doc" size={14} />
					<span>resume.pdf</span>
				</a>
				<ThemePicker />
			</div>
		</div>

		<nav class="service-strip" aria-label="Primary navigation">
			{#each serviceLinks as link}
				<a
					class={['svc-link', isActive(link.href) && 'active']}
					href={link.href}
					aria-current={isActive(link.href) ? 'page' : undefined}
				>
					<PixelIcon name={link.icon} size={13} />
					<span>{link.label}</span>
				</a>
			{/each}
		</nav>
	</div>
</header>

<style>
	.portal-header {
		padding-top: calc(10px + env(safe-area-inset-top));
		padding-bottom: 10px;
	}

	.header-stack {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 8px;
	}

	.masthead {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: 12px;
		background: var(--panel);
		border: 2px solid var(--frame-accent);
		border-radius: var(--radius-frame);
		padding: 8px 12px;
		position: relative;
		min-width: 0;
		max-width: 100%;
	}

	.logo-link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 4px 2px;
		flex-shrink: 0;
	}
	.logo-box {
		display: block;
		width: 78px;
	}

	.search-wrap {
		position: relative;
		min-width: 0;
	}

	.search-bar {
		display: flex;
		align-items: stretch;
		background: var(--panel-2);
		border: 1.5px solid var(--hairline);
		border-radius: var(--radius-chip);
		transition: border-color var(--t);
	}
	.search-bar:focus-within {
		border-color: var(--frame-secondary);
	}
	.search-bar input {
		flex: 1;
		min-width: 0;
		border: none;
		background: transparent;
		padding: 9px 10px;
		font-size: 12px;
		color: var(--ink);
		outline: none;
	}
	.search-bar input::-webkit-search-cancel-button {
		display: none;
	}

	.search-clear {
		padding: 0 8px;
		font-size: 11px;
		color: var(--ink-muted);
	}
	.search-clear:hover {
		color: var(--accent-1);
	}

	.search-submit {
		background: var(--accent-1);
		color: var(--on-accent-1);
		padding: 0 12px;
		min-height: 38px;
		font-weight: 700;
		font-size: 11px;
		text-transform: uppercase;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		flex-shrink: 0;
	}
	.search-submit:hover {
		opacity: 0.9;
	}

	.search-results {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 400;
		background: var(--panel);
		border: 2px solid var(--frame-secondary);
		border-radius: var(--radius-frame);
		max-height: 300px;
		overflow-y: auto;
	}
	.search-res-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 6px 10px;
		background: var(--panel-2);
		border-bottom: 1px solid var(--hairline);
		font-size: 10px;
		color: var(--ink-muted);
		text-transform: uppercase;
	}
	.search-res-item {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
		padding: 8px 10px;
		border-bottom: 1px solid var(--hairline);
		font-size: 12px;
	}
	.search-res-item:last-child {
		border-bottom: none;
	}
	.search-res-item:hover {
		background: var(--panel-hover);
	}
	.search-res-title {
		overflow-wrap: anywhere;
		min-width: 0;
	}
	.search-empty {
		padding: 12px 10px;
		font-size: 12px;
		color: var(--ink-muted);
		overflow-wrap: anywhere;
	}

	.mast-actions {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-shrink: 0;
	}
	.resume-btn,
	.recruiter-btn {
		min-height: 38px;
	}

	.service-strip {
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
		gap: 5px;
	}

	.svc-link {
		min-height: 38px;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 5px;
		padding: 6px 4px;
		background: var(--panel);
		border-radius: var(--radius-chip);
		font-size: 11px;
		font-weight: 700;
		text-transform: uppercase;
		transition: background var(--t), color var(--t);
	}
	.svc-link:hover {
		background: var(--panel-hover);
		color: var(--accent-1);
	}
	.svc-link.active {
		background: var(--accent-1);
		color: var(--on-accent-1);
	}

	@media (max-width: 680px) {
		.portal-header {
			padding-top: calc(8px + env(safe-area-inset-top));
			padding-bottom: 8px;
		}
		.masthead {
			grid-template-columns: auto minmax(0, 1fr);
			column-gap: 8px;
			row-gap: 8px;
			padding: 8px 10px;
		}
		.mast-actions {
			justify-self: end;
			justify-content: flex-end;
			flex-wrap: wrap;
			flex-shrink: 1;
			min-width: 0;
			max-width: 100%;
			gap: 5px;
		}
		.search-wrap {
			grid-column: 1 / -1;
			order: 3;
		}
		.service-strip {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	@media (max-width: 520px) {
		.header-stack {
			gap: 6px;
		}
		.logo-link {
			min-height: 36px;
			padding: 2px;
		}
		.logo-box {
			width: 58px;
		}
		.mast-actions {
			gap: 4px;
		}
		.resume-btn,
		.recruiter-btn {
			min-height: 34px;
			padding: 0 7px;
			font-size: 10px;
			gap: 4px;
		}
		.search-bar input {
			padding: 7px 9px;
			font-size: 12px;
		}
		.search-submit {
			min-height: 34px;
			padding: 0 10px;
			font-size: 10px;
			gap: 4px;
		}
		.service-strip {
			gap: 4px;
		}
		.svc-link {
			min-height: 34px;
			font-size: 10px;
			padding: 5px 3px;
			gap: 3px;
		}
	}

	@media (max-width: 380px) {
		.masthead {
			padding: 7px 8px;
			column-gap: 6px;
			row-gap: 7px;
		}
		.logo-box {
			width: 50px;
		}
		.mast-actions {
			gap: 3px;
		}
		.resume-btn,
		.recruiter-btn {
			min-height: 32px;
			padding: 0 6px;
			font-size: 9.5px;
			gap: 3px;
		}
		.svc-link {
			min-height: 32px;
			font-size: 9.5px;
			padding: 4px 2px;
			gap: 2px;
		}
	}

	@media (max-width: 340px) {
		.logo-box {
			width: 44px;
		}
		.resume-btn :global(svg),
		.recruiter-btn :global(svg) {
			display: none;
		}
		.resume-btn,
		.recruiter-btn {
			padding: 0 5px;
			font-size: 9px;
		}
		.svc-link {
			font-size: 9px;
		}
	}
</style>
