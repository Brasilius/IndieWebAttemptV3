<script lang="ts">
	import { page } from '$app/stores';
	import { onMount } from 'svelte';
	import PixelLogo from './PixelLogo.svelte';
	import ThemePicker from './ThemePicker.svelte';

	const links = [
		{ href: '/about',    label: 'about'    },
		{ href: '/blog',     label: 'blog'     },
		{ href: '/projects', label: 'projects' },
		{ href: '/games',    label: 'games'    },
		{ href: '/resume',   label: 'resume'   },
		{ href: '/now',      label: 'now'      },
	];

	function isActive(href: string) {
		const path = $page.url.pathname;
		return path === href || (href !== '/' && path.startsWith(href + '/'));
	}

	let navList: HTMLUListElement;

	onMount(() => {
		// Scroll the active link into view so the current page is always visible
		const active = navList?.querySelector<HTMLAnchorElement>('a.active');
		active?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
	});
</script>

<header>
	<nav class="container" aria-label="Primary navigation">
		<a href="/" class="logo" aria-label="Home">
			<PixelLogo />
		</a>

		<ul role="list" bind:this={navList}>
			{#each links as link}
				<li>
					<a href={link.href} class:active={isActive(link.href)} aria-current={isActive(link.href) ? "page" : undefined}>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>

		<div class="controls">
			<a href="/search" class="search-btn" aria-label="Search" class:active={isActive('/search')}>
				<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
					<circle cx="11" cy="11" r="8"/>
					<line x1="21" y1="21" x2="16.65" y2="16.65"/>
				</svg>
			</a>

			<ThemePicker />
		</div>
	</nav>
</header>

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 100;
		height: calc(var(--nav-height) + env(safe-area-inset-top));
		display: flex;
		align-items: center;
		/* solid fallback for iOS < 16.2 which doesn't support color-mix() */
		background: var(--bg);
		background: color-mix(in srgb, var(--bg) 80%, transparent);
		backdrop-filter: blur(16px);
		-webkit-backdrop-filter: blur(16px);
		border-bottom: 1px solid var(--border);
		/* push nav content below the notch/Dynamic Island */
		padding-top: env(safe-area-inset-top);
	}

	nav {
		max-width: none;
		padding-inline: clamp(1rem, 2vw, 3rem);
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		justify-content: space-between;
	}

	/* Logo */
	.logo {
		display: flex;
		align-items: center;
		width: 64px;
		min-height: 44px;
		flex-shrink: 0;
		margin-right: 0.5rem;
		text-decoration: none;
		color: var(--text);
		transition: opacity var(--t);
	}
	.logo:hover { opacity: 0.8; color: var(--text); }

	/* Nav links */
	ul {
		list-style: none;
		display: flex;
		gap: 0.15rem;
	}

	ul a {
		display: block;
		padding: 0.45rem 0.75rem;
		font-family: var(--font-mono);
		font-size: 0.82rem;
		color: var(--ink-muted);
		border-bottom: 2px solid transparent;
		transition: color var(--t), border-color var(--t);
		text-decoration: none;
	}

	ul a:hover {
		color: var(--ink-primary);
		border-bottom-color: var(--rule-strong);
	}

	ul a.active {
		color: var(--accent-signal);
		border-bottom-color: var(--accent-signal);
	}

	/* Controls group (search + theme toggle) */
	.controls {
		justify-self: end;
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	/* Search button — 44×44 touch target (Apple HIG minimum) */
	.search-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius);
		color: var(--text-muted);
		text-decoration: none;
		transition: color var(--t), background var(--t);
	}

	.search-btn:hover,
	.search-btn.active {
		color: var(--accent);
		background: var(--accent-glow);
	}

	/* --- Mobile nav: single-row with horizontally scrollable links --- */
	@media (max-width: 600px) {
		nav {
			display: flex;
			flex-wrap: nowrap;
			gap: 0;
		}

		.logo { width: 52px; }

		/* Scrollable link strip */
		ul {
			flex: 1;
			min-width: 0; /* allow flex child to shrink below content size */
			flex-wrap: nowrap;
			justify-content: flex-start;
			gap: 0;
			overflow-x: auto;
			overflow-y: hidden;
			/* hide the scrollbar on all browsers */
			scrollbar-width: none;
			-ms-overflow-style: none;
			/* subtle fade at both edges to hint at swipeable content */
			-webkit-mask-image: linear-gradient(
				to right,
				transparent 0%,
				black 8%,
				black 85%,
				transparent 100%
			);
			mask-image: linear-gradient(
				to right,
				transparent 0%,
				black 8%,
				black 85%,
				transparent 100%
			);
		}

		ul::-webkit-scrollbar {
			display: none;
		}

		ul a {
			font-size: 0.78rem;
			padding: 0.35rem 0.6rem;
			white-space: nowrap;
		}
	}

	/* Extra-small (iPhone SE 320px) — tighten further */
	@media (max-width: 375px) {
		ul a {
			font-size: 0.73rem;
			padding: 0.3rem 0.5rem;
		}

		.logo { width: 46px; }
	}
</style>
