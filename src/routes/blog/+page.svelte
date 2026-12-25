<script lang="ts">
	import PostCard from '$lib/components/PostCard.svelte';
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import { WidgetSlot } from '$lib/widgets';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let selectedTag = $state<string | null>(null);

	const allTags = $derived.by(() => {
		const counts = new Map<string, number>();
		for (const post of data.posts) {
			for (const tag of post.tags ?? []) {
				counts.set(tag, (counts.get(tag) ?? 0) + 1);
			}
		}
		return [...counts.entries()];
	});

	const filteredPosts = $derived(
		selectedTag ? data.posts.filter((p) => p.tags?.includes(selectedTag!)) : data.posts
	);

	const postsByYear = $derived(
		filteredPosts.reduce<Record<string, typeof filteredPosts>>((acc, post) => {
			const year = new Date(post.date).getFullYear().toString();
			(acc[year] ??= []).push(post);
			return acc;
		}, {})
	);

	const years = $derived(Object.keys(postsByYear).sort((a, b) => Number(b) - Number(a)));
</script>

<svelte:head>
	<title>Blog | Leo</title>
	<meta name="description" content="Writing on building, making, and living on the internet." />
</svelte:head>

<div class="portal-wrap">
	<div class="index-grid">
		<aside class="col">
			<section class="card framed-secondary">
				<div class="card-head accent-2">
					<span class="card-head-title">
						<PixelIcon name="book" size={13} />
						<span>WRITING INDEX</span>
					</span>
					<span>{String(data.posts.length).padStart(2, '0')}</span>
				</div>
				<div class="card-body">
					<h1 class="side-h1">Writing</h1>
					<p class="replace-me" style="margin-top:6px;font-size:12px;">Many, many, thoughts.</p>
				</div>
			</section>

			<section class="card">
				<div class="card-head accent-3">
					<span class="card-head-title">
						<PixelIcon name="tag" size={13} />
						<span>FILTER TAGS</span>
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
								class={['sticker', selectedTag === tag && 's1']}
								onclick={() => (selectedTag = selectedTag === tag ? null : tag)}
							>
								{tag} ({count})
							</button>
						{/each}
					</div>
				</div>
			</section>
			<WidgetSlot page="blog" slot="sidebar" />
		</aside>

		<div class="col">
			{#if filteredPosts.length === 0}
				<section class="card">
					<div class="card-body">
						<p class="replace-me">Nothing published yet.</p>
					</div>
				</section>
			{:else}
				{#each years as year}
					<section class="card">
						<div class="card-head">
							<span class="card-head-title">
								<PixelIcon name="folder" size={13} />
								<span>ARCHIVE // {year}</span>
							</span>
							<span>{String(postsByYear[year].length).padStart(2, '0')} POSTS</span>
						</div>
						<div class="card-body">
							<ul role="list" class="post-grid">
								{#each postsByYear[year] as post}
									<li><PostCard {post} /></li>
								{/each}
							</ul>
						</div>
					</section>
				{/each}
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

	.post-grid {
		list-style: none;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}

	@media (max-width: 820px) {
		.index-grid,
		.post-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
