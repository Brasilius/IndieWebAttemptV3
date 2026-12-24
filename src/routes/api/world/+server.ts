import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import type {
	AirQualityData,
	CalendarInfo,
	CityWeather,
	FxQuote,
	HolidayItem,
	IssTelemetry,
	LaunchItem,
	NewsHeadline,
	OuFootballData,
	OuGameSummary,
	RadioNow,
	SpaceWeatherData,
	WeatherKind,
	WorldPayload
} from '$lib/world-types';

const TIMEOUT_MS = 4500;
const USER_AGENT = 'IndieWebAttemptV3/1.0 (+https://nielslarsen.dev)';

// In-memory cache for Launch Library 2 (15 min) to stay well below free rate limits
let launchCache: { expiresAt: number; data: LaunchItem[] } | null = null;

async function fetchWithTimeout(url: string, accept = 'application/json'): Promise<Response> {
	return fetch(url, {
		headers: {
			Accept: accept,
			'User-Agent': USER_AGENT
		},
		signal: AbortSignal.timeout(TIMEOUT_MS)
	});
}

function decodeXmlEntities(input: string): string {
	return input
		.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
		.replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
		.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&apos;/g, "'")
		.replace(/<[^>]+>/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

function extractTag(block: string, tag: string): string {
	const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'));
	return match ? decodeXmlEntities(match[1]) : '';
}

function safeHttpsUrl(url: string, fallback: string): string {
	try {
		const parsed = new URL(url);
		if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
	} catch {}
	return fallback;
}

function parseRss(
	xml: string,
	source: 'SE' | 'BR',
	outlet: 'Aftonbladet' | 'G1',
	fallbackUrl: string,
	limit = 6
): NewsHeadline[] {
	const items: NewsHeadline[] = [];
	const matches = xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi);
	for (const match of matches) {
		if (items.length >= limit) break;
		const block = match[1];
		const title = extractTag(block, 'title');
		if (!title) continue;
		const rawLink = extractTag(block, 'link');
		const rawDate = extractTag(block, 'pubDate');
		let publishedAt: string | null = null;
		if (rawDate) {
			const parsed = new Date(rawDate);
			if (!Number.isNaN(parsed.getTime())) publishedAt = parsed.toISOString();
		}
		items.push({
			source,
			outlet,
			title,
			link: safeHttpsUrl(rawLink, fallbackUrl),
			publishedAt
		});
	}
	return items;
}

async function fetchNews(): Promise<NewsHeadline[]> {
	const [seRes, brRes] = await Promise.allSettled([
		fetchWithTimeout(
			'https://rss.aftonbladet.se/rss2/small/pages/sections/senastenytt/',
			'application/rss+xml, application/xml, text/xml'
		).then((r) => (r.ok ? r.text() : '')),
		fetchWithTimeout(
			'https://g1.globo.com/dynamo/rss2.xml',
			'application/rss+xml, application/xml, text/xml'
		).then((r) => (r.ok ? r.text() : ''))
	]);

	const seItems =
		seRes.status === 'fulfilled' && seRes.value
			? parseRss(seRes.value, 'SE', 'Aftonbladet', 'https://www.aftonbladet.se/', 6)
			: [];
	const brItems =
		brRes.status === 'fulfilled' && brRes.value
			? parseRss(brRes.value, 'BR', 'G1', 'https://g1.globo.com/', 6)
			: [];

	return [...seItems, ...brItems].sort((a, b) => {
		const ta = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
		const tb = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
		return tb - ta;
	});
}

function mapSmhiSymbol(code: number): { icon: WeatherKind; label: string } {
	if (code <= 2) return { icon: 'sun', label: 'Clear' };
	if (code <= 7) return { icon: 'cloud', label: code === 7 ? 'Fog' : 'Cloudy' };
	if ((code >= 8 && code <= 11) || (code >= 18 && code <= 21)) {
		return { icon: 'rain', label: code === 11 || code === 21 ? 'Thunder' : 'Rain' };
	}
	return { icon: 'snow', label: 'Snow' };
}

