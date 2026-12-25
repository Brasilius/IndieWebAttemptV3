<script lang="ts">
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import SteamShelf from '$lib/components/SteamShelf.svelte';
</script>

<section class="card framed-primary">
	<div class="card-head accent-1">
		<span class="card-head-title">
			<PixelIcon name="gamepad" size={13} />
			<span>GAMES</span>
		</span>
		<a href="/games" class="games-all">ALL &gt;</a>
	</div>
	<div class="card-body">
		<SteamShelf />

		<ul class="games-opinions">
			<li>
				<div class="game-op-row">
					<strong>THE FINALS</strong>
					<span class="sticker s1">OPINION</span>
				</div>
				<span class="replace-me" style="font-size:11px;">destructable environments!</span>
			</li>
			<li>
				<div class="game-op-row">
					<strong>Easy Delivery Co.</strong>
					<span class="sticker s2">PLAYING</span>
				</div>
				<span class="replace-me" style="font-size:11px;">meta vibes pick.</span>
			</li>
			<li>
				<div class="game-op-row">
					<strong>Megabonk</strong>
					<span class="sticker s3">NOTES</span>
				</div>
				<span class="replace-me" style="font-size:11px;">we all knew it was Dani.</span>
			</li>
		</ul>

		<a href="/games#d2-wordle" class="legacy-banner">
			<div style="min-width:0;">
				<div class="legacy-head">
					<span class="sticker">LEGACY</span>
					<strong style="font-size:11px;">D2 Wordle</strong>
				</div>
				<div class="legacy-tiles" aria-hidden="true">
					<span class="legacy-tile hit">T</span>
					<span class="legacy-tile">H</span>
					<span class="legacy-tile near">O</span>
					<span class="legacy-tile">R</span>
					<span class="legacy-tile hit">N</span>
				</div>
			</div>
			<span class="sticker s2">
				<span>PLAY</span>
				<PixelIcon name="arrow" size={10} />
			</span>
		</a>
	</div>
</section>

<style>
	.games-all {
		font-size: 10px;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.games-opinions {
		list-style: none;
		margin: 8px 0;
		border-top: 1px solid var(--hairline);
		border-bottom: 1px solid var(--hairline);
	}
	.games-opinions li {
		padding: 6px 2px;
		border-bottom: 1px solid var(--hairline);
		display: grid;
		gap: 2px;
	}
	.games-opinions li:last-child {
		border-bottom: none;
	}
	.game-op-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 6px;
		font-size: 11px;
	}

	.legacy-banner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 7px 8px;
		background: var(--panel-2);
		border: 1.5px dashed var(--hairline);
		border-radius: var(--radius-chip);
	}
	.legacy-banner:hover {
		border-color: var(--frame-accent);
	}
	.legacy-head {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	.legacy-tiles {
		display: flex;
		gap: 2px;
		margin-top: 4px;
	}
	.legacy-tile {
		width: 16px;
		height: 16px;
		display: grid;
		place-items: center;
		font-size: 9px;
		font-weight: 700;
		border-radius: 2px;
		background: var(--panel);
		color: var(--ink-muted);
	}
	.legacy-tile.hit {
		background: var(--accent-3);
		color: var(--on-accent-3);
	}
	.legacy-tile.near {
		background: var(--accent-4);
		color: #171614;
	}
</style>
