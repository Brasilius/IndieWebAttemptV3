<script lang="ts">
	import PixelIcon from '$lib/components/PixelIcon.svelte';
</script>

<section class="card">
	<div class="card-head">
		<span class="card-head-title">
			<PixelIcon name="term" size={13} />
			<span>DAILY RIG</span>
		</span>
		<span>SPEC</span>
	</div>
	<div class="card-body">
		<table class="kv">
			<tbody>
				<tr><th>LAPTOP</th><td>Framework 13 / Fedora</td></tr>
				<tr><th>DESKTOP</th><td>7800X3D + RX 9070 XT</td></tr>
				<tr><th>BOARD</th><td>HHKB Studio Snow</td></tr>
				<tr><th>TOOLS</th><td><a href="/blog/tools-i-use" class="inline-link">full setup &gt;</a></td></tr>
			</tbody>
		</table>
	</div>
</section>

<style>
	.inline-link {
		color: var(--accent-1);
		font-weight: 700;
	}
</style>
