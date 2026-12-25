<script lang="ts">
	import PixelIcon from '$lib/components/PixelIcon.svelte';

	let {
		projectCount = 0,
		postCount = 0
	}: {
		projectCount?: number;
		postCount?: number;
	} = $props();
</script>

<section class="card">
	<div class="card-head">
		<span class="card-head-title">
			<PixelIcon name="folder" size={13} />
			<span>DIRECTORY</span>
		</span>
		<span>07</span>
	</div>
	<div class="card-body" style="padding:4px 8px;">
		<ul class="dir-list">
			<li>
				<a href="/projects">
					<span class="card-head-title"><PixelIcon name="rocket" size={12} /> /projects</span>
					<span class="count-pill">{String(projectCount).padStart(2, '0')}</span>
				</a>
			</li>
			<li>
				<a href="/blog">
					<span class="card-head-title"><PixelIcon name="book" size={12} /> /blog</span>
					<span class="count-pill">{String(postCount).padStart(2, '0')}</span>
				</a>
			</li>
			<li>
				<a href="/games">
					<span class="card-head-title"><PixelIcon name="gamepad" size={12} /> /games</span>
					<span class="count-pill">HUB</span>
				</a>
			</li>
			<li>
				<a href="/now">
					<span class="card-head-title"><PixelIcon name="clock" size={12} /> /now</span>
					<span class="count-pill">LOG</span>
				</a>
			</li>
			<li>
				<a href="/resume">
					<span class="card-head-title"><PixelIcon name="doc" size={12} /> /resume</span>
					<span class="count-pill">PDF</span>
				</a>
			</li>
			<li>
				<a href="/about">
					<span class="card-head-title"><PixelIcon name="user" size={12} /> /about</span>
					<span class="count-pill">BIO</span>
				</a>
			</li>
			<li>
				<a href="/search">
					<span class="card-head-title"><PixelIcon name="search" size={12} /> /search</span>
					<span class="count-pill">ALL</span>
				</a>
			</li>
		</ul>
	</div>
</section>
