import { WIDGET_REGISTRY, type WidgetId } from './registry';

/**
 * A widget placement entry inside a page slot:
 * - A `WidgetId` string renders a single widget card directly into the slot.
 * - A `split` group renders a 2-column side-by-side row of widget stacks.
 */
export type WidgetEntry =
	| WidgetId
	| {
			kind: 'split';
			columns: readonly (readonly WidgetId[])[];
	  };

/**
 * SINGLE CODE SURFACE FOR SITE-WIDE WIDGET PLACEMENT.
 *
 * Add, remove, or reorder widget IDs in any page slot below to update which
 * widgets render on that page—no edits to individual `+page.svelte` files are
 * required. Live `/api/world` data is fetched automatically whenever a page
 * includes any world-backed widget.
 *
 * Available widget IDs are defined in `./registry.ts`.
 */
export const PAGE_WIDGETS = {
	home: {
		left: [
			'directory',
			'spotify-rotation',
			'sveriges-radio',
			'holidays',
			'topic-tags',
			'daily-rig',
			'socials'
		],
		centerMid: [
			'news-wire',
			'fx-ticker',
			{
				kind: 'split',
				columns: [['ou-sooners', 'la-air-quality'], ['launch-manifest']]
			}
		],
		centerBottom: ['build-stack'],
		right: [
			'star-finder',
			'iss-tracker',
			'space-weather',
			'world-weather',
			'now-summary',
			'games-hub'
		]
	},
	now: {
		sidebar: ['star-finder', 'spotify-rotation']
	},
	about: {
		left: [],
		right: ['spotify-rotation']
	},
	blog: {
		sidebar: []
	},
	blogPost: {
		left: [],
		right: []
	},
	projects: {
		sidebar: []
	},
	projectDetail: {
		left: [],
		right: []
	},
	games: {
		bottom: []
	},
	resume: {
		sidebar: []
	},
	search: {
		bottom: []
	}
} as const satisfies Record<string, Record<string, readonly WidgetEntry[]>>;

export type PageWidgetMap = typeof PAGE_WIDGETS;
export type PageId = keyof PageWidgetMap;
export type SlotId<P extends PageId> = keyof PageWidgetMap[P];

export function getSlotWidgets<P extends PageId>(page: P, slot: SlotId<P>): readonly WidgetEntry[] {
	const slots: Record<string, readonly WidgetEntry[]> = PAGE_WIDGETS[page];
	return slots[slot as string] ?? [];
}

export function flattenWidgetIds(entries: readonly WidgetEntry[]): WidgetId[] {
	const ids: WidgetId[] = [];
	for (const entry of entries) {
		if (typeof entry === 'string') {
			ids.push(entry);
		} else {
			for (const col of entry.columns) {
				ids.push(...col);
			}
		}
	}
	return ids;
}

export function slotRequiresWorld(entries: readonly WidgetEntry[]): boolean {
	return flattenWidgetIds(entries).some((id) => WIDGET_REGISTRY[id].requiresWorld === true);
}
