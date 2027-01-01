<script lang="ts">
	import '@fontsource/departure-mono';
	import '../app.css';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import favicon from '$lib/assets/favicon.svg';
	import Nav from '$lib/components/Nav.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import RecruiterNav from '$lib/components/RecruiterNav.svelte';
	import RecruiterFooter from '$lib/components/RecruiterFooter.svelte';
	import IntroGate from '$lib/components/IntroGate.svelte';
	import { siteMode } from '$lib/mode.svelte';
	import { videoFocus } from '$lib/video-focus.svelte';
	import type { LayoutData } from './$types';
	import type { Snippet } from 'svelte';

	let { data, children }: { data: LayoutData; children: Snippet } = $props();

	onMount(() => {
		siteMode.init();
		return videoFocus.init();
	});

	afterNavigate(() => {
		videoFocus.sync();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="author" content="Leo" />

	<meta property="og:site_name" content="Niels Leo Larsen" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="https://nielslarsen.dev/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Hi, I'm Leo | aerospace engineer and computer enthusiast" />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="https://nielslarsen.dev/og-image.png" />
</svelte:head>

{#if siteMode.introOpen}
	<IntroGate />
{:else if siteMode.mode === 'recruiter'}
	<RecruiterNav />
	<main>
		{@render children()}
	</main>
	<RecruiterFooter />
{:else}
	<Nav searchItems={data.searchItems} />
	<main>
		{@render children()}
	</main>
	<Footer />
{/if}
