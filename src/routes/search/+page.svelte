<script lang="ts">
	import { page } from '$app/stores';
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import { WidgetSlot } from '$lib/widgets';
	import type { PageData } from './$types';
	import type { Post } from '$lib/posts';
	import type { Project } from '$lib/projects';

	let { data }: { data: PageData } = $props();

	let query = $state('');

	$effect(() => {
		const urlQ = $page.url.searchParams.get('q');
		if (urlQ !== null) {
			query = urlQ;
		}
	});

	function matchesQuery(text: string, q: string): boolean {
		const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
		const haystack = text.toLowerCase();
		return words.length > 0 && words.every((word) => haystack.includes(word));
	}

	let results = $derived.by(() => {
		const q = query.trim();
		if (!q) return null;

		const matchedPosts = data.posts.filter((post: Post) => {
			const text = [post.title, post.description, ...(post.tags ?? []), data.postContent[post.slug] ?? ''].join(' ');
			return matchesQuery(text, q);
		});

		const matchedProjects = data.projects.filter((project: Project) => {
			const text = [project.title, project.description, ...(project.tags ?? []), data.projectContent[project.slug] ?? ''].join(' ');
			return matchesQuery(text, q);
		});

		return { posts: matchedPosts, projects: matchedProjects };
	});

	let totalCount = $derived(results ? results.posts.length + results.projects.length : 0);

	function formatDate(d: string) {
		return new Date(d).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Search | Leo</title>
</svelte:head>

<div class="portal-wrap">
	<div class="search-grid">
		<section class="card framed-secondary">
			<div class="card-head accent-2">
				<span class="card-head-title">
					<PixelIcon name="search" size={13} />
					<span>FULL-TEXT INDEX SEARCH</span>
				</span>
				<span>{data.posts.length + data.projects.length} DOCS</span>
			</div>
			<div class="card-body">
				<label for="search-input" class="sr-only">Search posts and projects</label>
				<div class="input-row">
					<PixelIcon name="search" size={15} />
					<input
						id="search-input"
						type="search"
						placeholder="Search across all posts, projects, and markdown..."
						bind:value={query}
						autocomplete="off"
						spellcheck="false"
					/>
					{#if query}
						<button type="button" class="action-btn" onclick={() => (query = '')} aria-label="Clear search">
							CLR
						</button>
					{/if}
				</div>

				{#if results === null}
					<p class="hint">Type keywords above to search titles, tags, and full article bodies.</p>
				{:else if totalCount === 0}
					<div class="empty">
						<p>No results for <span class="query-echo">"{query.slice(0, 64)}"</span></p>
						<p class="hint-small">Try different words or shorter terms.</p>
					</div>
				{:else}
					<p class="result-count">
						{totalCount} result{totalCount === 1 ? '' : 's'} for <span class="query-echo">"{query.slice(0, 64)}"</span>
					</p>

					<div class="results-split">
						{#if results.posts.length > 0}
							<section class="result-col">
								<h2 class="sec-head">
									<span>POSTS</span>
									<span class="sticker s3">{results.posts.length}</span>
								</h2>
								<ul class="results-list" role="list">
									{#each results.posts as post}
										<li>
											<a href="/blog/{post.slug}" class="result-card">
												<div class="result-meta">
													<time datetime={post.date}>{formatDate(post.date)}</time>
													{#if post.tags?.length}
														<div class="tag-rack">
															{#each post.tags.slice(0, 3) as tag}
																<span class="sticker">{tag}</span>
															{/each}
														</div>
													{/if}
												</div>
												<h3>{post.title}</h3>
												{#if post.description}
													<p class="result-desc">{post.description}</p>
												{/if}
											</a>
										</li>
									{/each}
								</ul>
							</section>
						{/if}

						{#if results.projects.length > 0}
							<section class="result-col">
								<h2 class="sec-head">
									<span>PROJECTS</span>
									<span class="sticker s2">{results.projects.length}</span>
								</h2>
								<ul class="results-list" role="list">
									{#each results.projects as project}
										<li>
											<a href="/projects/{project.slug}" class="result-card">
												<div class="result-meta">
													<time datetime={project.date}>{formatDate(project.date)}</time>
													{#if project.tags?.length}
														<div class="tag-rack">
															{#each project.tags.slice(0, 3) as tag}
																<span class="sticker">{tag}</span>
															{/each}
														</div>
													{/if}
												</div>
												<h3>{project.title}</h3>
												{#if project.description}
													<p class="result-desc">{project.description}</p>
												{/if}
											</a>
										</li>
									{/each}
								</ul>
							</section>
						{/if}
					</div>
				{/if}
			</div>
		</section>
		<WidgetSlot page="search" slot="bottom" />
	</div>
</div>

<style>
	.search-grid {
		display: grid;
		gap: 10px;
	}

	.input-row {
		display: flex;
		align-items: center;
		gap: 8px;
		background: var(--panel-2);
		border: 1.5px solid var(--hairline);
		border-radius: var(--radius-chip);
		padding: 6px 10px;
		margin-bottom: 14px;
	}
	.input-row:focus-within {
		border-color: var(--frame-secondary);
	}
	.input-row input {
		flex: 1;
		min-width: 0;
		background: none;
		border: none;
		outline: none;
		font-size: 14px;
		padding: 6px 0;
	}
	.input-row input::-webkit-search-cancel-button {
		display: none;
	}

	.hint,
	.empty {
		padding: 24px 10px;
		text-align: center;
		color: var(--ink-muted);
	}
	.hint-small {
		font-size: 11px;
		color: var(--ink-faint);
		margin-top: 4px;
	}
	.query-echo {
		color: var(--accent-1);
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.result-count {
		font-size: 12px;
		color: var(--ink-muted);
		margin-bottom: 12px;
	}

	.results-split {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
		gap: 12px;
	}

	.sec-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-size: 11px;
		padding-bottom: 6px;
		margin-bottom: 8px;
		border-bottom: 1px solid var(--hairline);
	}

	.results-list {
		list-style: none;
		display: grid;
		gap: 8px;
	}

	.result-card {
		display: block;
		padding: 10px 12px;
		background: var(--panel-2);
		border: 1.5px solid var(--hairline);
		border-radius: var(--radius-frame);
	}
	.result-card:hover {
		border-color: var(--frame-accent);
	}

	.result-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
		margin-bottom: 6px;
		font-size: 10px;
		color: var(--ink-muted);
	}
	.result-card h3 {
		font-family: var(--font-body-active);
		font-size: 15px;
		font-weight: 800;
		margin-bottom: 4px;
		overflow-wrap: anywhere;
	}
	.result-desc {
		font-size: 12px;
		color: var(--ink-muted);
	}
</style>
