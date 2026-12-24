<script lang="ts">
	import { onMount } from 'svelte';

	let {
		src = '/resume.pdf',
		onStatusChange
	}: {
		src?: string;
		onStatusChange?: (status: 'loading' | 'ready' | 'error') => void;
	} = $props();

	let pdfContainer: HTMLDivElement | undefined;
	let loading = $state(true);
	let loadError = $state(false);

	onMount(() => {
		let cancelled = false;

		async function renderPdf() {
			onStatusChange?.('loading');
			try {
				const pdfjsLib = await import('pdfjs-dist');
				pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
					'pdfjs-dist/build/pdf.worker.min.mjs',
					import.meta.url
				).href;

				const pdf = await pdfjsLib.getDocument(src).promise;
				if (cancelled || !pdfContainer) return;

				pdfContainer.innerHTML = '';
				const containerWidth = pdfContainer.clientWidth || 760;
				const dpr = Math.min(window.devicePixelRatio || 1, 2);

				for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
					if (cancelled) return;
					const page = await pdf.getPage(pageNum);
					const unscaled = page.getViewport({ scale: 1 });
					const cssScale = containerWidth / unscaled.width;
					const renderViewport = page.getViewport({ scale: cssScale * dpr });

					const canvas = document.createElement('canvas');
					canvas.width = Math.floor(renderViewport.width);
					canvas.height = Math.floor(renderViewport.height);
					canvas.style.width = '100%';
					canvas.style.height = 'auto';
					canvas.style.display = 'block';
					canvas.style.borderRadius = '2px';
					if (pageNum > 1) canvas.style.marginTop = '12px';

					pdfContainer.appendChild(canvas);
					const ctx = canvas.getContext('2d');
					if (ctx) {
						await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;
					}
				}

				if (!cancelled) {
					loading = false;
					onStatusChange?.('ready');
				}
			} catch (e) {
				if (cancelled) return;
				console.error('PDF load error:', e);
				loadError = true;
				loading = false;
				onStatusChange?.('error');
			}
		}

		renderPdf();

		return () => {
			cancelled = true;
		};
	});
</script>

{#if loading && !loadError}
	<div class="pdf-skeleton" aria-live="polite">
		<span class="sticker s2">RENDERING RESUME.PDF</span>
	</div>
{/if}

{#if loadError}
	<div class="pdf-status">
		Unable to load PDF inline.
		<a href={src} download>Download</a> or
		<a href={src} target="_blank" rel="noopener noreferrer">open in new tab</a>.
	</div>
{/if}

<div bind:this={pdfContainer} class="pdf-canvas-container"></div>

<style>
	.pdf-skeleton {
		min-height: 220px;
		display: grid;
		place-items: center;
		background: var(--panel-2);
		border: 1px dashed var(--hairline);
		border-radius: var(--radius-chip);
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
</style>