function mapWmoCode(code: number): { icon: WeatherKind; label: string } {
	if (code <= 1) return { icon: 'sun', label: 'Clear' };
	if (code <= 3 || code === 45 || code === 48) {
		return { icon: 'cloud', label: code >= 45 ? 'Fog' : 'Cloudy' };
	}
	if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
		return { icon: 'snow', label: 'Snow' };
	}
	return { icon: 'rain', label: code >= 95 ? 'Storm' : 'Rain' };
}

async function fetchOpenMeteo(
	id: CityWeather['id'],
	city: string,
	code: CityWeather['code'],
	timeZone: string,
	lat: number,
	lon: number
): Promise<CityWeather> {
	const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`;
	const res = await fetchWithTimeout(url);
	if (!res.ok) throw new Error('Open-Meteo unavailable');
	const data = (await res.json()) as {
		current?: { temperature_2m?: number; weather_code?: number };
	};
	const temp = typeof data.current?.temperature_2m === 'number' ? Math.round(data.current.temperature_2m) : null;
	const mapped = mapWmoCode(data.current?.weather_code ?? 2);
	return {
		id,
		city,
		code,
		timeZone,
		tempC: temp,
		condition: mapped.label,
		icon: mapped.icon,
		provider: 'Open-Meteo'
	};
}

async function fetchStockholmSmhi(): Promise<CityWeather> {
	try {
		const url =
			'https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2/geotype/point/lon/18.0687/lat/59.3294/data.json';
		const res = await fetchWithTimeout(url);
		if (!res.ok) throw new Error('SMHI unavailable');
		const data = (await res.json()) as {
			timeSeries?: Array<{
				parameters?: Array<{ name: string; values: number[] }>;
			}>;
		};
		const params = data.timeSeries?.[0]?.parameters ?? [];
		const tempVal = params.find((p) => p.name === 't')?.values?.[0];
		const symVal = params.find((p) => p.name === 'Wsymb2')?.values?.[0] ?? 3;
		const mapped = mapSmhiSymbol(symVal);
		return {
			id: 'stockholm',
			city: 'Stockholm',
			code: 'SE',
			timeZone: 'Europe/Stockholm',
			tempC: typeof tempVal === 'number' ? Math.round(tempVal) : null,
			condition: mapped.label,
			icon: mapped.icon,
			provider: 'SMHI'
		};
	} catch {
		return fetchOpenMeteo('stockholm', 'Stockholm', 'SE', 'Europe/Stockholm', 59.3294, 18.0687);
	}
}

async function fetchWeather(): Promise<CityWeather[]> {
	const results = await Promise.allSettled([
		fetchStockholmSmhi(),
		fetchOpenMeteo('sao-paulo', 'Sao Paulo', 'BR', 'America/Sao_Paulo', -23.5505, -46.6333),
		fetchOpenMeteo('el-segundo', 'El Segundo', 'CA', 'America/Los_Angeles', 33.9192, -118.4165)
	]);

	const defaults: CityWeather[] = [
		{ id: 'stockholm', city: 'Stockholm', code: 'SE', timeZone: 'Europe/Stockholm', tempC: null, condition: 'Offline', icon: 'cloud', provider: 'SMHI' },
		{ id: 'sao-paulo', city: 'Sao Paulo', code: 'BR', timeZone: 'America/Sao_Paulo', tempC: null, condition: 'Offline', icon: 'cloud', provider: 'Open-Meteo' },
		{ id: 'el-segundo', city: 'El Segundo', code: 'CA', timeZone: 'America/Los_Angeles', tempC: null, condition: 'Offline', icon: 'sun', provider: 'Open-Meteo' }
	];

	return results.map((res, idx) => (res.status === 'fulfilled' ? res.value : defaults[idx]));
}

async function fetchFx(): Promise<FxQuote[]> {
	try {
		const res = await fetchWithTimeout(
			'https://economia.awesomeapi.com.br/json/last/USD-BRL,USD-SEK,SEK-BRL'
		);
		if (!res.ok) throw new Error('AwesomeAPI unavailable');
		const data = (await res.json()) as Record<string, { bid?: string; pctChange?: string }>;
		const pairs: Array<{ key: string; pair: FxQuote['pair'] }> = [
			{ key: 'USDBRL', pair: 'USD/BRL' },
			{ key: 'USDSEK', pair: 'USD/SEK' },
			{ key: 'SEKBRL', pair: 'SEK/BRL' }
		];
		const out: FxQuote[] = [];
		for (const item of pairs) {
			const entry = data[item.key];
			const bid = entry?.bid ? Number(entry.bid) : NaN;
			if (!Number.isFinite(bid)) continue;
			const pct = entry?.pctChange !== undefined ? Number(entry.pctChange) : null;
			out.push({
				pair: item.pair,
				rate: bid,
				pctChange: pct !== null && Number.isFinite(pct) ? pct : null
			});
		}
		if (out.length > 0) return out;
	} catch {}

	try {
		const res = await fetchWithTimeout('https://api.frankfurter.app/latest?from=USD&to=BRL,SEK');
		if (!res.ok) return [];
		const data = (await res.json()) as { rates?: { BRL?: number; SEK?: number } };
		const brl = data.rates?.BRL;
		const sek = data.rates?.SEK;
		if (typeof brl === 'number' && typeof sek === 'number' && sek > 0) {
			return [
				{ pair: 'USD/BRL', rate: brl, pctChange: null },
				{ pair: 'USD/SEK', rate: sek, pctChange: null },
				{ pair: 'SEK/BRL', rate: brl / sek, pctChange: null }
			];
		}
	} catch {}

	return [];
}

async function fetchSverigesRadio(): Promise<RadioNow | null> {
	const listenUrl = 'https://sverigesradio.se/p3';
	try {
		const res = await fetchWithTimeout(
			'https://api.sr.se/api/v2/playlists/rightnow?channelid=164&format=json'
		);
		if (res.ok) {
			const data = (await res.json()) as {
				playlist?: {
					song?: { title?: string; artist?: string; description?: string };
					previoussong?: { title?: string; artist?: string; description?: string };
				};
			};
			const track = data.playlist?.song ?? data.playlist?.previoussong;
			if (track?.title) {
				return {
					channel: 'SR P3',
					kind: 'song',
					primary: track.title,
					secondary: track.artist || track.description || 'Sveriges Radio P3',
					listenUrl
				};
			}
		}
	} catch {}

	try {
		const res = await fetchWithTimeout(
			'https://api.sr.se/api/v2/scheduledepisodes/rightnow?channelid=164&format=json'
		);
		if (res.ok) {
			const data = (await res.json()) as {
				channel?: {
					currentscheduledepisode?: { title?: string; subtitle?: string };
				};
			};
			const ep = data.channel?.currentscheduledepisode;
			if (ep?.title) {
				return {
					channel: 'SR P3',
					kind: 'show',
					primary: ep.title,
					secondary: ep.subtitle || 'Live broadcast',
					listenUrl
				};
			}
		}
	} catch {}

	return null;
}

function getDatePartsInTimeZone(timeZone: string): { year: number; iso: string } {
	const parts = new Intl.DateTimeFormat('en-CA', {
		timeZone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).formatToParts(new Date());
	const year = Number(parts.find((p) => p.type === 'year')?.value ?? new Date().getUTCFullYear());
	const month = parts.find((p) => p.type === 'month')?.value ?? '01';
	const day = parts.find((p) => p.type === 'day')?.value ?? '01';
	return { year, iso: `${year}-${month}-${day}` };
}

async function fetchSeCalendar(): Promise<{ namnsdag: string[]; nextSe: HolidayItem | null }> {
	const { year, iso: todayIso } = getDatePartsInTimeZone('Europe/Stockholm');
	type SeDay = { datum: string; namnsdag?: string[]; helgdag?: string };

	const loadYear = async (y: number): Promise<SeDay[]> => {
		const res = await fetchWithTimeout(`https://sholiday.faboul.se/dagar/v2.1/${y}`);
		if (!res.ok) return [];
		const data = (await res.json()) as { dagar?: SeDay[] };
		return data.dagar ?? [];
	};

	const days = await loadYear(year);
	const today = days.find((d) => d.datum === todayIso);
	const namnsdag = Array.isArray(today?.namnsdag) ? today.namnsdag : [];

	let upcoming = days.find((d) => d.datum >= todayIso && Boolean(d.helgdag));
	if (!upcoming) {
		const nextDays = await loadYear(year + 1);
		upcoming = nextDays.find((d) => Boolean(d.helgdag));
	}

	return {
		namnsdag,
		nextSe: upcoming?.helgdag
			? { country: 'SE', name: upcoming.helgdag, date: upcoming.datum }
			: null
	};
}

