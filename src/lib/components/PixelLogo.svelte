<script lang="ts">
	let { animated = true }: { animated?: boolean } = $props();
	const letters = [
		['11000', '11000', '11000', '11000', '11000', '11111', '11111'],
		['11111', '11111', '11000', '11110', '11000', '11111', '11111'],
		['01110', '11011', '11011', '11011', '11011', '11011', '01110']
	];
</script>

<svg class={[animated && 'animated']} viewBox="0 0 190 74" shape-rendering="crispEdges" aria-hidden="true">
	{#each letters as letter, l}
		<g class="logo-letter" style={`--letter-delay: ${l * 0.12}s`}>
			{#each letter as row, y}
				{#each [...row] as cell, x}
					{#if cell === '1'}
						<rect
							class="logo-pixel"
							x={l * 60 + x * 10}
							y={y * 10}
							width="10"
							height="10"
							style={`--delay: ${-(x + y + l) * 0.19}s`}
						/>
					{/if}
				{/each}
			{/each}
		</g>
	{/each}
	<rect class="logo-dot" x="180" y="60" width="10" height="10" />
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	.logo-pixel {
		fill: var(--accent-1);
	}
	.logo-dot {
		fill: var(--accent-2);
	}
	.animated .logo-pixel {
		animation: phosphor 6s steps(1) infinite;
		animation-delay: var(--delay);
	}
	:global(a:focus-visible) .logo-letter {
		animation: pixel-hop 1.4s steps(6, end) infinite;
		animation-delay: var(--letter-delay);
	}
	:global(a:focus-visible) .logo-dot {
		animation: dot-hop 1.4s steps(4, end) infinite;
	}
	@media (hover: hover) {
		:global(a:hover) .logo-letter {
			animation: pixel-hop 1.4s steps(6, end) infinite;
			animation-delay: var(--letter-delay);
		}
		:global(a:hover) .logo-dot {
			animation: dot-hop 1.4s steps(4, end) infinite;
		}
	}
	@keyframes pixel-hop {
		0%, 65%, 100% { transform: translateY(0); }
		25% { transform: translateY(-7px); }
		45% { transform: translateY(2px); }
	}
	@keyframes dot-hop {
		0%, 65%, 100% { transform: translateY(0); }
		35% { transform: translateY(-9px); }
		50% { transform: translateY(2px); }
	}
	@keyframes phosphor {
		0%, 86%, 100% { fill: var(--accent-1); }
		88%, 92% { fill: var(--accent-4); }
		94%, 97% { fill: var(--accent-2); }
	}
	@media (prefers-reduced-motion: reduce) {
		svg .logo-pixel,
		svg .logo-letter,
		svg .logo-dot {
			animation: none !important;
		}
	}
</style>
