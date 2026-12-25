<script lang="ts" generics="P extends PageId">
	import { page as pageStore } from '$app/stores';
	import { siteMode } from '$lib/mode.svelte';
	import { worldStore } from '$lib/world.svelte';
	import { WIDGET_REGISTRY, type WidgetContext, type WidgetId } from './registry';
	import { getSlotWidgets, slotRequiresWorld, type PageId, type SlotId } from './config';

	let {
		page,
		slot
	}: {
		page: P;
		slot: SlotId<P>;
	} = $props();

	let entries = $derived(getSlotWidgets(page, slot));
	let needsWorld = $derived(slotRequiresWorld(entries));

	$effect(() => {
		if (!needsWorld) return;
		if (!siteMode.ready || siteMode.introOpen || siteMode.mode !== 'normal') return;
		worldStore.ensureLoaded();
	});

	let ctx = $derived<WidgetContext>({
		world: {
			data: worldStore.data,
			loading: worldStore.loading,
			deferred: worldStore.deferred,
			load: () => {
				void worldStore.load();
			}
		},
		layout: {
			postCount: typeof $pageStore.data.postCount === 'number' ? $pageStore.data.postCount : 0,
			projectCount:
				typeof $pageStore.data.projectCount === 'number' ? $pageStore.data.projectCount : 0,
			allTags: Array.isArray($pageStore.data.allTags) ? ($pageStore.data.allTags as string[]) : []
		}
	});
</script>

{#snippet renderWidget(id: WidgetId)}
	{@const def = WIDGET_REGISTRY[id]}
	{@const Component = def.component}
	{@const widgetProps = def.getProps ? def.getProps(ctx) : {}}
	<Component {...widgetProps} />
{/snippet}

{#each entries as entry}
	{#if typeof entry === 'string'}
		{@render renderWidget(entry)}
	{:else if entry.kind === 'split'}
		<div class="dual-widget-row">
			{#each entry.columns as col}
				{#if col.length > 1}
					<div class="dual-subcol">
						{#each col as id}
							{@render renderWidget(id)}
						{/each}
					</div>
				{:else if col.length === 1}
					{@render renderWidget(col[0])}
				{/if}
			{/each}
		</div>
	{/if}
{/each}

<style>
	.dual-widget-row {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
		align-items: stretch;
	}

	.dual-subcol {
		display: grid;
		gap: 10px;
		min-width: 0;
		align-content: start;
	}

	@media (max-width: 680px) {
		.dual-widget-row {
			grid-template-columns: 1fr;
		}
	}
</style>
