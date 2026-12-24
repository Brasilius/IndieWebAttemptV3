<script lang="ts">
	import { onMount } from 'svelte';
	import PixelIcon from './PixelIcon.svelte';
	import type { CityWeather } from '$lib/world-types';

	const fallbackCities: CityWeather[] = [
		{ id: 'stockholm', city: 'Stockholm', code: 'SE', timeZone: 'Europe/Stockholm', tempC: null, condition: 'Loading', icon: 'cloud', provider: 'SMHI' },
		{ id: 'sao-paulo', city: 'Sao Paulo', code: 'BR', timeZone: 'America/Sao_Paulo', tempC: null, condition: 'Loading', icon: 'cloud', provider: 'Open-Meteo' },
		{ id: 'el-segundo', city: 'El Segundo', code: 'CA', timeZone: 'America/Los_Angeles', tempC: null, condition: 'Loading', icon: 'sun', provider: 'Open-Meteo' }
	];

	let {
		cities = [],
		loading = false
	}: {
		cities?: CityWeather[];
		loading?: boolean;
	} = $props();

	let unit = $state<'C' | 'F'>('C');
	let now = $state(new Date());

	let rows = $derived(cities.length > 0 ? cities : fallbackCities);

	onMount(() => {
		const timer = setInterval(() => {
			now = new Date();
		}, 30000);
		return () => clearInterval(timer);
	});

	function formatLocalTime(tz: string, d: Date): string {
		try {
			return new Intl.DateTimeFormat('en-GB', {
				timeZone: tz,
				hour: '2-digit',
				minute: '2-digit',
				hour12: false
			}).format(d);
		} catch {
			return '--:--';
		}
	}

	function formatTemp(tempC: number | null): string {
		if (tempC === null) return loading ? '...' : '--';
		if (unit === 'F') return `${Math.round((tempC * 9) / 5 + 32)}F`;
		return `${tempC}C`;
	}
</script>

<section class="card">
	<div class="card-head">
		<span class="card-head-title">
			<PixelIcon name="sun" size={13} />
			<span>WORLD CLOCKS &amp; WX</span>
		</span>
		<button
			type="button"
			class="unit-btn"
			onclick={() => (unit = unit === 'C' ? 'F' : 'C')}
			aria-label="Toggle temperature unit"
		>
			{unit === 'C' ? 'C / F' : 'F / C'}
		</button>
	</div>

	<div class="card-body wx-body">
		<ul class="wx-list">
			{#each rows as row}
				<li>
					<div class="wx-left">
						<span class={['sticker', row.code === 'SE' ? 's2' : row.code === 'BR' ? 's3' : 's1']}>
							{row.code}
						</span>
						<div class="wx-city-wrap">
							<span class="wx-city">{row.city}</span>
							<span class="wx-cond">{row.condition}</span>
						</div>
					</div>
					<div class="wx-right">
						<span class="wx-clock">{formatLocalTime(row.timeZone, now)}</span>
						<span class="wx-temp">
							<PixelIcon name={row.icon} size={13} />
							<span>{formatTemp(row.tempC)}</span>
						</span>
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.unit-btn {
		font-size: 10px;
		font-weight: 700;
		padding: 1px 6px;
		border-radius: var(--radius-chip);
		background: var(--panel);
		border: 1px solid var(--hairline);
		color: var(--ink-muted);
	}
	.unit-btn:hover {
		border-color: var(--frame-accent);
		color: var(--accent-1);
	}

	.wx-body {
		padding: 4px 10px;
	}

	.wx-list {
		list-style: none;
	}
	.wx-list li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		padding: 7px 0;
		border-bottom: 1px solid var(--hairline);
	}
	.wx-list li:last-child {
		border-bottom: none;
	}

	.wx-left {
		display: flex;
		align-items: center;
		gap: 7px;
		min-width: 0;
	}
	.wx-city-wrap {
		display: grid;
		min-width: 0;
	}
	.wx-city {
		font-size: 12px;
		font-weight: 700;
		line-height: 1.15;
	}
	.wx-cond {
		font-size: 10px;
		color: var(--ink-muted);
	}

	.wx-right {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-shrink: 0;
	}
	.wx-clock {
		font-size: 11px;
		color: var(--ink-muted);
		font-variant-numeric: tabular-nums;
	}
	.wx-temp {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-size: 12px;
		font-weight: 700;
		color: var(--accent-2);
		min-width: 48px;
		justify-content: flex-end;
	}
</style>
