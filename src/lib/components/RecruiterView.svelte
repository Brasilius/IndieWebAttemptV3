<script lang="ts">
	import { onMount } from 'svelte';
	import type { Project } from '$lib/projects';
	import PixelIcon from './PixelIcon.svelte';
	import ResumeViewer from './ResumeViewer.svelte';

	let { projects }: { projects: Project[] } = $props();

	let isFirefoxIOS = $state(false);
	let resumeStatus = $state<'loading' | 'ready' | 'error'>('loading');

	const thumbOverrides: Record<string, string> = {
		'boomer-rocket-team': '/payloadCAD.png',
		'svelte-portfolio': '/Framework.jpg'
	};

	const coreSkills = [
		'Rust',
		'C++',
		'Python',
		'Bash',
		'PX4',
		'Linux for Tegra',
		'Yocto',
		'Docker',
		'Embedded Systems',
		'CFD / FEA'
	];

	onMount(() => {
		isFirefoxIOS = /FxiOS/.test(navigator.userAgent);
	});
</script>

<div class="recruiter-wrap">
	<div class="recruiter-stack">
		<!-- Identity & Crucial Links Strip -->
		<section class="card framed-primary">
			<div class="card-head accent-1">
				<span class="card-head-title">
					<PixelIcon name="user" size={13} />
					<span>NIELS LEO LARSEN // BRIEFING</span>
				</span>
				<span>EL SEGUNDO, CA</span>
			</div>
			<div class="card-body hero-strip">
				<div class="identity-block">
					<h1 class="briefing-name">Niels Leo Larsen</h1>
					<p class="briefing-role">
						Systems &amp; Aerospace Engineer | Effector Systems @ CHAOS Industries | Ex-Bell Flight | B.S. Aerospace Engineering (OU)
					</p>
				</div>

				<nav class="crucial-links" aria-label="Crucial links">
					{#if isFirefoxIOS}
						<a
							href="/resume.pdf"
							target="_blank"
							rel="noopener noreferrer"
							class="action-btn primary"
						>
							<PixelIcon name="doc" size={13} />
							<span>DOWNLOAD RESUME</span>
						</a>
					{:else}
						<a href="/resume.pdf" download class="action-btn primary">
							<PixelIcon name="doc" size={13} />
							<span>DOWNLOAD RESUME</span>
						</a>
					{/if}
					<a href="mailto:leonardolarsen9605@outlook.com" class="action-btn">
						<PixelIcon name="signal" size={13} />
						<span>EMAIL</span>
					</a>
					<a
						href="https://github.com/brasilius"
						rel="me noopener noreferrer"
						target="_blank"
						class="action-btn"
					>
						<PixelIcon name="term" size={13} />
						<span>GITHUB</span>
						<PixelIcon name="arrow" size={11} />
					</a>
					<a
						href="https://www.linkedin.com/in/n-l-larsen/"
						rel="me noopener noreferrer"
						target="_blank"
						class="action-btn"
					>
						<PixelIcon name="globe" size={13} />
						<span>LINKEDIN</span>
						<PixelIcon name="arrow" size={11} />
					</a>
				</nav>
			</div>
		</section>

		<!-- Main Split: Projects + Skills (left) & Inline Resume Viewer (right) -->
		<div class="briefing-grid">
			<div class="col">
				<section class="card">
					<div class="card-head">
						<span class="card-head-title">
							<PixelIcon name="rocket" size={13} />
							<span>PROJECTS</span>
						</span>
						<span class="count-pill">{String(projects.length).padStart(2, '0')}</span>
					</div>
					<div class="card-body projects-stack">
						{#each projects as project, idx}
							<article class="rec-proj">
								<a href={`/projects/${project.slug}`} class="rec-proj-thumb-link">
									<img
										src={thumbOverrides[project.slug] ?? project.image ?? '/teamphoto.jpg'}
										alt={project.imageAlt ?? project.title}
										loading="lazy"
									/>
								</a>
								<div class="rec-proj-body">
									<div class="rec-proj-meta">
										<span class={`sticker ${idx % 2 === 0 ? 's1' : 's2'}`}>
											PRJ-{String(idx + 1).padStart(2, '0')}
										</span>
										<time datetime={project.date}>{project.date}</time>
									</div>
									<h2 class="rec-proj-title">
										<a href={`/projects/${project.slug}`}>{project.title}</a>
									</h2>
									<p class="rec-proj-desc">{project.description}</p>
									{#if project.tags?.length}
										<div class="tag-rack">
											{#each project.tags.slice(0, 5) as tag}
												<span class="sticker">{tag}</span>
											{/each}
										</div>
									{/if}
									<div class="rec-proj-actions">
										<a href={`/projects/${project.slug}`} class="action-btn">
											<span>CASE STUDY</span>
											<PixelIcon name="arrow" size={11} />
										</a>
										{#if project.link}
											<a
												href={project.link}
												target="_blank"
												rel="noopener noreferrer"
												class="action-btn"
											>
												<span>REPO</span>
												<PixelIcon name="arrow" size={11} />
											</a>
										{/if}
									</div>
								</div>
							</article>
						{/each}
					</div>
				</section>

				<section class="card">
					<div class="card-head accent-3">
						<span class="card-head-title">
							<PixelIcon name="wrench" size={13} />
							<span>CORE STACK</span>
						</span>
						<span>SKILLS</span>
					</div>
					<div class="card-body">
						<div class="tag-rack">
							{#each coreSkills as skill, i}
								<span class={`sticker ${i < 4 ? 's2' : ''}`}>{skill}</span>
							{/each}
						</div>
					</div>
				</section>
			</div>

			<section class="card framed-secondary resume-card">
				<div class="card-head accent-2">
					<span class="card-head-title">
						<PixelIcon name="doc" size={13} />
						<span>RESUME.PDF</span>
					</span>
					<div class="resume-head-actions">
						<span class="resume-status">
							{resumeStatus === 'loading' ? 'LOADING...' : resumeStatus === 'error' ? 'FALLBACK' : '1 PAGE'}
						</span>
						<a
							href="/resume.pdf"
							target="_blank"
							rel="noopener noreferrer"
							class="head-chip-link"
						>
							OPEN TAB
						</a>
					</div>
				</div>
				<div class="card-body resume-body">
					<ResumeViewer onStatusChange={(s) => (resumeStatus = s)} />
				</div>
			</section>
		</div>
	</div>
</div>

<style>
	.recruiter-wrap {
		width: 100%;
		max-width: 1200px;
		margin-inline: auto;
		padding-left: max(10px, env(safe-area-inset-left));
		padding-right: max(10px, env(safe-area-inset-right));
	}

	.recruiter-stack {
		display: grid;
		gap: 10px;
	}

	.hero-strip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14px;
		flex-wrap: wrap;
		padding: 12px 14px;
	}

	.identity-block {
		min-width: 0;
		flex: 1 1 320px;
	}

	.briefing-name {
		font-family: var(--font-head-active);
		font-size: clamp(1.3rem, 2.2vw, 1.7rem);
		line-height: 1.15;
	}

	.briefing-role {
		margin-top: 5px;
		font-family: var(--font-body-active);
		font-size: 13px;
		color: var(--ink-muted);
		line-height: 1.45;
	}

	.crucial-links {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}

	.briefing-grid {
		display: grid;
		grid-template-columns: minmax(320px, 430px) minmax(0, 1fr);
		gap: 10px;
		align-items: start;
	}

	.col {
		display: grid;
		gap: 10px;
		min-width: 0;
	}

	.projects-stack {
		display: grid;
		gap: 10px;
	}

	.rec-proj {
		border: 1.5px solid var(--hairline);
		border-radius: var(--radius-frame);
		background: var(--panel-2);
		overflow: hidden;
		transition: border-color var(--t);
	}

	.rec-proj:is(:hover, :focus-within) {
		border-color: var(--frame-accent);
	}

	.rec-proj-thumb-link {
		display: block;
		aspect-ratio: 16 / 9;
		background: #0F131A;
		border-bottom: 1px solid var(--hairline);
		overflow: hidden;
	}

	.rec-proj-thumb-link img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.rec-proj-body {
		padding: 10px;
		display: grid;
		gap: 7px;
	}

	.rec-proj-meta {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		font-size: 10px;
		color: var(--ink-faint);
	}

	.rec-proj-title {
		font-family: var(--font-body-active);
		font-size: 1rem;
		font-weight: 800;
		line-height: 1.25;
	}

	.rec-proj-title a:hover {
		color: var(--accent-1);
	}

	.rec-proj-desc {
		font-family: var(--font-body-active);
		font-size: 12.5px;
		line-height: 1.48;
		color: var(--ink-muted);
	}

	.rec-proj-actions {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
		padding-top: 6px;
		border-top: 1px solid var(--hairline);
	}

	.rec-proj-actions .action-btn {
		min-height: 32px;
		font-size: 10px;
		background: var(--panel);
	}

	.resume-head-actions {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}

	.resume-status {
		font-size: 10px;
		opacity: 0.9;
	}

	.head-chip-link {
		font-size: 10px;
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.resume-body {
		padding: 10px;
	}

	@media (max-width: 960px) {
		.briefing-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 680px) {
		.recruiter-wrap {
			padding-left: max(8px, env(safe-area-inset-left));
			padding-right: max(8px, env(safe-area-inset-right));
		}
	}

	@media (max-width: 380px) {
		.recruiter-wrap {
			padding-left: max(6px, env(safe-area-inset-left));
			padding-right: max(6px, env(safe-area-inset-right));
		}
	}
</style>
