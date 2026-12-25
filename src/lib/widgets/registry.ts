import type { Component } from 'svelte';
import type { WorldPayload } from '$lib/world-types';

import DirectoryWidget from '$lib/components/widgets/DirectoryWidget.svelte';
import TopicTagsWidget from '$lib/components/widgets/TopicTagsWidget.svelte';
import DailyRigWidget from '$lib/components/widgets/DailyRigWidget.svelte';
import SocialsWidget from '$lib/components/widgets/SocialsWidget.svelte';
import BuildStackWidget from '$lib/components/widgets/BuildStackWidget.svelte';
import NowSummaryWidget from '$lib/components/widgets/NowSummaryWidget.svelte';
import GamesHubWidget from '$lib/components/widgets/GamesHubWidget.svelte';

import SpotifyRotation from '$lib/components/SpotifyRotation.svelte';
import StarFinder from '$lib/components/StarFinder.svelte';
import SteamShelf from '$lib/components/SteamShelf.svelte';
import SverigesRadioCard from '$lib/components/SverigesRadioCard.svelte';
import HolidaysCard from '$lib/components/HolidaysCard.svelte';
import NewsWire from '$lib/components/NewsWire.svelte';
import FxTicker from '$lib/components/FxTicker.svelte';
import OuSoonersCard from '$lib/components/OuSoonersCard.svelte';
import LaAirQualityCard from '$lib/components/LaAirQualityCard.svelte';
import LaunchManifestCard from '$lib/components/LaunchManifestCard.svelte';
import IssTrackerCard from '$lib/components/IssTrackerCard.svelte';
import SpaceWeatherMoonCard from '$lib/components/SpaceWeatherMoonCard.svelte';
import WorldWeather from '$lib/components/WorldWeather.svelte';

export interface WidgetContext {
	world: {
		data: WorldPayload | null;
		loading: boolean;
		deferred: boolean;
		load: () => void;
	};
	layout: {
		postCount: number;
		projectCount: number;
		allTags: string[];
	};
}

export type WidgetId =
	| 'directory'
	| 'topic-tags'
	| 'daily-rig'
	| 'socials'
	| 'build-stack'
	| 'now-summary'
	| 'games-hub'
	| 'spotify-rotation'
	| 'star-finder'
	| 'steam-shelf'
	| 'sveriges-radio'
	| 'holidays'
	| 'news-wire'
	| 'fx-ticker'
	| 'ou-sooners'
	| 'la-air-quality'
	| 'launch-manifest'
	| 'iss-tracker'
	| 'space-weather'
	| 'world-weather';

export interface WidgetDefinition {
	id: WidgetId;
	label: string;
	description: string;
	requiresWorld?: boolean;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	component: Component<any>;
	getProps?: (ctx: WidgetContext) => Record<string, unknown>;
}

