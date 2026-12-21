<script lang="ts">
	import type { Post } from '$lib/posts.js';
	import PixelIcon from './PixelIcon.svelte';

	let { post }: { post: Post } = $props();

	function formatDate(d: string) {
		return new Date(d).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}
</script>

<article class="post-card card">
	<a href="/blog/{post.slug}" class="post-link">
		<div class="card-head">
			<span class="card-head-title">
				<PixelIcon name="book" size={12} />
				<span>WRITING</span>
			</span>
			<time datetime={post.date}>{formatDate(post.date)}</time>
		</div>
		<div class="card-body post-body">
			<h2>{post.title}</h2>
			{#if post.description}
				<p class="desc">{post.description}</p>
			{/if}
			<div class="post-foot">
				{#if post.tags?.length}
					<div class="tag-rack" aria-label="Tags">
						{#each post.tags.slice(0, 4) as tag}
							<span class="sticker">{tag}</span>
						{/each}
					</div>
				{/if}
				<span class="cta" aria-hidden="true">
					<span>READ</span>
					<PixelIcon name="arrow" size={11} />
				</span>
			</div>
		</div>
	</a>
</article>

<style>
	.post-card {
		border: 1.5px solid var(--hairline);
		transition: border-color var(--t);
	}
	.post-card:is(:hover, :focus-within) {
		border-color: var(--frame-accent);
	}

	.post-link {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.post-body {
		display: flex;
		flex-direction: column;
		gap: 8px;
		flex: 1;
	}

	h2 {
		font-family: var(--font-body-active);
		font-size: 1.05rem;
		font-weight: 800;
		line-height: 1.25;
		overflow-wrap: anywhere;
	}
	.post-card:is(:hover, :focus-within) h2 {
		color: var(--accent-1);
	}

	.desc {
		font-size: 12px;
		color: var(--ink-muted);
		line-height: 1.55;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.post-foot {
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
