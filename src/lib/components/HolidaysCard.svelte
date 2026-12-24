<script lang="ts">
	import PixelIcon from './PixelIcon.svelte';
	import type { CalendarInfo } from '$lib/world-types';

	let {
		calendar = null,
		loading = false
	}: {
		calendar?: CalendarInfo | null;
		loading?: boolean;
	} = $props();

	function shortHolidayDate(iso: string): string {
		const dt = new Date(`${iso}T12:00:00Z`);
		if (Number.isNaN(dt.getTime())) return iso;
		return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
	}
</script>

<section class="card">
	<div class="card-head">
		<span class="card-head-title">
			<PixelIcon name="calendar" size={13} />
			<span>SE + BR CALENDAR</span>
		</span>
		<span>DAYS</span>
	</div>

	<div class="card-body">
		{#if loading && !calendar}
			<p class="cal-note">Loading SE &amp; BR calendar...</p>
		{:else}
			<table class="kv">
				<tbody>
					<tr>
						<th>NAMNSDAG</th>
						<td>
							{calendar?.namnsdag && calendar.namnsdag.length > 0
								? calendar.namnsdag.join(', ')
								: 'Ingen namnsdag idag'}
						</td>
					</tr>
					<tr>
						<th>NEXT SE</th>
						<td>
							{#if calendar?.nextSe}
								<strong>{calendar.nextSe.name}</strong>
								<span class="cal-date">({shortHolidayDate(calendar.nextSe.date)})</span>
							{:else}
								Unavailable
							{/if}
						</td>
					</tr>
					<tr>
						<th>NEXT BR</th>
						<td>
							{#if calendar?.nextBr}
								<strong>{calendar.nextBr.name}</strong>
								<span class="cal-date">({shortHolidayDate(calendar.nextBr.date)})</span>
							{:else}
								Unavailable
							{/if}
						</td>
					</tr>
				</tbody>
			</table>
		{/if}
	</div>
</section>

<style>
	.cal-note {
		font-size: 11px;
		color: var(--ink-muted);
	}
	.cal-date {
		font-size: 10px;
		color: var(--ink-muted);
		margin-left: 4px;
		white-space: nowrap;
	}
</style>
