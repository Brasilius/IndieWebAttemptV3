<script lang="ts">
	import { Tabs } from 'bits-ui';
	import { getMediaPolicy } from '$lib/media-policy';
	import { siteMode } from '$lib/mode.svelte';
	import { videoFocus } from '$lib/video-focus.svelte';
	import RecruiterView from '$lib/components/RecruiterView.svelte';
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import { WidgetSlot } from '$lib/widgets';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	type FeedCat = 'all' | 'projects' | 'writing' | 'gear' | 'games';

	interface FeedItem {
		cat: Exclude<FeedCat, 'all'>;
		badge: string;
		badgeClass: string;
		title: string;
		href: string;
		date: string;
	}

	const PAGE_SIZE = 6;
	const MAX_HOME_PROJECTS = 4;

	let activeTab = $state<FeedCat>('all');
	let currentPage = $state(0);
	let staticVideoMode = $state(false);
	let heroVideoEl = $state<HTMLVideoElement | undefined>();

	function shortDate(d: string) {
		const dt = new Date(d);
		if (Number.isNaN(dt.getTime())) return d;
		const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
		const dd = String(dt.getUTCDate()).padStart(2, '0');
		return `${mm}-${dd}`;
	}

	let feedItems = $derived.by<FeedItem[]>(() => {
		const postItems: FeedItem[] = data.posts.map((post, idx) => {
			const isGear = post.tags?.some((t) => ['tools', 'setup'].includes(t.toLowerCase()));
			return {
				cat: isGear ? 'gear' : 'writing',
				badge: idx === 0 ? 'NEW' : isGear ? 'GEAR' : 'BLOG',
				badgeClass: idx === 0 ? 's1' : isGear ? 's4' : 's3',
				title: post.title,
				href: `/blog/${post.slug}`,
				date: shortDate(post.date)
			};
		});

		const projectItems: FeedItem[] = data.projects.map((project) => ({
			cat: 'projects',
			badge: 'PROJ',
			badgeClass: 's2',
			title: project.title,
			href: `/projects/${project.slug}`,
			date: shortDate(project.date)
		}));

		const gamesItem: FeedItem = {
			cat: 'games',
			badge: 'GAME',
			badgeClass: 's1',
			title: 'Games Hub: THE FINALS, Easy Delivery Co., Megabonk & Legacy D2 Wordle',
			href: '/games',
			date: 'HUB'
		};

		return [...postItems, ...projectItems, gamesItem];
	});

	let filteredFeed = $derived(
		activeTab === 'all' ? feedItems : feedItems.filter((item) => item.cat === activeTab)
	);

	let totalPages = $derived(Math.max(1, Math.ceil(filteredFeed.length / PAGE_SIZE)));

	let pagedFeed = $derived.by(() => {
		const safePage = Math.min(currentPage, totalPages - 1);
		const start = safePage * PAGE_SIZE;
		return filteredFeed.slice(start, start + PAGE_SIZE);
	});

	let pageRangeLabel = $derived.by(() => {
		if (filteredFeed.length === 0) return 'No entries in tab';
		const safePage = Math.min(currentPage, totalPages - 1);
		const start = safePage * PAGE_SIZE + 1;
		const end = Math.min(filteredFeed.length, (safePage + 1) * PAGE_SIZE);
		return `Showing ${start}-${end} of ${filteredFeed.length}`;
	});

	let homeProjects = $derived(data.projects.slice(0, MAX_HOME_PROJECTS));

	const thumbOverrides: Record<string, string> = {
		'boomer-rocket-team': '/payloadCAD.png',
		'svelte-portfolio': '/Framework.jpg'
	};

	$effect(() => {
		if (!siteMode.ready || siteMode.introOpen || siteMode.mode !== 'normal') return;

		const { slowConnection, reducedMotion } = getMediaPolicy();
		if (reducedMotion || slowConnection) {
			staticVideoMode = true;
			heroVideoEl?.pause();
			return;
		}

		if (!videoFocus.focused) {
			heroVideoEl?.pause();
			return;
		}

		if (staticVideoMode) return;

		const attempt = heroVideoEl?.play();
		if (attempt && typeof attempt.catch === 'function') {
			attempt.catch((err: unknown) => {
				if (err instanceof DOMException && err.name === 'AbortError') return;
				if (!videoFocus.focused) return;
				staticVideoMode = true;
			});
		}
	});
