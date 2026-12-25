<script lang="ts">
	import ProjectCard from '$lib/components/ProjectCard.svelte';
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import { WidgetSlot } from '$lib/widgets';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let selectedTag = $state<string | null>(null);

	const allTags = $derived.by(() => {
		const counts = new Map<string, number>();
		for (const project of data.projects) {
			for (const tag of project.tags ?? []) {
				counts.set(tag, (counts.get(tag) ?? 0) + 1);
			}
		}
		return [...counts.entries()];
	});

	const filteredProjects = $derived(
		selectedTag ? data.projects.filter((p) => p.tags?.includes(selectedTag!)) : data.projects
	);
</script>

<svelte:head>
	<title>Projects | Leo</title>
	<meta name="description" content="Things I've built and am currently building." />
</svelte:head>

<div class="portal-wrap">
	<div class="index-grid">
		<aside class="col">
			<section class="card framed-primary">
				<div class="card-head accent-1">
					<span class="card-head-title">
						<PixelIcon name="rocket" size={13} />
						<span>PROJECT ARCHIVE</span>
					</span>
					<span>{String(data.projects.length).padStart(2, '0')}</span>
				</div>
				<div class="card-body">
					<h1 class="side-h1">Projects</h1>
					<p class="replace-me" style="margin-top:6px;font-size:12px;">
						Things I've built and am currently building.
					</p>
				</div>
			</section>

			<section class="card">
				<div class="card-head accent-3">
					<span class="card-head-title">
						<PixelIcon name="tag" size={13} />
						<span>DISCIPLINES</span>
					</span>
					{#if selectedTag}
						<button type="button" class="clear-tag" onclick={() => (selectedTag = null)}>ALL</button>
					{/if}
				</div>
				<div class="card-body">
					<div class="tag-rack">
						{#each allTags as [tag, count]}
							<button
								type="button"
								class={['sticker', selectedTag === tag && 's2']}
								onclick={() => (selectedTag = selectedTag === tag ? null : tag)}
							>
								{tag} ({count})
							</button>
						{/each}
					</div>
				</div>
			</section>
			<WidgetSlot page="projects" slot="sidebar" />
		</aside>

		<div class="col">
			{#if filteredProjects.length === 0}
				<section class="card">
					<div class="card-body">
						<p class="replace-me">Nothing here yet.</p>
					</div>
				</section>
			{:else}
				<ul class="project-grid" role="list">
					{#each filteredProjects as project}
						<li><ProjectCard {project} detailed /></li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</div>

<style>
	.index-grid {
		display: grid;
		grid-template-columns: 245px minmax(0, 1fr);
		gap: 10px;
		align-items: start;
	}

	.col {
		display: grid;
		gap: 10px;
		min-width: 0;
	}

	.side-h1 {
		font-family: var(--font-head-active);
		font-size: 1.5rem;
		line-height: 1.15;
	}

	.clear-tag {
		font-size: 10px;
		font-weight: 700;
		text-decoration: underline;
	}

	.project-grid {
		list-style: none;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	@media (max-width: 820px) {
		.index-grid,
		.project-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
