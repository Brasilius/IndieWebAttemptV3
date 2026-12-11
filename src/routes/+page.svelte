<script lang="ts">
	import StarMapHero from '$lib/components/StarMapHero.svelte';
	import PostCard from '$lib/components/PostCard.svelte';
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	// Each two-column project row shares two tracks with the writing column.
	let archiveRows = $derived(Math.max(2, Math.ceil(data.projects.length / 2) * 2, data.posts.length));
</script>

<svelte:head>
	<title>Leo — making things fly!</title>
	<meta name="description" content="Personal site and digital garden." />
	<meta property="og:title" content="Leo — making things fly!" />
	<meta property="og:description" content="Aerospace engineer by trade, computer enthusiast by passion." />
	<meta property="og:url" content="https://nielslarsen.dev/" />
</svelte:head>

<StarMapHero />

<div class="container ground-content" id="on-the-ground" tabindex="-1">
	<div class="ground-intro">
		<p class="ground-label"><span class="index-tag">SEC. 01</span> BACK ON THE GROUND</p>
		<h2>A few things in my orbit.</h2>
		<p>I work across the stack, from embedded systems to finite element analysis, computational fluid dynamics, and astrodynamics. This is where I keep what I’m building, learning, and figuring out along the way.</p>
		<a href="https://www.instagram.com/leoo.dev/" rel="me noopener" target="_blank">Field notes on Instagram ↗</a>
	</div>

	<!-- Currently section -->
	<section class="currently">
		<div class="telemetry-header">
			<h2 class="section-label">
				<span class="dot" aria-hidden="true"></span>
				currently
			</h2>
			<span class="telemetry-code">STATUS // ACTIVE</span>
		</div>
		<ul>
			<li><span class="key">reading</span> <span class="val">The Fourth Wing by Rebecca Yarros</span></li>
			<li><span class="key">building</span> <span class="val">Resilient radio systems</span></li>
			<li><span class="key">learning</span> <span class="val">SNR and Latency</span></li>
		</ul>
		<a href="/now" class="now-link">full /now page →</a>
	</section>

	<hr />

	<div class="recent-content" style={`--archive-rows: ${archiveRows}`} >
	<!-- Recent projects -->
	<section class="recent-projects">
		<div class="section-header">
			<h2 class="section-label">
				<span class="dot" aria-hidden="true"></span>
				<span class="index-tag">SEC. 02</span>
				recent projects
			</h2>
			<a href="/projects" class="see-all">all projects →</a>
		</div>

		{#if data.projects.length}
			<div class="post-grid">
				{#each data.projects as project}
					<ProjectCard {project} detailed />
				{/each}
			</div>
		{:else}
			<p class="empty">Nothing yet — coming soon.</p>
		{/if}
	</section>

	<hr class="archive-divider" />

	<!-- Recent posts -->
	<section class="recent-posts">
		<div class="section-header">
			<h2 class="section-label">
				<span class="dot" aria-hidden="true"></span>
				<span class="index-tag">SEC. 03</span>
				recent writing
			</h2>
			<a href="/blog" class="see-all">all posts →</a>
		</div>

		{#if data.posts.length}
			<div class="post-grid">
				{#each data.posts as post}
					<PostCard {post} />
				{/each}
			</div>
		{:else}
			<p class="empty">Nothing yet — coming soon.</p>
		{/if}
	</section>

	</div>
</div>

<style>
	hr {
		margin-block: clamp(2rem, 4vw, 4rem);
		grid-column: 1 / -1;
	}

	.ground-content {
		max-width: none;
		padding-inline: clamp(1rem, 5vw, 7rem);
		padding-top: clamp(2.5rem, 5vw, 5rem);
		scroll-margin-top: calc(var(--nav-height) + 1.5rem);
	}
	.ground-content > * { min-width: 0; }
	.ground-intro { max-width: 68ch; }
	.currently {
		margin-top: 2rem;
		padding: clamp(1.25rem, 2.5vw, 2rem);
		border: 1px solid var(--rule-hairline);
		border-top: 2px solid var(--accent-data);
		background: var(--bg-surface);
		align-self: start;
	}

	.telemetry-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding-bottom: 0.85rem;
		margin-bottom: 1rem;
		border-bottom: 1px solid var(--rule-hairline);
	}

	.telemetry-code {
		font-family: var(--font-mono);
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		color: var(--accent-data);
	}

	.index-tag {
		color: var(--accent-data);
		margin-right: 0.35rem;
	}

	.ground-intro h2 { font-size: clamp(1.7rem, 4vw, 2.4rem); margin-bottom: 1rem; }
	.ground-intro p:not(.ground-label) { color: var(--ink-muted); line-height: 1.8; }
	.ground-label { font: 0.68rem var(--font-mono); letter-spacing: 0.12em; color: var(--ink-muted); margin-bottom: 1rem; }
	.ground-intro a { display: inline-block; margin-top: 1rem; font: 0.78rem var(--font-mono); border-bottom: 1px solid var(--signal-ring); padding-bottom: 0.15rem; }

	/* Currently */
	.currently ul {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
		margin-bottom: 1.25rem;
	}

	.currently li {
		font-size: 0.88rem;
		display: flex;
		gap: 0.75rem;
		padding-bottom: 0.55rem;
		border-bottom: 1px solid var(--rule-hairline);
	}

	.currently li:last-child {
		border-bottom: none;
		padding-bottom: 0;
	}

	.key {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--accent-data);
		min-width: 78px;
		padding-top: 0.1em;
	}

	.val { color: var(--ink-primary); }

	.now-link {
		font-family: var(--font-mono);
		font-size: 0.78rem;
		color: var(--accent-signal);
		transition: color var(--t);
	}
	.now-link:hover { color: var(--ink-primary); }

	/* Section header */
	.section-label {
		font-family: var(--font-mono);
		font-size: 0.78rem;
		font-weight: 500;
		color: var(--ink-muted);
		text-transform: lowercase;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		letter-spacing: 0.04em;
	}

	.section-label .dot {
		width: 6px;
		height: 6px;
		border-radius: 0;
		background: var(--accent-data);
		flex-shrink: 0;
	}

	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1.5rem;
		padding-bottom: 0.65rem;
		border-bottom: 1px solid var(--rule-hairline);
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.see-all {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		transition: color var(--t);
	}
	.see-all:hover { color: var(--accent); }

	.recent-content { grid-column: 1 / -1; min-width: 0; }

	/* Post grid */
	.post-grid {
		display: grid;
		gap: clamp(1.25rem, 2vw, 2rem);
		grid-template-columns: minmax(0, 1fr);
	}

	@media (min-width: 560px) {
		.post-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}

	@media (min-width: 900px) {
		.ground-content { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: clamp(1.5rem, 3vw, 4rem); }
		.ground-intro { grid-column: span 7; align-self: center; }
		.currently { grid-column: span 5; margin-top: 0; }
		.recent-projects, .recent-posts { grid-column: 1 / -1; }
	}
	@media (min-width: 1200px) {
		.recent-content {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: auto repeat(var(--archive-rows), minmax(auto, 1fr));
			column-gap: clamp(1.5rem, 3vw, 4rem);
			row-gap: clamp(1.25rem, 2vw, 2rem);
		}
		.recent-projects, .recent-posts {
			display: grid;
			grid-template-rows: subgrid;
			grid-row: 1 / -1;
			min-width: 0;
		}
		.recent-projects { grid-column: 1 / span 7; }
		.recent-posts { grid-column: 8 / span 5; }
		.section-header { margin-bottom: 0; }
		.archive-divider { display: none; }
		.post-grid { grid-row: 2 / -1; grid-template-rows: subgrid; }
		.recent-projects .post-grid :global(.pixel-card) { grid-row: span 2; }
		.recent-posts .post-grid { grid-template-columns: minmax(0, 1fr); }
	}

	.empty {
		color: var(--text-muted);
		font-style: italic;
		font-size: 0.9rem;
	}

	/* Currently section spacing */
	.currently .section-label {
		margin-bottom: 0;
	}

	.recent-posts .section-label,
	.recent-projects .section-label {
		margin-bottom: 0;
	}
</style>