export const WIDGET_REGISTRY: Record<WidgetId, WidgetDefinition> = {
	directory: {
		id: 'directory',
		label: 'Directory',
		description: 'Site route directory with live project and blog post counts.',
		component: DirectoryWidget,
		getProps: (ctx) => ({
			projectCount: ctx.layout.projectCount,
			postCount: ctx.layout.postCount
		})
	},
	'topic-tags': {
		id: 'topic-tags',
		label: 'Topic Tags',
		description: 'Sticker tag filter rack linking to full-text search.',
		component: TopicTagsWidget,
		getProps: (ctx) => ({
			tags: ctx.layout.allTags
		})
	},
	'daily-rig': {
		id: 'daily-rig',
		label: 'Daily Rig',
		description: 'Hardware and tools spec summary card.',
		component: DailyRigWidget
	},
	socials: {
		id: 'socials',
		label: 'Socials',
		description: 'External social profile links.',
		component: SocialsWidget
	},
	'build-stack': {
		id: 'build-stack',
		label: 'Stuff I Like Building With',
		description: 'Engineering disciplines and site tech stack overview.',
		component: BuildStackWidget
	},
	'now-summary': {
		id: 'now-summary',
		label: '/now Summary',
		description: 'Compact snapshot of current reading, building, and location.',
		component: NowSummaryWidget
	},
	'games-hub': {
		id: 'games-hub',
		label: 'Games Hub',
		description: 'Steam shelf, game opinions, and legacy D2 Wordle banner.',
		component: GamesHubWidget
	},
	'spotify-rotation': {
		id: 'spotify-rotation',
		label: 'Spotify Rotation',
		description: 'Interactive 2x2 album art rotation grid.',
		component: SpotifyRotation
	},
	'star-finder': {
		id: 'star-finder',
		label: 'Orbital Waypoints',
		description: 'Interactive dot-matrix star chart radar.',
		component: StarFinder
	},
	'steam-shelf': {
		id: 'steam-shelf',
		label: 'Steam Shelf',
		description: 'Rotating banner carousel of recently played Steam games.',
		component: SteamShelf
	},
	'sveriges-radio': {
		id: 'sveriges-radio',
		label: 'Sveriges Radio P3',
		description: 'Live SR P3 now-playing track or show.',
		requiresWorld: true,
		component: SverigesRadioCard,
		getProps: (ctx) => ({
			radio: ctx.world.data?.radio ?? null,
			loading: ctx.world.loading
		})
	},
	holidays: {
		id: 'holidays',
		label: 'SE + BR Calendar',
		description: 'Swedish namnsdag and upcoming SE/BR holidays.',
		requiresWorld: true,
		component: HolidaysCard,
		getProps: (ctx) => ({
			calendar: ctx.world.data?.calendar ?? null,
			loading: ctx.world.loading
		})
	},
	'news-wire': {
		id: 'news-wire',
		label: 'News Wire (SE + BR)',
		description: 'Tabbed Aftonbladet and g1 Globo headline wire.',
		requiresWorld: true,
		component: NewsWire,
		getProps: (ctx) => ({
			items: ctx.world.data?.news ?? [],
			loading: ctx.world.loading,
			deferred: ctx.world.deferred,
			onLoad: ctx.world.load
		})
	},
	'fx-ticker': {
		id: 'fx-ticker',
		label: 'FX Ticker',
		description: 'Live USD/BRL, USD/SEK, and SEK/BRL exchange rates.',
		requiresWorld: true,
		component: FxTicker,
		getProps: (ctx) => ({
			quotes: ctx.world.data?.fx ?? [],
			loading: ctx.world.loading
		})
	},
	'ou-sooners': {
		id: 'ou-sooners',
		label: 'OU Sooners Football',
		description: 'Live, recent, and upcoming Oklahoma Sooners CFB schedule.',
		requiresWorld: true,
		component: OuSoonersCard,
		getProps: (ctx) => ({
			data: ctx.world.data?.ouFootball ?? null,
			loading: ctx.world.loading
		})
	},
	'la-air-quality': {
		id: 'la-air-quality',
		label: 'LA Air Quality',
		description: 'US EPA AQI and PM2.5/PM10/Ozone telemetry for El Segundo.',
		requiresWorld: true,
		component: LaAirQualityCard,
		getProps: (ctx) => ({
			air: ctx.world.data?.airQuality ?? null,
			loading: ctx.world.loading
		})
	},
	'launch-manifest': {
		id: 'launch-manifest',
		label: 'Launch Manifest',
		description: 'Upcoming orbital launch countdowns and mission manifest.',
		requiresWorld: true,
		component: LaunchManifestCard,
		getProps: (ctx) => ({
			launches: ctx.world.data?.launches ?? [],
			loading: ctx.world.loading
		})
	},
	'iss-tracker': {
		id: 'iss-tracker',
		label: 'ISS Tracker',
		description: 'Live International Space Station orbital ground track.',
		requiresWorld: true,
		component: IssTrackerCard,
		getProps: (ctx) => ({
			iss: ctx.world.data?.iss ?? null,
			loading: ctx.world.loading
		})
	},
	'space-weather': {
		id: 'space-weather',
		label: 'Solar Kp & Lunar',
		description: 'NOAA geomagnetic Kp storm index and live lunar phase.',
		requiresWorld: true,
		component: SpaceWeatherMoonCard,
		getProps: (ctx) => ({
			spaceWeather: ctx.world.data?.spaceWeather ?? null,
			loading: ctx.world.loading
		})
	},
	'world-weather': {
		id: 'world-weather',
		label: 'World Clocks & Weather',
		description: 'Local clocks and weather for Stockholm, Sao Paulo, and El Segundo.',
		requiresWorld: true,
		component: WorldWeather,
		getProps: (ctx) => ({
			cities: ctx.world.data?.weather ?? [],
			loading: ctx.world.loading
		})
	}
};

export const WIDGET_IDS = Object.keys(WIDGET_REGISTRY) as WidgetId[];
