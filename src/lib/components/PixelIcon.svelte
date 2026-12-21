<script lang="ts">
	export type PixelIconName =
		| 'rocket'
		| 'book'
		| 'gamepad'
		| 'clock'
		| 'doc'
		| 'search'
		| 'palette'
		| 'star'
		| 'wrench'
		| 'signal'
		| 'user'
		| 'term'
		| 'arrow'
		| 'tag'
		| 'folder'
		| 'zap'
		| 'pin'
		| 'disc';

	let {
		name,
		size = 14
	}: {
		name: PixelIconName;
		size?: number;
	} = $props();

	const paths: Record<PixelIconName, string> = {
		rocket: 'M7 1h2v2h1v2h1v4h2v3h-2v-1h-1v2H6v-2H5v1H3V9h2V5h1V3h1V1zm0 5v2h2V6H7zm0 8h2v2H7v-2z',
		book: 'M2 2h5v1h2V2h5v11H9v1H7v-1H2V2zm2 2v7h3V4H4zm5 0v7h3V4H9z',
		gamepad: 'M2 5h12v1h1v5h-1v1H2v-1H1V6h1V5zm2 2v1H3v1h1v1h1V9h1V8H5V7H4zm6 1h1v1h-1V8zm2-1h1v1h-1V7zm0 2h1v1h-1V9z',
		clock: 'M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2V1zm0 2v1H3v7h1v1h8v-1h1V4h-1V3H5zm2 1h2v4h3v2H7V4z',
		doc: 'M3 1h7v1h1v1h1v1h1v11H3V1zm2 2v10h6V6H8V3H5zm1 5h4v1H6V8zm0 2h4v1H6v-1z',
		search: 'M4 2h5v1h2v2h1v4h-1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1H9v1H4v-1H2V9H1V5h1V3h2V2zm1 2v1H4v4h1v1h4V9h1V5H9V4H5z',
		palette: 'M4 2h8v1h2v2h1v4h-1v2h-3v1h-1v2H6v-1H4v-1H2v-2H1V5h1V3h2V2zm1 3v2h2V5H5zm4 0v2h2V5H9zm-4 4v2h2V9H5z',
		star: 'M7 1h2v3h1v2h5v2h-3v1h-1v2h1v4h-2v-1H8v-1H6v1H4v1H3v-4h1V9H3V8H1V6h5V4h1V1z',
		wrench: 'M9 1h4v2h-2v2h2v2h-2v1H9v1H8v1H7v1H6v1H5v1H4v2H1v-3h2v-1h1v-1h1V9h1V8h1V7h1V5h1V1z',
		signal: 'M12 2h2v12h-2V2zM9 5h2v9H9V5zM6 8h2v6H6V8zM3 11h2v3H3v-3z',
		user: 'M6 2h4v1h1v4h-1v1H6V7H5V3h1V2zm-2 8h8v1h1v4H3v-4h1v-1z',
		term: 'M1 2h14v12H1V2zm2 2v8h10V4H3zm1 1h2v1h1v1h1v1H7v1H6v1H4V9h1V8h1V7H5V6H4V5zm4 5h4v1H8v-1z',
		arrow: 'M5 3h8v8h-2V6.5L4.5 13 3 11.5 9.5 5H5V3z',
		tag: 'M2 2h6v1h1v1h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V2zm3 3v2h2V5H5z',
		folder: 'M1 3h6v1h1v1h7v9H1V3zm2 4v5h10V7H3z',
		zap: 'M8 1h4L9 6h4l-7 9 2-7H4L8 1z',
		pin: 'M5 1h6v2h-1v4h2v2H9v5H7V9H4V7h2V3H5V1z',
		disc: 'M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2V1zm1 2v1H4v2H3v4h1v2h2v1h4v-1h2v-2h1V6h-1V4h-2V3H6zm1 3h2v1h1v2H9v1H7V9H6V7h1V6z'
	};
</script>

<svg
	class="px"
	width={size}
	height={size}
	viewBox="0 0 16 16"
	shape-rendering="crispEdges"
	aria-hidden="true"
>
	<path fill="currentColor" d={paths[name]} />
</svg>

<style>
	.px {
		display: inline-block;
		vertical-align: middle;
		flex-shrink: 0;
	}
</style>
