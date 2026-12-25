<script lang="ts">
	import PixelIcon from '$lib/components/PixelIcon.svelte';

	let {
		tags = []
	}: {
		tags?: string[];
	} = $props();
</script>

<section class="card">
	<div class="card-head accent-3">
		<span class="card-head-title">
			<PixelIcon name="tag" size={13} />
			<span>TOPIC TAGS</span>
		</span>
		<span>FILTER</span>
	</div>
	<div class="card-body">
		<div class="tag-rack">
			{#each tags as tag, i}
				<a
					href={`/search?q=${encodeURIComponent(tag)}`}
					class={`sticker ${['s1 tilt-l', 's2 tilt-r', 's3', 's4 tilt-l', ''][i % 5]}`}
				>
					{tag}
				</a>
			{/each}
		</div>
	</div>
</section>
