<script lang="ts">
	import { onMount } from 'svelte';
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import ResumeViewer from '$lib/components/ResumeViewer.svelte';
	import { WidgetSlot } from '$lib/widgets';

	let isFirefoxIOS = $state(false);
	let viewerStatus = $state<'loading' | 'ready' | 'error'>('loading');

	onMount(() => {
		isFirefoxIOS = /FxiOS/.test(navigator.userAgent);
	});
</script>

<svelte:head>
	<title>Resume | Leo</title>
	<meta name="description" content="Leo's resume." />
</svelte:head>

<div class="portal-wrap">
	<div class="resume-grid">
		<aside class="col">
			<section class="card framed-primary">
				<div class="card-head accent-1">
					<span class="card-head-title">
						<PixelIcon name="doc" size={13} />
						<span>RESUME.PDF</span>
					</span>
					<span>CV</span>
				</div>
				<div class="card-body" style="display:grid;gap:8px;">
					<h1 class="side-h1">Resume</h1>
					<p class="replace-me" style="font-size:12px;">Download or view inline.</p>
					{#if isFirefoxIOS}
						<a href="/resume.pdf" target="_blank" rel="noopener noreferrer" class="action-btn primary full-btn">
							<span>DOWNLOAD PDF</span>
							<PixelIcon name="arrow" size={12} />
						</a>
					{:else}
						<a href="/resume.pdf" download class="action-btn primary full-btn">
							<span>DOWNLOAD PDF</span>
							<PixelIcon name="doc" size={12} />
						</a>
					{/if}
					<a href="/resume.pdf" target="_blank" rel="noopener noreferrer" class="action-btn full-btn">
						<span>OPEN IN NEW TAB</span>
						<PixelIcon name="arrow" size={12} />
					</a>
				</div>
			</section>
			<WidgetSlot page="resume" slot="sidebar" />
		</aside>

		<section class="card framed-secondary">
			<div class="card-head accent-2">
				<span class="card-head-title">
					<PixelIcon name="doc" size={13} />
					<span>DOCUMENT VIEWER</span>
				</span>
				<span>{viewerStatus === 'loading' ? 'RENDERING...' : viewerStatus === 'error' ? 'FALLBACK' : 'READY'}</span>
			</div>
			<div class="card-body">
				<ResumeViewer onStatusChange={(s) => (viewerStatus = s)} />
			</div>
		</section>
	</div>
</div>

<style>
	.resume-grid {
		display: grid;
		grid-template-columns: 260px minmax(0, 1fr);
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
	}

	.full-btn {
		width: 100%;
		justify-content: space-between;
	}

	@media (max-width: 820px) {
		.resume-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