</script>

<svelte:head>
	<title>{siteMode.mode === 'recruiter' ? 'Leo | Recruiter Briefing' : 'Leo | making things fly!'}</title>
	<meta name="description" content="Personal site and digital garden." />
	<meta property="og:title" content="Leo | making things fly!" />
	<meta property="og:description" content="Aerospace engineer by trade, computer enthusiast by passion." />
	<meta property="og:url" content="https://nielslarsen.dev/" />
</svelte:head>

{#if siteMode.mode === 'recruiter'}
	<RecruiterView projects={data.projects} />
{:else}
<div class="portal-wrap">
	<div class="portal-grid">
		<!-- LEFT RAIL: Universal Widget Slot (configured in $lib/widgets/config.ts) -->
		<aside class="col col-left">
			<WidgetSlot page="home" slot="left" />
		</aside>

		<!-- CENTER RAIL: Tabbed Portal Feed + Rocket Launch Hero + Active Projects + Stuff I Like Building With -->
		<div class="col">
			<section class="card framed-primary">
				<Tabs.Root
					value={activeTab}
					onValueChange={(v) => {
						activeTab = v as FeedCat;
						currentPage = 0;
					}}
				>
					<Tabs.List class="portal-tabs">
						<Tabs.Trigger value="all" class="portal-tab">ALL</Tabs.Trigger>
						<Tabs.Trigger value="projects" class="portal-tab">PROJECTS</Tabs.Trigger>
						<Tabs.Trigger value="writing" class="portal-tab">WRITING</Tabs.Trigger>
						<Tabs.Trigger value="gear" class="portal-tab">GEAR</Tabs.Trigger>
						<Tabs.Trigger value="games" class="portal-tab">GAMES</Tabs.Trigger>
					</Tabs.List>

					<div class="feed-split">
						<!-- Featured Rocket Launch Video Hero -->
						<article class="hero-media-card">
							<a
								href="/projects/boomer-rocket-team"
								class="hero-card-link"
								aria-label="Open NASA USLI Challenge 2025-2026 project"
							>
								<div class={['hero-video-stage', staticVideoMode && 'static-mode']}>
									<video
										bind:this={heroVideoEl}
										muted
										autoplay={videoFocus.focused && !staticVideoMode}
										loop
										playsinline
										preload="metadata"
										poster="/teamphoto.jpg"
										data-video-disabled={staticVideoMode ? 'true' : undefined}
										onerror={() => {
											staticVideoMode = true;
										}}
									>
										<source src="/videos/LVFullLaunch(trim).mp4" type="video/mp4" />
									</video>
									<img
										class="hero-poster"
										src="/teamphoto.jpg"
										alt="NASA USLI rocket launch team static poster"
									/>
								</div>
								<div class="hero-caption">
									<div>
										<span class="sticker s3">FEATURED LAUNCH</span>
										<h1 class="hero-title">NASA USLI Challenge 2025-2026</h1>
										<p class="replace-me" style="margin-top:4px;font-size:12px;">we are go for liftoff.</p>
									</div>
									<div class="hero-foot">
										<span>C++ / PYTHON / CFD / FEA</span>
										<span class="sticker s1 hero-open">
											<span>OPEN</span>
											<PixelIcon name="arrow" size={10} />
										</span>
									</div>
								</div>
							</a>
						</article>

						<!-- Capped / Paginated Yahoo JP Topic Feed -->
						<div class="topic-col">
							<ul class="topic-list">
								{#each pagedFeed as item}
									<li>
										<span class={`sticker ${item.badgeClass}`}>{item.badge}</span>
										<a href={item.href} class="topic-title">{item.title}</a>
										<span class="topic-date">{item.date}</span>
									</li>
								{/each}
							</ul>

							<div class="feed-pager">
								<span>{pageRangeLabel}</span>
								<div class="pager-btns">
									<button
										type="button"
										class="pager-btn"
										disabled={currentPage <= 0}
										onclick={() => (currentPage = Math.max(0, currentPage - 1))}
									>
										&lt; PREV
									</button>
									<button
										type="button"
										class="pager-btn"
										disabled={currentPage >= totalPages - 1}
										onclick={() => (currentPage = Math.min(totalPages - 1, currentPage + 1))}
									>
										NEXT &gt;
									</button>
								</div>
							</div>
						</div>
					</div>
				</Tabs.Root>
			</section>

			<!-- Center Mid Universal Widget Slot -->
			<WidgetSlot page="home" slot="centerMid" />

			<!-- Active Projects -->
			<section class="card">
				<div class="card-head">
					<span class="card-head-title">
						<PixelIcon name="rocket" size={13} />
						<span>ACTIVE PROJECTS</span>
					</span>
					<a href="/projects" class="head-link">ALL PROJECTS ({data.projects.length}) &gt;</a>
				</div>
				<div class="card-body">
					<div class="proj-grid">
						{#each homeProjects as project, idx}
							<article class="proj-card">
								<a href={`/projects/${project.slug}`} class="proj-card-link">
									<div class="proj-thumb">
										<img
											src={thumbOverrides[project.slug] ?? project.image ?? '/teamphoto.jpg'}
											alt={project.imageAlt ?? project.title}
											loading="lazy"
										/>
									</div>
									<div class="proj-body">
										<div class="proj-top">
											<span class={`sticker ${idx % 2 === 0 ? 's1' : 's2'}`}>
												PRJ-{String(idx + 1).padStart(2, '0')}
											</span>
											<span>{project.date}</span>
										</div>
										<h2 class="proj-title">{project.title}</h2>
										<p class="proj-desc">{project.description}</p>
										{#if project.tags?.length}
											<div class="tag-rack" style="margin-top:auto;">
												{#each project.tags.slice(0, 4) as tag}
													<span class="sticker">{tag}</span>
												{/each}
											</div>
										{/if}
									</div>
								</a>
							</article>
						{/each}
					</div>
				</div>
			</section>

			<!-- Center Bottom Universal Widget Slot -->
			<WidgetSlot page="home" slot="centerBottom" />
		</div>

		<!-- RIGHT RAIL: Universal Widget Slot (configured in $lib/widgets/config.ts) -->
		<aside class="col">
			<WidgetSlot page="home" slot="right" />
		</aside>
	</div>
</div>
{/if}

<style>
	.portal-grid {
		display: grid;
		grid-template-columns: 230px minmax(0, 1fr) 320px;
		gap: 10px;
		align-items: start;
	}

	.col {
		display: grid;
		gap: 10px;
		min-width: 0;
	}

	.head-link {
		color: var(--accent-1);
	}

	/* Bits UI Tabs Styling */
	:global(.portal-tabs) {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		background: var(--panel-2);
		border-bottom: 1px solid var(--hairline);
	}
	:global(.portal-tab) {
		min-height: 38px;
		padding: 6px 4px;
		font-size: 11px;
		font-weight: 700;
		text-transform: uppercase;
		text-align: center;
		border-right: 1px solid var(--hairline);
		color: var(--ink-muted);
	}
	:global(.portal-tab:last-child) {
		border-right: none;
	}
	:global(.portal-tab:hover) {
		background: var(--panel-hover);
		color: var(--ink);
	}
	:global(.portal-tab[data-state='active']) {
		background: var(--accent-1);
		color: var(--on-accent-1);
	}

	.feed-split {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
		gap: 10px;
		padding: 10px;
		align-items: stretch;
	}

	/* Hero Video Card */
	.hero-media-card {
		border: 2px solid var(--frame-accent);
		border-radius: var(--radius-frame);
		overflow: hidden;
		background: var(--panel-2);
		display: flex;
		flex-direction: column;
		min-width: 0;
		transition: border-color var(--t);
	}
	.hero-media-card:is(:hover, :focus-within) {
		border-color: var(--frame-secondary);
	}

	.hero-card-link {
		display: flex;
		flex-direction: column;
		height: 100%;
		color: inherit;
	}
	.hero-card-link:is(:hover, :focus-visible) .hero-title {
		color: var(--accent-1);
	}
	.hero-card-link:is(:hover, :focus-visible) .hero-open {
		background: var(--accent-2);
		color: var(--on-accent-2);
	}

	.hero-video-stage {
		position: relative;
		aspect-ratio: 16 / 10;
		background: #0C0E13;
		overflow: hidden;
	}
	.hero-video-stage video,
	.hero-video-stage img.hero-poster {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.hero-video-stage img.hero-poster {
		display: none;
	}
	.hero-video-stage.static-mode video {
		display: none;
	}
	.hero-video-stage.static-mode img.hero-poster {
		display: block;
	}

	.hero-caption {
		padding: 9px 10px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		flex: 1;
		justify-content: space-between;
	}

	.hero-title {
		font-family: var(--font-head-active);
		font-size: 16px;
		line-height: 1.18;
		margin-top: 6px;
		overflow-wrap: anywhere;
	}

	.hero-foot {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 6px;
		padding-top: 6px;
		border-top: 1px solid var(--hairline);
		font-size: 10px;
	}

	/* Paginated Topic List */
	.topic-col {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		min-width: 0;
	}
	.topic-list {
		list-style: none;
	}
	.topic-list li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: 7px;
		align-items: baseline;
		padding: 7px 5px;
		border-bottom: 1px solid var(--hairline);
		font-size: 12px;
	}
	.topic-list li:hover {
		background: var(--panel-hover);
	}
	.topic-title {
		font-weight: 700;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.topic-date {
		color: var(--ink-faint);
		font-size: 10px;
		white-space: nowrap;
	}

	.feed-pager {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 8px;
		padding-top: 8px;
		font-size: 11px;
		color: var(--ink-muted);
	}
	.pager-btns {
		display: flex;
		gap: 4px;
	}
	.pager-btn {
		padding: 3px 8px;
		background: var(--panel-2);
		border-radius: var(--radius-chip);
		font-size: 10px;
		font-weight: 700;
	}
	.pager-btn:hover:not(:disabled) {
		background: var(--accent-2);
		color: var(--on-accent-2);
	}
	.pager-btn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
	}

	/* Projects Grid */
	.proj-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}
	.proj-card {
		background: var(--panel-2);
		border: 1.5px solid var(--hairline);
		border-radius: var(--radius-frame);
		overflow: hidden;
		min-width: 0;
	}
	.proj-card:hover {
		border-color: var(--frame-accent);
	}
	.proj-card-link {
		display: flex;
		flex-direction: column;
		height: 100%;
	}
	.proj-thumb {
		aspect-ratio: 16 / 8;
		background: #0F131A;
		overflow: hidden;
		border-bottom: 1px solid var(--hairline);
	}
	.proj-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.proj-body {
		padding: 9px;
		display: flex;
		flex-direction: column;
		gap: 6px;
		flex: 1;
	}
	.proj-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 10px;
		color: var(--ink-muted);
	}
	.proj-title {
		font-family: var(--font-body-active);
		font-weight: 800;
		font-size: 15px;
		line-height: 1.22;
		overflow-wrap: anywhere;
	}
	.proj-desc {
		font-size: 12px;
		color: var(--ink-muted);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	/* Responsive Breakpoints (Desktop -> Unfolded Foldables -> Phones -> Folded Cover Screens) */
	@media (max-width: 1080px) {
		.portal-grid {
			grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.9fr);
		}
		.portal-grid > .col-left {
			grid-column: 1 / -1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			order: 3;
		}
		.feed-split {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 680px) {
		.portal-grid {
			grid-template-columns: 1fr;
		}
		.portal-grid > .col-left {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.proj-grid {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 520px) {
		.portal-grid > .col-left {
			grid-template-columns: 1fr;
		}
		:global(.portal-tab) {
			min-height: 36px;
			font-size: 10px;
			padding: 6px 2px;
		}
	}

	@media (max-width: 380px) {
		:global(.portal-tab) {
			font-size: 9px;
			padding: 5px 2px;
		}
		.feed-split {
			padding: 8px;
		}
		.hero-title {
			font-size: 14px;
		}
	}
</style>
