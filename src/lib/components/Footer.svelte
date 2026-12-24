<script lang="ts">
	import { siteMode } from '$lib/mode.svelte';

	const year = new Date().getFullYear();

	const socials = [
		{ href: 'https://github.com/brasilius', label: 'github', rel: 'me noopener noreferrer' },
		{ href: 'https://www.instagram.com/leoo.dev/', label: 'instagram', rel: 'me noopener noreferrer' }
	];
</script>

<footer class="portal-footer">
	<div class="portal-wrap">
		<div class="footer-card card">
			<!-- IndieWeb h-card (hidden, for parsers) -->
			<div class="h-card" hidden>
				<a class="u-url u-uid" href="https://nielslarsen.dev" rel="me">nielslarsen.dev</a>
				<span class="p-name">Leo</span>
				<span class="p-note">A personal site on the IndieWeb.</span>
			</div>

			<div class="footer-inner">
				<div class="left">
					<span class="copy">&copy; {year} Leo</span>
					<span class="sep" aria-hidden="true">/</span>
					<a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" rel="noopener noreferrer" target="_blank">
						Yipee!
					</a>
				</div>

				<div class="badges">
					<a class="sticker" href="https://indieweb.org" rel="noopener noreferrer" target="_blank">IndieWeb</a>
					<a class="sticker" href="https://microformats.org" rel="noopener noreferrer" target="_blank">microformats</a>
					<a class="sticker" href="/sitemap.xml">sitemap</a>
					<button type="button" class="sticker" onclick={() => siteMode.replayIntro()}>intro</button>
				</div>

				<nav class="socials" aria-label="Social links">
					{#each socials as s}
						<a href={s.href} rel={s.rel} target="_blank">{s.label}</a>
					{/each}
				</nav>
			</div>
		</div>
	</div>
</footer>

<style>
	.portal-footer {
		padding-bottom: calc(12px + env(safe-area-inset-bottom));
	}

	.footer-card {
		padding: 10px 12px;
	}

	.footer-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 10px;
	}

	.left {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 11px;
		color: var(--ink-muted);
	}

	.left a:hover,
	.socials a:hover {
		color: var(--accent-1);
	}

	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
	}
	.badges a:hover,
	.badges button:hover {
		background: var(--accent-3);
		color: var(--on-accent-3);
	}

	.socials {
		display: flex;
		gap: 10px;
		font-size: 11px;
		text-transform: uppercase;
		color: var(--ink-muted);
	}
</style>
