<script lang="ts">
	// Two actual poses: the hood/chest settle and the arms/tentacles shift a pixel.
	let { paused = false }: { paused?: boolean } = $props();
</script>

<svg class={[paused && 'paused']} viewBox="0 0 64 88" role="img" aria-label="Pixel Xûr, a hooded merchant with glowing eyes, gently breathing" shape-rendering="crispEdges">
	<defs>
		<g id="xur-body">
			<!-- Backpack, weathered coat, and slightly hunched stance. -->
			<path fill="var(--xur-hood-base)" d="M14 28h31v6h5v33h-5v7H13V36h1z" />
			<path fill="var(--xur-coat-mid)" d="M14 31h8v38h-9V39h-2v-4h3zm29 2h6v28h-5z" />
			<path fill="var(--xur-coat-dark)" d="M22 30h22v42H18V42h4z" />
			<path fill="var(--xur-hood-rim)" d="M19 33h5v8h-5zm21 0h5v8h-5zM19 44h4v13h-4zm20 0h4v13h-4z" />
			<path fill="var(--xur-strap)" d="M23 38h17v3H23zm-2 17h21v4H21z" />
			<path fill="var(--xur-buckle)" d="M30 55h5v4h-5z" />
			<path fill="var(--xur-coat-mid)" d="M18 60h11v16H15v-6h3zm17 0h9v11h3v5H34z" />
			<path fill="var(--xur-boots)" d="M19 75h10v6H16v-3h3zm15 0h10v3h4v3H34z" />
			<path fill="var(--xur-trim)" d="M17 63h6v2h-6zm20 2h7v2h-7z" />
			<path fill="var(--xur-strap-hi)" d="M13 38h5v3h-5zm32 2h4v3h-4z" />
		</g>
		<g id="xur-head">
			<path fill="var(--xur-hood-base)" d="M26 5h13v3h5v5h4v16h-4v6H22v-4h-5V17h3v-6h6z" />
			<path fill="var(--xur-hood-rim)" d="M26 7h12v3H26zm-5 7h5v-4h-3v4h-2v14h3V17h2v-3zm18-3h4v5h3v12h-4V17h-3z" />
			<path fill="var(--xur-coat-dark)" d="M26 10h13v5h3v15H24V16h2z" />
			<path fill="var(--xur-void)" d="M26 16h13v3h3v10H24V19h2z" />
			<path fill="var(--xur-eye-glow)" d="M26 20h4v2h-4zm10 0h4v2h-4z" />
			<path fill="var(--xur-eye-core)" d="M27 20h2v1h-2zm10 0h2v1h-2z" />
			<path fill="var(--xur-sleeve)" d="M28 25h3v9h-3zm5 0h3v12h-3zm5 0h2v8h-2z" />
			<path fill="var(--xur-trim)" d="M29 27h1v6h-1zm5 0h1v8h-1z" />
		</g>
	</defs>
	<path fill="var(--rule-strong)" d="M12 83h39v3H12z" />
	<g class="frame first">
		<use href="#xur-body" />
		<use href="#xur-head" />
		<path fill="var(--xur-sleeve)" d="M11 42h8v17h-3v5h-6V49h1zm32 1h7v17h-2v6h-6V54h1z" />
		<path fill="var(--xur-gloves)" d="M11 60h5v5h-5zm31 2h6v5h-6z" />
	</g>
	<g class="frame second">
		<use href="#xur-body" />
		<use href="#xur-head" transform="translate(0 1)" />
		<path fill="var(--xur-sleeve)" d="M11 43h8v17h-2v5h-6V50h0zm32 1h7v17h-3v6h-5V55h1z" />
		<path fill="var(--xur-gloves)" d="M12 61h5v5h-5zm30 3h5v5h-5z" />
	</g>
</svg>

<style>
	svg {
		--xur-dark: light-dark(var(--ink-primary), var(--bg-paper));
		--xur-mid: light-dark(var(--ink-muted), var(--bg-surface-2));
		--xur-light: light-dark(var(--ink-faint), var(--ink-muted));
		--xur-void: color-mix(in srgb, var(--xur-dark) 82%, #000000);
		--xur-boots: color-mix(in srgb, var(--xur-dark) 75%, var(--xur-mid));
		--xur-hood-base: color-mix(in srgb, var(--xur-dark) 62%, var(--xur-mid));
		--xur-coat-dark: color-mix(in srgb, var(--xur-dark) 40%, var(--xur-mid));
		--xur-sleeve: color-mix(in srgb, var(--xur-mid) 78%, var(--accent-violet) 22%);
		--xur-coat-mid: color-mix(in srgb, var(--xur-mid) 86%, var(--xur-light));
		--xur-hood-rim: color-mix(in srgb, var(--xur-mid) 56%, var(--xur-light));
		--xur-trim: color-mix(in srgb, var(--xur-light) 78%, var(--accent-data) 22%);
		--xur-gloves: color-mix(in srgb, var(--xur-light) 70%, var(--ink-primary) 30%);
		--xur-strap: color-mix(in srgb, var(--xur-light) 64%, var(--accent-amber) 36%);
		--xur-strap-hi: color-mix(in srgb, var(--xur-light) 48%, var(--accent-amber) 52%);
		--xur-buckle: color-mix(in srgb, var(--accent-amber) 72%, var(--ink-primary) 28%);
		--xur-eye-glow: var(--accent-amber);
		--xur-eye-core: color-mix(in srgb, var(--accent-amber) 32%, #ffffff);
		display: block;
		width: 192px;
		max-width: 100%;
		image-rendering: pixelated;
	}
	.frame { animation: idle 2.4s steps(1, end) infinite; }
	.second { animation-name: idle-second; visibility: hidden; }
	@keyframes idle { 0%, 100% { visibility: visible; } 50% { visibility: hidden; } }
	@keyframes idle-second { 0%, 100% { visibility: hidden; } 50% { visibility: visible; } }
	.paused .frame { animation-play-state: paused; }
	@media (prefers-reduced-motion: reduce) {
		.frame { animation: none; }
		.second { visibility: hidden; }
	}
</style>