async function fetchBrNextHoliday(): Promise<HolidayItem | null> {
	const { year, iso: todayIso } = getDatePartsInTimeZone('America/Sao_Paulo');
	type BrHoliday = { date: string; name: string };

	const loadYear = async (y: number): Promise<BrHoliday[]> => {
		const res = await fetchWithTimeout(`https://brasilapi.com.br/api/feriados/v1/${y}`);
		if (!res.ok) return [];
		return (await res.json()) as BrHoliday[];
	};

	let list = await loadYear(year);
	let upcoming = list.find((h) => h.date >= todayIso);
	if (!upcoming) {
		list = await loadYear(year + 1);
		upcoming = list[0];
	}

	return upcoming ? { country: 'BR', name: upcoming.name, date: upcoming.date } : null;
}

async function fetchCalendar(): Promise<CalendarInfo> {
	const [seRes, brRes] = await Promise.allSettled([fetchSeCalendar(), fetchBrNextHoliday()]);
	const se = seRes.status === 'fulfilled' ? seRes.value : { namnsdag: [], nextSe: null };
	const nextBr = brRes.status === 'fulfilled' ? brRes.value : null;
	return {
		namnsdag: se.namnsdag,
		nextSe: se.nextSe,
		nextBr
	};
}

function readEspnScore(score: unknown): string | null {
	if (typeof score === 'string' && score.trim()) return score.trim();
	if (typeof score === 'number' && Number.isFinite(score)) return String(score);
	if (score && typeof score === 'object') {
		const obj = score as { displayValue?: string; value?: number };
		if (typeof obj.displayValue === 'string' && obj.displayValue.trim()) return obj.displayValue.trim();
		if (typeof obj.value === 'number' && Number.isFinite(obj.value)) return String(obj.value);
	}
	return null;
}

