export type WeatherKind = 'sun' | 'cloud' | 'rain' | 'snow';

export interface NewsHeadline {
	source: 'SE' | 'BR';
	outlet: 'Aftonbladet' | 'G1';
	title: string;
	link: string;
	publishedAt: string | null;
}

export interface CityWeather {
	id: 'stockholm' | 'sao-paulo' | 'el-segundo';
	city: string;
	code: 'SE' | 'BR' | 'CA';
	timeZone: string;
	tempC: number | null;
	condition: string;
	icon: WeatherKind;
	provider: string;
}

export interface FxQuote {
	pair: 'USD/BRL' | 'USD/SEK' | 'SEK/BRL';
	rate: number;
	pctChange: number | null;
}

export interface RadioNow {
	channel: string;
	kind: 'song' | 'show';
	primary: string;
	secondary: string;
	listenUrl: string;
}

export interface HolidayItem {
	country: 'SE' | 'BR';
	name: string;
	date: string;
}

export interface CalendarInfo {
	namnsdag: string[];
	nextSe: HolidayItem | null;
	nextBr: HolidayItem | null;
}

export interface OuGameSummary {
	state: 'pre' | 'in' | 'post';
	date: string;
	opponent: string;
	opponentAbbr: string;
	homeAway: 'vs' | '@';
	ouScore: string | null;
	oppScore: string | null;
	result: 'W' | 'L' | null;
	statusDetail: string;
	network: string | null;
	link: string;
}

export interface OuFootballData {
	record: string | null;
	standing: string | null;
	rank: number | null;
	liveGame: OuGameSummary | null;
	lastGame: OuGameSummary | null;
	nextGame: OuGameSummary | null;
	teamUrl: string;
}

export interface IssTelemetry {
	latitude: number;
	longitude: number;
	altitudeKm: number;
	velocityKmh: number;
	visibility: string;
}

export interface LaunchItem {
	name: string;
	provider: string;
	net: string;
	status: string;
	pad: string;
	url: string;
}

export interface SpaceWeatherData {
	kpIndex: number;
	scale: string;
	level: 'quiet' | 'active' | 'storm';
	stockholmAurora: string;
	observedAt: string | null;
}

export interface AirQualityData {
	location: string;
	usAqi: number;
	category: 'GOOD' | 'MODERATE' | 'SENSITIVE' | 'UNHEALTHY' | 'HAZARDOUS';
	pm25: number | null;
	pm10: number | null;
	ozone: number | null;
}

export interface WorldPayload {
	fetchedAt: string;
	news: NewsHeadline[];
	weather: CityWeather[];
	fx: FxQuote[];
	radio: RadioNow | null;
	calendar: CalendarInfo;
	ouFootball: OuFootballData | null;
	iss: IssTelemetry | null;
	launches: LaunchItem[];
	spaceWeather: SpaceWeatherData | null;
	airQuality: AirQualityData | null;
}
