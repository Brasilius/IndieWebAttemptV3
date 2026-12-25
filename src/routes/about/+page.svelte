<script lang="ts">
	import pfpbanner from '$lib/assets/pfpbanner1.jpg';
	import PixelIcon from '$lib/components/PixelIcon.svelte';
	import { WidgetSlot } from '$lib/widgets';

	const links = [
		{ href: 'https://github.com/brasilius', label: '/github', rel: 'me noopener noreferrer' },
		{ href: 'https://www.instagram.com/leoo.dev/', label: '/instagram', rel: 'me noopener noreferrer' },
		{ href: 'mailto:leonardolarsen9605@outlook.com', label: '/email', rel: '' }
	];
</script>

<svelte:head>
	<title>About | Leo</title>
	<meta name="description" content="A bit about me." />
</svelte:head>

<div class="portal-wrap">
	<div class="about-grid">
		<!-- IndieWeb h-card -->
		<aside class="col">
			<section class="card framed-primary h-card">
				<div class="card-head accent-1">
					<span class="card-head-title">
						<PixelIcon name="user" size={13} />
						<span>ID CARD</span>
					</span>
					<span>LEO</span>
				</div>
				<div class="card-body">
					<img class="avatar u-photo" src={pfpbanner} alt="Leo" />
					<p class="p-name name">Leo</p>
					<p class="p-note tagline">making things fly!</p>
					<a class="u-url u-uid" href="https://nielslarsen.dev" rel="me" hidden>nielslarsen.dev</a>

					<ul class="dir-list" role="list">
						{#each links as link}
							<li>
								<a
									href={link.href}
									rel={link.rel}
									target={link.href.startsWith('http') ? '_blank' : undefined}
								>
									<span>{link.label}</span>
									<PixelIcon name="arrow" size={11} />
								</a>
							</li>
						{/each}
					</ul>
				</div>
			</section>
			<WidgetSlot page="about" slot="left" />
		</aside>

		<!-- Bio -->
		<article class="card bio-sheet">
			<div class="card-head">
				<span class="card-head-title">
					<PixelIcon name="doc" size={13} />
					<span>ABOUT // BIO</span>
				</span>
				<span>EL SEGUNDO</span>
			</div>
			<div class="card-body prose" style="padding:18px 22px;">
				<h1 class="bio-h1">About</h1>
				<p>
					Hi - I'm Leo. I'm an aerospace engineer and computer scientist working out of El Segundo,
					California. I have a passion for making systems talk to one another, and innovative
					solutions!
				</p>

				<p>No longer looking for opportunities, but I'm always eager to talk tech or rockets!</p>

				<h2>What I'm into</h2>
				<ul>
					<li>Building wireless telemetry systems (still)</li>
					<li>THE FINALS, Easy Delivery Co., Megabonk, and Helldivers 2</li>
					<li>Mechanical keyboards and Linux ricing</li>
					<li>I've been super into Mr. and Mrs. Smith lately!</li>
				</ul>

				<h2>This site</h2>
				<p>
					Built with <a href="https://kit.svelte.dev" rel="noopener noreferrer" target="_blank">SvelteKit</a>,
					<a href="https://mdsvex.pngwn.io" rel="noopener noreferrer" target="_blank">mdsvex</a>, and
					<a href="https://bits-ui.com" rel="noopener noreferrer" target="_blank">Bits UI</a>. Posts are
					written in Markdown. Source is on
					<a href="https://github.com/Brasilius/IndieWebAttemptV3" rel="noopener noreferrer" target="_blank">GitHub</a>.
				</p>
			</div>
		</article>

		<!-- Right flank widget so zero space is wasted -->
		<aside class="col">
			<WidgetSlot page="about" slot="right" />
		</aside>
	</div>
</div>

<style>
	.about-grid {
		display: grid;
		grid-template-columns: 235px minmax(0, 1fr) 270px;
		gap: 10px;
		align-items: start;
	}

	.col {
		display: grid;
		gap: 10px;
		min-width: 0;
	}

	.avatar {
		width: 100%;
		border-radius: var(--radius-chip);
		border: 1px solid var(--hairline);
		margin-bottom: 10px;
		object-fit: cover;
	}

	.name {
		font-family: var(--font-head-active);
		font-size: 1.15rem;
	}

	.tagline {
		font-size: 11px;
		color: var(--ink-muted);
		margin-bottom: 10px;
	}

	.bio-h1 {
		font-family: var(--font-head-active);
		font-size: 1.75rem;
		margin-bottom: 14px;
	}

	@media (max-width: 1020px) {
		.about-grid {
			grid-template-columns: 220px minmax(0, 1fr);
		}
		.about-grid > aside:last-child {
			grid-column: 1 / -1;
		}
	}

	@media (max-width: 680px) {
		.about-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