async function fetchOuFootball(): Promise<OuFootballData | null> {
	const teamUrl = 'https://www.espn.com/college-football/team/_/id/201/oklahoma-sooners';
	try {
		const [teamRes, schedRes] = await Promise.allSettled([
			fetchWithTimeout('https://site.api.espn.com/apis/site/v2/sports/football/college-football/teams/201').then(
				(r) => (r.ok ? r.json() : null)
			),
			fetchWithTimeout('https://site.api.espn.com/apis/site/v2/sports/football/college-football/teams/201/schedule').then(
				(r) => (r.ok ? r.json() : null)
			)
		]);

		type EspnCompetitor = {
			id?: string;
			homeAway?: string;
			winner?: boolean;
			score?: unknown;
			team?: { id?: string; abbreviation?: string; shortDisplayName?: string; displayName?: string };
		};
		type EspnEvent = {
			date?: string;
			links?: Array<{ href?: string }>;
			competitions?: Array<{
				competitors?: EspnCompetitor[];
				broadcasts?: Array<{ media?: { shortName?: string }; names?: string[] }>;
				status?: {
					type?: { state?: string; shortDetail?: string; description?: string };
				};
			}>;
		};

		const teamJson =
			teamRes.status === 'fulfilled'
				? (teamRes.value as {
						team?: {
							rank?: number;
							standingSummary?: string;
							record?: { items?: Array<{ summary?: string }> };
						};
					} | null)
				: null;

		const schedJson =
			schedRes.status === 'fulfilled'
				? (schedRes.value as {
						team?: { recordSummary?: string; standingSummary?: string; rank?: number };
						events?: EspnEvent[];
					} | null)
				: null;

		if (!teamJson && !schedJson) return null;

		const record =
			teamJson?.team?.record?.items?.[0]?.summary ?? schedJson?.team?.recordSummary ?? null;
		const standing = teamJson?.team?.standingSummary ?? schedJson?.team?.standingSummary ?? null;
		const rawRank = teamJson?.team?.rank ?? schedJson?.team?.rank ?? null;
		const rank = typeof rawRank === 'number' && rawRank > 0 && rawRank <= 25 ? rawRank : null;

		const parseGame = (ev: EspnEvent): OuGameSummary | null => {
			const comp = ev.competitions?.[0];
			const competitors = comp?.competitors ?? [];
			const ou = competitors.find((c) => c.id === '201' || c.team?.id === '201' || c.team?.abbreviation === 'OU');
			const opp = competitors.find((c) => c !== ou);
			if (!ou || !opp) return null;

			const rawState = comp?.status?.type?.state;
			const state: OuGameSummary['state'] =
				rawState === 'in' ? 'in' : rawState === 'post' ? 'post' : 'pre';
			const ouScore = readEspnScore(ou.score);
			const oppScore = readEspnScore(opp.score);
			const result: 'W' | 'L' | null =
				state === 'post' && typeof ou.winner === 'boolean' ? (ou.winner ? 'W' : 'L') : null;
			const broadcast = comp?.broadcasts?.[0];
			const network = broadcast?.media?.shortName ?? broadcast?.names?.[0] ?? null;

			return {
				state,
				date: ev.date ?? '',
				opponent: opp.team?.shortDisplayName ?? opp.team?.displayName ?? 'TBD',
				opponentAbbr: opp.team?.abbreviation ?? 'OPP',
				homeAway: ou.homeAway === 'away' ? '@' : 'vs',
				ouScore,
				oppScore,
				result,
				statusDetail: comp?.status?.type?.shortDetail ?? comp?.status?.type?.description ?? '',
				network,
				link: safeHttpsUrl(ev.links?.[0]?.href ?? '', teamUrl)
			};
		};

		const games = (schedJson?.events ?? []).map(parseGame).filter((g): g is OuGameSummary => g !== null);
		const liveGame = games.find((g) => g.state === 'in') ?? null;
		const completed = games.filter((g) => g.state === 'post');
		const lastGame = completed.length > 0 ? completed[completed.length - 1] : null;
		const nextGame = games.find((g) => g.state === 'pre') ?? null;

		return {
			record,
			standing,
			rank,
			liveGame,
			lastGame,
			nextGame,
			teamUrl
		};
	} catch {
		return null;
	}
}

