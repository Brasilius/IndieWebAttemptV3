<script lang="ts">
	import { siteMode } from '$lib/mode.svelte';

	const year = new Date().getFullYear();
</script>

<footer class="recruiter-footer">
	<div class="recruiter-wrap">
		<div class="footer-card card">
			<div class="footer-inner">
				<div class="left">
					<span>&copy; {year} Niels Leo Larsen</span>
					<span aria-hidden="true">/</span>
					<span>Recruiter Mode</span>
				</div>

				<div class="footer-links">
					<a href="mailto:leonardolarsen9605@outlook.com">email</a>
					<a href="https://github.com/brasilius" rel="me noopener noreferrer" target="_blank">github</a>
					<a href="https://www.linkedin.com/in/n-l-larsen/" rel="me noopener noreferrer" target="_blank">linkedin</a>
					<button type="button" class="text-btn" onclick={() => siteMode.choose('normal')}>
						normal mode
					</button>
					<button type="button" class="text-btn" onclick={() => siteMode.replayIntro()}>
						replay intro
					</button>
				</div>
			</div>
		</div>
	</div>
</footer>

<style>
	.recruiter-footer {
		padding-bottom: calc(12px + env(safe-area-inset-bottom));
	}

	.recruiter-wrap {
		width: 100%;
		max-width: 1200px;
		margin-inline: auto;
		padding-left: max(10px, env(safe-area-inset-left));
		padding-right: max(10px, env(safe-area-inset-right));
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
		font-size: 11px;
		color: var(--ink-muted);
	}

	.left {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.footer-links {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 12px;
		text-transform: uppercase;
	}

	.footer-links a:hover,
	.text-btn:hover {
		color: var(--accent-1);
	}

	.text-btn {
		text-transform: uppercase;
		color: var(--ink-muted);
	}

	@media (max-width: 680px) {
		.recruiter-wrap {
			padding-left: max(8px, env(safe-area-inset-left));
			padding-right: max(8px, env(safe-area-inset-right));
		}
	}

	@media (max-width: 380px) {
		.recruiter-wrap {
			padding-left: max(6px, env(safe-area-inset-left));
			padding-right: max(6px, env(safe-area-inset-right));
		}
	}
</style>
