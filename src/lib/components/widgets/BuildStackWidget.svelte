<script lang="ts">
	import PixelIcon from '$lib/components/PixelIcon.svelte';
</script>

<section class="card">
	<div class="card-head accent-2">
		<span class="card-head-title">
			<PixelIcon name="wrench" size={13} />
			<span>STUFF I LIKE BUILDING WITH</span>
		</span>
		<span>STACK</span>
	</div>
	<div class="card-body build-grid">
		<div>
			<p class="replace-me" style="margin-bottom:8px;">bits and bobs that make me productive!</p>
			<div class="tag-rack">
				<span class="sticker s1">FEA</span>
				<span class="sticker s2">CFD</span>
				<span class="sticker s3">ASTRO</span>
				<span class="sticker s4">RF / SNR</span>
				<span class="sticker">EMBEDDED</span>
				<span class="sticker s2">SVELTE 5</span>
				<span class="sticker">FEDORA</span>
			</div>
		</div>
		<table class="kv">
			<tbody>
				<tr><th>SITE</th><td>SvelteKit 2 + Svelte 5</td></tr>
				<tr><th>FONT</th><td>Departure Mono</td></tr>
				<tr><th>CONTENT</th><td>mdsvex + TypeScript</td></tr>
				<tr><th>HOST</th><td>nielslarsen.dev</td></tr>
			</tbody>
		</table>
	</div>
</section>

<style>
	.build-grid {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		gap: 12px;
		align-items: start;
	}

	@media (max-width: 680px) {
		.build-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