async function fetchIss(): Promise<IssTelemetry | null> {
	try {
		const res = await fetchWithTimeout('https://api.wheretheiss.at/v1/satellites/25544');
		if (!res.ok) return null;
		const data = (await res.json()) as {
			latitude?: number;
			longitude?: number;
			altitude?: number;
			velocity?: number;
			visibility?: string;
		};
		if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') return null;
		return {
			latitude: Number(data.latitude.toFixed(2)),
			longitude: Number(data.longitude.toFixed(2)),
			altitudeKm: Math.round(data.altitude ?? 420),
			velocityKmh: Math.round(data.velocity ?? 27600),
			visibility: data.visibility ?? 'daylight'
		};
	} catch {
		return null;
	}
}

async function fetchLaunches(): Promise<LaunchItem[]> {
	if (launchCache && Date.now() < launchCache.expiresAt) {
		return launchCache.data;
	}

	const endpoints = [
		'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=6&mode=list',
		'https://lldev.thespacedevs.com/2.2.0/launch/upcoming/?limit=6&mode=list'
	];

	for (const url of endpoints) {
		try {
			const res = await fetchWithTimeout(url);
			if (!res.ok) continue;
			const data = (await res.json()) as {
				results?: Array<{
					name?: string;
					net?: string;
					lsp_name?: string;
					pad?: string;
					location?: string;
					status?: { abbrev?: string; name?: string };
					slug?: string;
				}>;
			};
			const list: LaunchItem[] = (data.results ?? []).slice(0, 5).map((item) => ({
				name: item.name ?? 'Orbital Mission',
				provider: item.lsp_name ?? 'Launch Provider',
				net: item.net ?? '',
				status: item.status?.abbrev ?? 'TBD',
				pad: item.location ?? item.pad ?? 'Launch Complex',
				url: item.slug
					? `https://spacelaunchnow.me/launch/${item.slug}`
					: 'https://spacelaunchnow.me/'
			}));
			if (list.length > 0) {
				launchCache = { expiresAt: Date.now() + 15 * 60 * 1000, data: list };
				return list;
			}
		} catch {}
	}

	return launchCache?.data ?? [];
}

