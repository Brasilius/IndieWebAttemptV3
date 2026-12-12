<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const ProjectContent = $derived(data.content);

	function formatDate(d: string) {
		return new Date(d).toLocaleDateString('en-US', {
			year: 'numeric', month: 'long', day: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>{data.metadata.title} — Leo</title>
	{#if data.metadata.description}
		<meta name="description" content={data.metadata.description} />
	{/if}
</svelte:head>

<div class="container">
	<a href="/projects" class="back-link">← all projects</a>

	<article>
		<header class="post-header">
			<div class="doc-strip">
				<span class="doc-code">DOC // PROJECT LOG</span>
				<time datetime={data.metadata.date}>
					{formatDate(data.metadata.date)}
				</time>
			</div>

			<h1>{data.metadata.title}</h1>

			{#if data.metadata.description}
				<p class="description">{data.metadata.description}</p>
			{/if}

			<div class="header-footer">
				{#if data.metadata.tags?.length}
					<div class="tags">
						{#each data.metadata.tags as tag}
							<span class="tag">{tag}</span>
						{/each}
					</div>
				{/if}

				{#if data.metadata.link}
					<a href={data.metadata.link} class="project-link" target="_blank" rel="noopener noreferrer">
						view project →
					</a>
				{/if}
			</div>
		</header>

		<div class="prose">
			<ProjectContent />
		</div>

		<footer class="post-footer">
			<hr />
			<div class="post-nav">
				<a href="/projects" class="back-link">← back to projects</a>
				<a href="#top" class="to-top">↑ top</a>
			</div>
		</footer>
	</article>
</div>

<style>
	.back-link {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		margin-bottom: 2.5rem;
		transition: color var(--t);
	}
	.back-link:hover { color: var(--accent); }

	.post-header {
		margin-bottom: 3rem;
		padding-bottom: 2rem;
		border-bottom: 1px solid var(--rule-hairline);
	}

	.doc-strip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding-bottom: 0.75rem;
		margin-bottom: 1.5rem;
		border-bottom: 1px solid var(--rule-hairline);
		flex-wrap: wrap;
	}

	.doc-code {
		font-family: var(--font-mono);
		font-size: 0.72rem;
		letter-spacing: 0.1em;
		color: var(--accent-data);
	}

	time {
		font-family: var(--font-mono);
		font-size: 0.76rem;
		color: var(--ink-muted);
	}

	.header-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		margin-top: 1.25rem;
	}

	.tags {
		display: flex;
		gap: 0.35rem;
		flex-wrap: wrap;
	}

	h1 {
		font-size: clamp(1.75rem, 4vw, 2.5rem);
		letter-spacing: -0.04em;
		line-height: 1.2;
		margin-bottom: 1rem;
	}

	.description {
		font-family: var(--font-reading);
		font-size: 1.2rem;
		color: var(--ink-muted);
		line-height: 1.65;
		max-width: 60ch;
	}

	.project-link {
		font-family: var(--font-mono);
		font-size: 0.82rem;
		color: var(--accent);
		text-decoration: none;
		transition: opacity var(--t);
	}
	.project-link:hover { opacity: 0.75; }

	.post-footer {
		margin-top: 4rem;
	}

	.post-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-top: 1.5rem;
	}

	.to-top {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--text-muted);
		transition: color var(--t);
	}
	.to-top:hover { color: var(--accent); }
</style>
