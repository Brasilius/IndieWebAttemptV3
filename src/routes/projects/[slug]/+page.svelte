<script lang="ts">
	import { onMount } from 'svelte';
	import { siteMode } from '$lib/mode.svelte';
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import { WidgetSlot } from '$lib/widgets';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const ProjectContent = $derived(data.content);
	let proseEl: HTMLDivElement | undefined;
	let headings = $state<{ id: string; text: string }[]>([]);

	function formatDate(d: string) {
		return new Date(d).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}

	function extractToc() {
		if (!proseEl) return;
		const nodes = Array.from(proseEl.querySelectorAll('h2, h3'));
		headings = nodes.map((node, index) => {
			if (!node.id) {
				const slug = (node.textContent ?? `sec-${index + 1}`)
					.toLowerCase()
					.replace(/[^a-z0-9]+/g, '-')
					.replace(/^-|-$/g, '');
				node.id = slug || `sec-${index + 1}`;
			}
			return { id: node.id, text: (node.textContent ?? '').trim() };
		});
	}

	onMount(extractToc);

	$effect(() => {
		data.slug;
		queueMicrotask(extractToc);
	});
</script>

<svelte:head>
	<title>{data.metadata.title} | Leo</title>
	{#if data.metadata.description}
		<meta name="description" content={data.metadata.description} />
	{/if}
</svelte:head>

<div class="portal-wrap">
	<div class="article-grid">
		<!-- Left Flank: TOC + Project Info + Tags -->
		<aside class="col art-left">
			<section class="card">
				<div class="card-head">
					<span class="card-head-title">
						<PixelIcon name="book" size={13} />
						<span>CONTENTS</span>
					</span>
					<span>TOC</span>
				</div>
				<div class="card-body" style="padding:4px 8px;">
					{#if headings.length}
						<ul class="dir-list">
							{#each headings as h, idx}
								<li>
									<a href={`#${h.id}`}>
										<span class="toc-text">{String(idx + 1).padStart(2, '0')}. {h.text}</span>
										<span class="count-pill">&gt;</span>
									</a>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="replace-me" style="padding:6px 4px;font-size:11px;">Project overview</p>
					{/if}
				</div>
			</section>

			<section class="card">
				<div class="card-head accent-3">
					<span class="card-head-title">
						<PixelIcon name="rocket" size={13} />
						<span>PROJECT INFO</span>
					</span>
					<span>META</span>
				</div>
				<div class="card-body">
					<table class="kv">
						<tbody>
							<tr><th>DATE</th><td>{formatDate(data.metadata.date)}</td></tr>
							<tr><th>ROUTE</th><td>/projects/{data.slug}</td></tr>
							{#if data.metadata.link}
								<tr>
									<th>REPO</th>
									<td>
										<a href={data.metadata.link} target="_blank" rel="noopener noreferrer" class="ext-link">
											Open link &gt;
										</a>
									</td>
								</tr>
							{/if}
						</tbody>
					</table>
				</div>
			</section>

			{#if data.metadata.tags?.length}
				<section class="card">
					<div class="card-head">
						<span class="card-head-title">
							<PixelIcon name="tag" size={13} />
							<span>TAGS</span>
						</span>
					</div>
					<div class="card-body">
						<div class="tag-rack">
							{#each data.metadata.tags as tag, idx}
								<a
									href={`/search?q=${encodeURIComponent(tag)}`}
									class={`sticker ${['s1', 's2', 's3', 's4'][idx % 4]}`}
								>
									{tag}
								</a>
							{/each}
						</div>
					</div>
				</section>
			{/if}
			<WidgetSlot page="projectDetail" slot="left" />
		</aside>

		<!-- Center Reading Column -->
		<article class="article-sheet" id="top">
			<div class="article-bar">
				<a href={siteMode.mode === 'recruiter' ? '/' : '/projects'} class="back-link">
					{siteMode.mode === 'recruiter' ? '< BACK TO BRIEFING' : '< ALL PROJECTS'}
				</a>
				<span class="sticker s2">PROJECT LOG</span>
			</div>

			<header class="post-head">
				<h1>{data.metadata.title}</h1>
				{#if data.metadata.description}
					<p class="summary">{data.metadata.description}</p>
				{/if}
			</header>

			<div class="prose" bind:this={proseEl}>
				<ProjectContent />
			</div>

			<footer class="post-footer">
				<hr />
				<div class="post-nav">
					<a href={siteMode.mode === 'recruiter' ? '/' : '/projects'} class="action-btn">
						{siteMode.mode === 'recruiter' ? '< BACK TO BRIEFING' : '< BACK TO PROJECTS'}
					</a>
					<a href="#top" class="action-btn">TOP ^</a>
				</div>
			</footer>
		</article>

		<!-- Right Flank: COOL STUFF I DID + Related Projects + Sticker Board (Pin Icon) -->
		<aside class="col">
			<section class="card framed-primary">
				<div class="card-head accent-1">
					<span class="card-head-title">
						<PixelIcon name="zap" size={13} />
						<span>COOL STUFF I DID</span>
					</span>
					<span>BUILD</span>
				</div>
				<div class="card-body" style="display:grid;gap:8px;">
					<table class="kv">
						<tbody>
							<tr><th>PROJECT</th><td>{data.metadata.title}</td></tr>
							<tr><th>DATED</th><td>{formatDate(data.metadata.date)}</td></tr>
							<tr><th>STACK</th><td>{data.metadata.tags?.slice(0, 4).join(', ') || 'engineering'}</td></tr>
						</tbody>
					</table>
					{#if data.metadata.link}
						<a
							href={data.metadata.link}
							class="action-btn primary"
							style="justify-content:space-between;"
							target="_blank"
							rel="noopener noreferrer"
						>
							<span>VIEW REPO</span>
							<PixelIcon name="arrow" size={12} />
						</a>
					{/if}
				</div>
			</section>

			{#if data.related.length}
				<section class="card">
					<div class="card-head">
						<span class="card-head-title">
							<PixelIcon name="folder" size={13} />
							<span>OTHER PROJECTS</span>
						</span>
						<span>{String(data.related.length).padStart(2, '0')}</span>
					</div>
					<div class="card-body" style="padding:4px 8px;">
						<ul class="dir-list">
							{#each data.related as rel}
								<li>
									<a href={`/projects/${rel.slug}`}>
										<span class="toc-text">{rel.title}</span>
										<span class="count-pill">&gt;</span>
									</a>
								</li>
							{/each}
						</ul>
					</div>
				</section>
			{/if}

			<section class="card framed-secondary">
				<div class="card-head accent-2">
					<span class="card-head-title">
						<PixelIcon name="pin" size={13} />
						<span>STICKER BOARD</span>
					</span>
				</div>
				<div class="card-body">
					<p class="replace-me" style="margin-bottom:8px;font-size:11px;"></p>
					<div class="tag-rack">
						{#each data.metadata.tags ?? ['hardware', 'software'] as tag, i}
							<span class={`sticker ${['s1 tilt-l', 's2 tilt-r', 's3', 's4 tilt-l'][i % 4]}`}>
								{tag}
							</span>
						{/each}
					</div>
				</div>
			</section>
			<WidgetSlot page="projectDetail" slot="right" />
		</aside>
	</div>
</div>

<style>
	.article-grid {
		display: grid;
		grid-template-columns: 225px minmax(0, 1fr) 280px;
		gap: 10px;
		align-items: start;
	}

	.col {
		display: grid;
		gap: 10px;
		min-width: 0;
	}

	.toc-text {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		min-width: 0;
	}

	.ext-link {
		color: var(--accent-1);
		font-weight: 700;
	}

	.article-sheet {
		background: var(--panel);
		border-radius: var(--radius-frame);
		padding: 20px 24px;
		min-width: 0;
	}

	.article-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
		border-bottom: 1px solid var(--hairline);
		padding-bottom: 8px;
		margin-bottom: 14px;
		font-size: 11px;
	}
	.back-link {
		color: var(--ink-muted);
		font-weight: 700;
	}
	.back-link:hover {
		color: var(--accent-1);
	}

	.post-head {
		margin-bottom: 18px;
	}
	.post-head h1 {
		font-family: var(--font-head-active);
		font-size: clamp(1.45rem, 2.6vw, 2.05rem);
		line-height: 1.18;
		margin-bottom: 10px;
		overflow-wrap: anywhere;
	}
	.summary {
		color: var(--ink-muted);
		border-left: 3px solid var(--accent-2);
		padding-left: 10px;
		font-size: 13px;
	}

	.post-footer {
		margin-top: 24px;
	}
	.post-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
		flex-wrap: wrap;
	}

	@media (max-width: 1080px) {
		.article-grid {
			grid-template-columns: minmax(0, 1.4fr) minmax(230px, 0.8fr);
		}
		.article-grid > .art-left {
			grid-column: 1 / -1;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			order: 3;
		}
	}

	@media (max-width: 680px) {
		.article-grid {
			grid-template-columns: 1fr;
		}
		.article-grid > .art-left {
			grid-template-columns: 1fr;
		}
		.article-sheet {
			padding: 14px;
		}
	}
</style>