async function fetchSpaceWeather(): Promise<SpaceWeatherData | null> {
	try {
		const res = await fetchWithTimeout('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json');
		if (!res.ok) return null;
		const rows = (await res.json()) as Array<{
			time_tag?: string;
			kp_index?: number;
			estimated_kp?: number;
		}>;
		const latest = rows[rows.length - 1];
		if (!latest) return null;
		const kpRaw = typeof latest.estimated_kp === 'number' ? latest.estimated_kp : latest.kp_index;
		if (typeof kpRaw !== 'number' || !Number.isFinite(kpRaw)) return null;

		const kpIndex = Number(kpRaw.toFixed(1));
		let scale = 'G0 QUIET';
		let level: SpaceWeatherData['level'] = 'quiet';
		if (kpIndex >= 8.5) {
			scale = 'G5 EXTREME';
			level = 'storm';
		} else if (kpIndex >= 7.5) {
			scale = 'G4 SEVERE';
			level = 'storm';
		} else if (kpIndex >= 6.5) {
			scale = 'G3 STRONG';
			level = 'storm';
		} else if (kpIndex >= 5.5) {
			scale = 'G2 MODERATE';
			level = 'storm';
		} else if (kpIndex >= 4.5) {
			scale = 'G1 MINOR';
			level = 'storm';
		} else if (kpIndex >= 3.5) {
			scale = 'ACTIVE';
			level = 'active';
		}

		const stockholmAurora =
			kpIndex >= 5 ? 'HIGH CHANCE' : kpIndex >= 3.5 ? 'POSSIBLE' : 'LOW';

		return {
			kpIndex,
			scale,
			level,
			stockholmAurora,
			observedAt: latest.time_tag ?? null
		};
	} catch {
		return null;
	}
}

async function fetchLaAirQuality(): Promise<AirQualityData | null> {
	try {
		const url =
			'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=33.9192&longitude=-118.4165&current=us_aqi,pm2_5,pm10,ozone&timezone=America/Los_Angeles';
		const res = await fetchWithTimeout(url);
		if (!res.ok) return null;
		const data = (await res.json()) as {
			current?: {
				us_aqi?: number;
				pm2_5?: number;
				pm10?: number;
				ozone?: number;
			};
		};
		const rawAqi = data.current?.us_aqi;
		if (typeof rawAqi !== 'number' || !Number.isFinite(rawAqi)) return null;
		const usAqi = Math.round(rawAqi);

		let category: AirQualityData['category'] = 'GOOD';
		if (usAqi > 200) category = 'HAZARDOUS';
		else if (usAqi > 150) category = 'UNHEALTHY';
		else if (usAqi > 100) category = 'SENSITIVE';
		else if (usAqi > 50) category = 'MODERATE';

		return {
			location: 'LA / El Segundo',
			usAqi,
			category,
			pm25: typeof data.current?.pm2_5 === 'number' ? Number(data.current.pm2_5.toFixed(1)) : null,
			pm10: typeof data.current?.pm10 === 'number' ? Number(data.current.pm10.toFixed(1)) : null,
			ozone: typeof data.current?.ozone === 'number' ? Math.round(data.current.ozone) : null
		};
	} catch {
		return null;
	}
}

export const GET: RequestHandler = async ({ setHeaders }) => {
	const [news, weather, fx, radio, calendar, ouFootball, iss, launches, spaceWeather, airQuality] =
		await Promise.all([
			fetchNews(),
			fetchWeather(),
			fetchFx(),
			fetchSverigesRadio(),
			fetchCalendar(),
			fetchOuFootball(),
			fetchIss(),
			fetchLaunches(),
			fetchSpaceWeather(),
			fetchLaAirQuality()
		]);

	setHeaders({
		'cache-control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
	});

	const payload: WorldPayload = {
		fetchedAt: new Date().toISOString(),
		news,
		weather,
		fx,
		radio,
		calendar,
		ouFootball,
		iss,
		launches,
		spaceWeather,
		airQuality
	};

	return json(payload);
};
