<script lang="ts">
	import { onMount } from 'svelte';
	import { getMediaPolicy } from '$lib/media-policy';
	import PixelIcon from './PixelIcon.svelte';

	interface AlbumItem {
		title: string;
		shortTitle: string;
		artist: string;
		subLabel: string;
		fallbackBg: string;
		iconColor: string;
		iconPath: string;
		localCover?: string;
		spotifyUrl?: string;
		itunesTerm?: string;
	}

	const albums: AlbumItem[] = [
		{
			title: 'Destiny 2 Original Soundtrack',
			shortTitle: 'DESTINY 2 OST',
			artist: 'Michael Salvatori, Skye Lewin',
			subLabel: 'OST // BUNGIE',
			fallbackBg: '#172238',
			iconColor: '#5CE1E6',
			iconPath: 'M6 1h4v2h2v2h2v6h-2v2h-2v2H6v-2H4v-2H2V5h2V3h2V1zm1 4v6h2V5H7z',
			spotifyUrl: 'https://open.spotify.com/album/6EuwzfvfcEA1X8fODjFhhJ',
			itunesTerm: 'Destiny 2 Original Soundtrack'
		},
		{
			title: 'Project Hail Mary (Original Motion Picture Score)',
			shortTitle: 'PROJECT HAIL MARY',
			artist: 'Daniel Pemberton',
			subLabel: 'SCORE // TAU CETI',
			fallbackBg: '#1C1917',
			iconColor: '#F5A600',
			iconPath: 'M7 1h2v4h4v2H9v4H7V7H3V5h4V1zm-3 10h8v2H4v-2z',
			localCover: '/albums/project-hail-mary.jpg'
		},
		{
			title: 'Nurture',
			shortTitle: 'NURTURE',
			artist: 'Porter Robinson',
			subLabel: 'PORTER ROBINSON',
			fallbackBg: '#2A342B',
			iconColor: '#C9F000',
			iconPath: 'M2 11h12v3H2v-3zm2-4h3v4H4V7zm5-3h3v7H9V4z',
			spotifyUrl: 'https://open.spotify.com/album/4Hjqdhj5rh816i1dfcUEaM',
			itunesTerm: 'Nurture Porter Robinson'
		},
		{
			title: 'Wannacry',
			shortTitle: 'WANNACRY',
			artist: 'Ninajirachi',
			subLabel: 'NINAJIRACHI',
			fallbackBg: '#24112B',
			iconColor: '#FF4D79',
			iconPath: 'M2 2h12v12H2V2zm2 2v8h8V4H4zm2 2h4v4H6V6z',
			itunesTerm: 'WannaCry Ninajirachi'
		}
	];

	let activeIndex = $state(0);
	let slowMode = $state(false);
	let artUrls = $state<Record<number, string>>({});
	let loadedMap = $state<Record<number, boolean>>({});

	let activeAlbum = $derived(albums[activeIndex]);

	onMount(() => {
		const { slowConnection } = getMediaPolicy();
		slowMode = slowConnection;
		if (slowConnection) return;

		albums.forEach((album, idx) => {
			if (album.localCover) {
				artUrls = { ...artUrls, [idx]: album.localCover };
				return;
			}
			if (album.spotifyUrl) {
				fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent(album.spotifyUrl))
					.then((r) => (r.ok ? r.json() : null))
					.then((data) => {
						if (data?.thumbnail_url) {
							artUrls = { ...artUrls, [idx]: data.thumbnail_url };
						}
					})
					.catch(() => {});
			} else if (album.itunesTerm) {
				fetch(
					'https://itunes.apple.com/search?media=music&limit=1&term=' +
						encodeURIComponent(album.itunesTerm)
				)
					.then((r) => (r.ok ? r.json() : null))
					.then((data) => {
						const hit = data?.results?.[0];
						if (hit?.artworkUrl100) {
							artUrls = {
								...artUrls,
								[idx]: hit.artworkUrl100.replace('100x100bb', '300x300bb')
							};
						}
					})
					.catch(() => {});
			}
		});
	});
</script>

<section class="card framed-secondary">
	<div class="card-head accent-2">
		<span class="card-head-title">
			<PixelIcon name="disc" size={13} />
			<span>ON ROTATION</span>
		</span>
		<span>{slowMode ? 'LIGHTWEIGHT' : 'SPOTIFY'}</span>
	</div>

	<div class="card-body">
		<div class="album-grid">
			{#each albums as album, idx}
				<button
					type="button"
					class={['album-tile', activeIndex === idx && 'active']}
					aria-label={`${album.title} by ${album.artist}`}
					onclick={() => (activeIndex = idx)}
				>
					<div class="album-fallback" style:background={album.fallbackBg}>
						<span class="album-fb-sub">{album.subLabel}</span>
						<svg
							width="32"
							height="32"
							viewBox="0 0 16 16"
							shape-rendering="crispEdges"
							style:color={album.iconColor}
							style="margin:auto;"
							aria-hidden="true"
						>
							<path fill="currentColor" d={album.iconPath} />
						</svg>
						<span class="album-fb-title">{album.shortTitle}</span>
					</div>
					{#if artUrls[idx]}
						<img
							class={['album-art', loadedMap[idx] && 'loaded']}
							src={artUrls[idx]}
							alt={`${album.title} album cover`}
							loading="lazy"
							onload={() => (loadedMap = { ...loadedMap, [idx]: true })}
							onerror={() => (loadedMap = { ...loadedMap, [idx]: false })}
						/>
					{/if}
				</button>
			{/each}
		</div>

		<div class="album-now-bar">
			<span class="album-now-title">{activeAlbum.title}</span>
			<span class="album-now-artist">{activeAlbum.artist}</span>
			<span class="replace-me" style="font-size:10px;">Peak Music</span>
		</div>
	</div>
</section>

<style>
	.album-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 6px;
	}

	.album-tile {
		position: relative;
		aspect-ratio: 1;
		border-radius: var(--radius-chip);
		overflow: hidden;
		border: 2px solid transparent;
		background: #101319;
		text-align: left;
		display: block;
		width: 100%;
	}
	.album-tile:hover {
		border-color: var(--frame-secondary);
	}
	.album-tile.active {
		border-color: var(--frame-accent);
	}

	.album-fallback {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding: 6px;
		color: #F4F4EE;
	}
	.album-fb-title {
		font-size: 10px;
		font-weight: 700;
		line-height: 1.15;
		text-transform: uppercase;
		overflow-wrap: anywhere;
	}
	.album-fb-sub {
		font-size: 8px;
		opacity: 0.82;
		text-transform: uppercase;
	}

	.album-art {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0;
		transition: opacity 180ms ease;
	}
	.album-art.loaded {
		opacity: 1;
	}

	.album-now-bar {
		margin-top: 8px;
		padding-top: 7px;
		border-top: 1px solid var(--hairline);
		font-size: 11px;
		display: grid;
		gap: 2px;
	}
	.album-now-title {
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.album-now-artist {
		font-size: 10px;
		color: var(--accent-2);
	}
</style>
