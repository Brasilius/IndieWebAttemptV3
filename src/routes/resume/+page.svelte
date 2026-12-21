<script lang="ts">
	import { onMount } from 'svelte';
	import PixelIcon from '$lib/components/PixelIcon.svelte';

	let isFirefoxIOS = $state(false);
	let pdfContainer: HTMLDivElement | undefined;
	let loading = $state(true);
	let loadError = $state(false);

	onMount(async () => {
		isFirefoxIOS = /FxiOS/.test(navigator.userAgent);

		try {
			const pdfjsLib = await import('pdfjs-dist');
			pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
				'pdfjs-dist/build/pdf.worker.min.mjs',
				import.meta.url
			).href;

			const pdf = await pdfjsLib.getDocument('/resume.pdf').promise;
			if (!pdfContainer) return;
			const containerWidth = pdfContainer.clientWidth || 800;

			for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
				const page = await pdf.getPage(pageNum);
				const unscaled = page.getViewport({ scale: 1 });
				const scale = containerWidth / unscaled.width;
				const viewport = page.getViewport({ scale });

				const canvas = document.createElement('canvas');
				canvas.width = viewport.width;
				canvas.height = viewport.height;
				canvas.style.width = '100%';
				canvas.style.height = 'auto';
				canvas.style.display = 'block';
				if (pageNum > 1) canvas.style.marginTop = '12px';

				pdfContainer.appendChild(canvas);
				const ctx = canvas.getContext('2d');
				if (ctx) {
					await page.render({ canvasContext: ctx, viewport, canvas }).promise;
				}
			}

			loading = false;
		} catch (e) {
			console.error('PDF load error:', e);
			loadError = true;
			loading = false;
		}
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
		</aside>

		<section class="card framed-secondary">
			<div class="card-head accent-2">
				<span class="card-head-title">
					<PixelIcon name="doc" size={13} />
					<span>DOCUMENT VIEWER</span>
				</span>
				<span>{loading ? 'RENDERING...' : loadError ? 'FALLBACK' : 'READY'}</span>
			</div>
			<div class="card-body">
				{#if loadError}
					<div class="pdf-status">
						Unable to load PDF inline.
						<a href="/resume.pdf" download>Download</a> or
						<a href="/resume.pdf" target="_blank" rel="noopener noreferrer">open in new tab</a>.
					</div>
				{/if}
				<div bind:this={pdfContainer} class="pdf-canvas-container"></div>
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

	.pdf-status {
		padding: 2rem;
		color: var(--ink-muted);
		text-align: center;
	}
	.pdf-status a {
		color: var(--accent-1);
		text-decoration: underline;
	}
	.pdf-canvas-container {
		width: 100%;
	}

	@media (max-width: 820px) {
		.resume-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
