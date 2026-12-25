<script lang="ts">
	import PixelIcon from '$lib/components/PixelIcon.svelte';
</script>

<section class="card">
	<div class="card-head">
		<span class="card-head-title">
			<PixelIcon name="signal" size={13} />
			<span>SOCIALS</span>
		</span>
		<span>LINKS</span>
	</div>
	<div class="card-body socials-stack">
		<p class="replace-me" style="font-size:11px;">follow me!</p>
		<a
			class="action-btn full-btn"
			href="https://www.instagram.com/leoo.dev/"
			rel="me noopener noreferrer"
			target="_blank"
		>
			<span>Instagram @leoo.dev</span>
			<PixelIcon name="arrow" size={12} />
		</a>
		<a
			class="action-btn full-btn"
			href="https://github.com/brasilius"
			rel="me noopener noreferrer"
			target="_blank"
		>
			<span>GitHub /Brasilius</span>
			<PixelIcon name="arrow" size={12} />
		</a>
	</div>
</section>

<style>
	.socials-stack {
		display: grid;
		gap: 6px;
	}
	.full-btn {
		width: 100%;
		justify-content: space-between;
	}
</style>
