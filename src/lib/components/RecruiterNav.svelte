<script lang="ts">
	import { page } from '$app/stores';
	import { siteMode } from '$lib/mode.svelte';
	import PixelLogo from './PixelLogo.svelte';
	import PixelIcon from './PixelIcon.svelte';
	import ThemePicker from './ThemePicker.svelte';

	let isHome = $derived($page.url.pathname === '/');
</script>

<header class="recruiter-header">
	<div class="recruiter-wrap">
		<div class="recruiter-masthead">
			<div class="brand-group">
				<a href="/" class="logo-link" aria-label="Leo's Site Recruiter Briefing">
					<span class="logo-box">
						<PixelLogo animated />
					</span>
				</a>
				<span class="sticker s2 mode-pill">RECRUITER MODE</span>
			</div>

			<div class="recruiter-actions">
				{#if !isHome}
					<a href="/" class="action-btn">
						<span>&lt; BRIEFING</span>
					</a>
				{/if}
				<a href="/resume.pdf" download class="action-btn primary">
					<PixelIcon name="doc" size={13} />
					<span>RESUME.PDF</span>
				</a>
				<button
					type="button"
					class="action-btn switch-btn"
					onclick={() => siteMode.choose('normal')}
				>
					<PixelIcon name="star" size={13} />
					<span>NORMAL MODE</span>
				</button>
				<ThemePicker />
			</div>
		</div>
	</div>
</header>

<style>
	.recruiter-header {
		padding-top: calc(10px + env(safe-area-inset-top));
		padding-bottom: 10px;
	}

	.recruiter-wrap {
		width: 100%;
		max-width: 1200px;
		margin-inline: auto;
		padding-left: max(10px, env(safe-area-inset-left));
		padding-right: max(10px, env(safe-area-inset-right));
	}

	.recruiter-masthead {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		flex-wrap: wrap;
		background: var(--panel);
		border: 2px solid var(--frame-secondary);
		border-radius: var(--radius-frame);
		padding: 8px 12px;
	}

	.brand-group {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
	}

	.logo-link {
		display: inline-flex;
		align-items: center;
		min-height: 40px;
		padding: 2px;
		flex-shrink: 0;
	}

	.logo-box {
		display: block;
		width: 72px;
	}

	.mode-pill {
		letter-spacing: 0.04em;
	}

	.recruiter-actions {
		display: flex;
		align-items: center;
		gap: 6px;
		flex-wrap: wrap;
	}

	.recruiter-actions .action-btn {
		min-height: 38px;
	}

	@media (max-width: 680px) {
		.recruiter-header {
			padding-top: calc(8px + env(safe-area-inset-top));
			padding-bottom: 8px;
		}
		.recruiter-wrap {
			padding-left: max(8px, env(safe-area-inset-left));
			padding-right: max(8px, env(safe-area-inset-right));
		}
		.recruiter-masthead {
			padding: 8px 10px;
		}
		.logo-box {
			width: 58px;
		}
		.recruiter-actions {
			gap: 5px;
		}
		.recruiter-actions .action-btn {
			min-height: 34px;
			padding: 0 8px;
			font-size: 10px;
		}
	}

	@media (max-width: 380px) {
		.recruiter-wrap {
			padding-left: max(6px, env(safe-area-inset-left));
			padding-right: max(6px, env(safe-area-inset-right));
		}
		.recruiter-masthead {
			padding: 7px 8px;
		}
		.logo-box {
			width: 50px;
		}
		.recruiter-actions {
			gap: 4px;
		}
		.recruiter-actions .action-btn {
			min-height: 32px;
			padding: 0 6px;
			font-size: 9.5px;
		}
	}
</style>
