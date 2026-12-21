<script lang="ts">
	import { onMount } from 'svelte';
	import { getMediaPolicy } from '$lib/media-policy';

	interface SteamBannerGame {
		title: string;
		studio: string;
		genre: string;
		badgeClass: string;
		fallbackBg: string;
		appId: number;
		bannerUrl: string;
	}

	const steamGames: SteamBannerGame[] = [
		{
			title: 'THE FINALS',
			studio: 'EMBARK STUDIOS',
			genre: 'STEAM // FPS',
			badgeClass: 's1',
			fallbackBg: '#2A0B14',
			appId: 2073850,
			bannerUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2073850/header.jpg'
		},
		{
			title: 'Easy Delivery Co.',
			studio: 'LOW-POLY MOUNTAIN RUNS',
			genre: 'STEAM // COZY DRIVE',
			badgeClass: 's3',
			fallbackBg: '#13242B',
			appId: 3293010,
			bannerUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3293010/header.jpg'
		},
		{
			title: 'Megabonk',
			studio: '3D ARENA SURVIVOR',
			genre: 'STEAM // ROGUELIKE',
			badgeClass: 's4',
			fallbackBg: '#1F172D',
			appId: 3405340,
			bannerUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/3405340/header.jpg'
		}
	];

	let activeIndex = $state(0);
	let hovered = $state(false);
	let allowRemote = $state(false);
	let allowAutoRotate = $state(false);
	let loadedMap = $state<Record<number, boolean>>({});

	function step(delta: number) {
		activeIndex = (activeIndex + delta + steamGames.length) % steamGames.length;
	}

	onMount(() => {
		const { slowConnection, reducedMotion } = getMediaPolicy();
		allowRemote = !slowConnection;
		allowAutoRotate = !slowConnection && !reducedMotion;

		if (!allowAutoRotate) return;
		const timer = setInterval(() => {
			if (!hovered) step(1);
		}, 5000);

		return () => clearInterval(timer);
	});
</script>

<div
	class="steam-shelf"
	role="region"
	aria-label="Recently played Steam games"
	onmouseenter={() => (hovered = true)}
	onmouseleave={() => (hovered = false)}
>
	<div class="steam-stage">
		{#each steamGames as game, idx}
			<div class={['steam-slide', activeIndex === idx && 'active']}>
				<div class="steam-fallback" style:background={game.fallbackBg}>
					<span class={`sticker ${game.badgeClass}`} style="align-self:flex-start;">{game.genre}</span>
					<div>
						<div class="steam-fb-title">{game.title}</div>
						<span class="steam-fb-sub">{game.studio}</span>
					</div>
				</div>
				{#if allowRemote}
					<img
						class={['steam-img', loadedMap[idx] && 'loaded']}
						src={game.bannerUrl}
						alt={`${game.title} Steam banner`}
						loading="lazy"
						onload={() => (loadedMap = { ...loadedMap, [idx]: true })}
						onerror={() => (loadedMap = { ...loadedMap, [idx]: false })}
					/>
				{/if}
			</div>
		{/each}
	</div>

	<div class="steam-bar">
		<span class="steam-title">{steamGames[activeIndex].title}</span>
		<div class="steam-dots">
			{#each steamGames as game, idx}
				<button
					type="button"
					class={['steam-dot', activeIndex === idx && 'active']}
					aria-label={`Show ${game.title}`}
					onclick={() => (activeIndex = idx)}
				></button>
			{/each}
		</div>
		<div class="steam-ctrls">
			<button type="button" class="steam-ctrl" aria-label="Previous game" onclick={() => step(-1)}>
				&lt;
			</button>
			<button type="button" class="steam-ctrl" aria-label="Next game" onclick={() => step(1)}>
				&gt;
			</button>
		</div>
	</div>
</div>

<style>
	.steam-shelf {
		border: 1.5px solid var(--hairline);
		border-radius: var(--radius-chip);
		overflow: hidden;
		background: #0E1117;
	}

	.steam-stage {
		position: relative;
		aspect-ratio: 460 / 215;
		overflow: hidden;
		background: #0E1117;
	}

	.steam-slide {
		position: absolute;
		inset: 0;
		display: none;
	}
	.steam-slide.active {
		display: block;
	}

	.steam-fallback {
		position: absolute;
		inset: 0;
		padding: 12px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		color: #F4F4EE;
	}

	.steam-fb-title {
		font-family: var(--font-head-active);
		font-size: 16px;
		line-height: 1.1;
		text-transform: uppercase;
	}
	.steam-fb-sub {
		font-size: 10px;
		opacity: 0.8;
	}

	.steam-img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0;
		transition: opacity 180ms ease;
	}
	.steam-img.loaded {
		opacity: 1;
	}

	.steam-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		padding: 6px 8px;
		background: var(--panel-2);
		border-top: 1px solid var(--hairline);
		font-size: 11px;
	}

	.steam-title {
		font-weight: 700;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.steam-dots {
		display: flex;
		gap: 4px;
		align-items: center;
		flex-shrink: 0;
	}

	.steam-dot {
		width: 8px;
		height: 8px;
		border-radius: 2px;
		background: var(--ink-faint);
	}
	.steam-dot.active {
		background: var(--accent-1);
		width: 16px;
	}

	.steam-ctrls {
		display: flex;
		gap: 3px;
		flex-shrink: 0;
	}

	.steam-ctrl {
		padding: 2px 7px;
		background: var(--panel);
		border: 1px solid var(--hairline);
		border-radius: var(--radius-chip);
		font-size: 10px;
		font-weight: 700;
	}
	.steam-ctrl:hover {
		border-color: var(--frame-accent);
		color: var(--accent-1);
	}
</style>
