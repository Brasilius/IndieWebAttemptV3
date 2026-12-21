<script lang="ts">
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import StarFinder from '$lib/components/StarFinder.svelte';
	import SpotifyRotation from '$lib/components/SpotifyRotation.svelte';
</script>

<svelte:head>
	<title>Now | Leo</title>
	<meta name="description" content="What I'm up to right now." />
</svelte:head>

<div class="portal-wrap">
	<div class="now-grid">
		<div class="col">
			<section class="card framed-primary">
				<div class="card-head accent-1">
					<span class="card-head-title">
						<PixelIcon name="clock" size={13} />
						<span>/NOW SNAPSHOT</span>
					</span>
					<time datetime="2026-09">UPDATED SEP 2026</time>
				</div>
				<div class="card-body prose" style="padding:18px 22px;">
					<h1 class="now-h1">/now</h1>
					<p class="subtitle">
						A snapshot of what I'm doing and thinking about. Inspired by
						<a href="https://nownownow.com" rel="noopener noreferrer" target="_blank">nownownow.com</a>.
					</p>

					<h2>Working on</h2>
					<ul>
						<li>Automating production workflows using robotics and AI.</li>
						<li>Figuring out un-ending radio issues.</li>
						<li>Becoming the Jira and Confluence final boss.</li>
					</ul>

					<h2>Reading</h2>
					<ul>
						<li>
							<strong>The Fourth Wing</strong> - Rebecca Yarros
							<span class="note">I had a really good friend recommend this to me!</span>
						</li>
						<li>
							<strong>Project Hail Mary</strong> - Andy Weir
							<span class="note">On a different note, Dr. Grace is still fighting for his life in my head canon.</span>
						</li>
					</ul>

					<h2>Listening to</h2>
					<ul>
						<li>Hiring Eddie - Paul Leonard-Morgan</li>
						<li>The Peace - The Underscores</li>
					</ul>

					<h2>Thinking about</h2>
					<p>How do you overoptimize a job?</p>

					<h2>Location</h2>
					<p>In the Gundo, integrating and testing new tech!</p>
				</div>
			</section>
		</div>

		<aside class="col">
			<StarFinder />
			<SpotifyRotation />
		</aside>
	</div>
</div>

<style>
	.now-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 320px;
		gap: 10px;
		align-items: start;
	}

	.col {
		display: grid;
		gap: 10px;
		min-width: 0;
	}

	.now-h1 {
		font-family: var(--font-head-active);
		font-size: 1.9rem;
		margin-bottom: 6px;
	}

	.subtitle {
		color: var(--ink-muted);
		font-size: 13px;
	}

	.note {
		display: block;
		font-size: 12px;
		color: var(--ink-muted);
		margin-top: 2px;
	}

	@media (max-width: 900px) {
		.now-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
