<script lang="ts">
	import PixelIcon from '$lib/components/PixelIcon.svelte';
</script>

<section class="card">
	<div class="card-head accent-3">
		<span class="card-head-title">
			<PixelIcon name="clock" size={13} />
			<span>/NOW</span>
		</span>
		<a href="/now" class="now-more">FULL LOG &gt;</a>
	</div>
	<div class="card-body">
		<table class="kv">
			<tbody>
				<tr><th>READING</th><td>The Fourth Wing</td></tr>
				<tr><th>BUILDING</th><td>Resilient radio systems</td></tr>
				<tr><th>LEARNING</th><td>SNR and Latency</td></tr>
				<tr><th>AUDIO</th><td>Hiring Eddie / The Peace</td></tr>
				<tr><th>LOC</th><td>El Segundo</td></tr>
			</tbody>
		</table>
	</div>
</section>

<style>
	.now-more {
		font-size: 10px;
		text-decoration: underline;
		text-underline-offset: 2px;
	}
</style>
