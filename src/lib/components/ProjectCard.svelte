<script lang="ts">
	import type { Project } from '$lib/projects.js';
	import PixelIcon from './PixelIcon.svelte';

	let { project, detailed = false }: { project: Project; detailed?: boolean } = $props();
</script>

<article class="proj-card card">
	<a href="/projects/{project.slug}" class="proj-link">
		<div class="card-head">
			<span class="card-head-title">
				<PixelIcon name="rocket" size={12} />
				<span>PROJECT</span>
			</span>
			<time datetime={project.date}>{project.date}</time>
		</div>

		{#if project.image}
			<div class="proj-thumb">
				<img src={project.image} alt={project.imageAlt ?? project.title} loading="lazy" />
			</div>
		{/if}

		<div class="card-body proj-body">
			<h2>{project.title}</h2>
			{#if detailed && project.description}
				<p class="desc">{project.description}</p>
			{/if}
			<div class="proj-foot">
				{#if detailed && project.tags?.length}
					<div class="tag-rack">
						{#each project.tags.slice(0, 5) as tag}
							<span class="sticker">{tag}</span>
						{/each}
					</div>
				{/if}
				<span class="cta" aria-hidden="true">
					<span>OPEN</span>
					<PixelIcon name="arrow" size={11} />
				</span>
			</div>
		</div>
	</a>
</article>

<style>
	.proj-card {
		border: 1.5px solid var(--hairline);
		transition: border-color var(--t);
	}
	.proj-card:is(:hover, :focus-within) {
		border-color: var(--frame-accent);
	}

	.proj-link {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.proj-thumb {
		aspect-ratio: 16 / 9;
		background: #0F131A;
		border-bottom: 1px solid var(--hairline);
		overflow: hidden;
	}
	.proj-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.proj-body {
		display: flex;
		flex-direction: column;
		gap: 8px;
		flex: 1;
	}

	h2 {
		font-family: var(--font-body-active);
		font-size: 1.02rem;
		font-weight: 800;
		line-height: 1.25;
		overflow-wrap: anywhere;
	}
	.proj-card:is(:hover, :focus-within) h2 {
		color: var(--accent-1);
	}

	.desc {
		font-size: 12px;
		color: var(--ink-muted);
		line-height: 1.55;
	}

	.proj-foot {
		margin-top: auto;
		padding-top: 6px;
		border-top: 1px solid var(--hairline);
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	.cta {
		margin-left: auto;
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 10px;
		font-weight: 700;
		color: var(--accent-1);
	}
</style>
