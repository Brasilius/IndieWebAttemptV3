export interface MediaPolicy {
	slowConnection: boolean;
	reducedMotion: boolean;
}

interface NetworkInformationLike {
	saveData?: boolean;
	effectiveType?: string;
}

export function getMediaPolicy(): MediaPolicy {
	if (typeof window === 'undefined') {
		return { slowConnection: false, reducedMotion: false };
	}

	const nav = navigator as Navigator & {
		connection?: NetworkInformationLike;
		mozConnection?: NetworkInformationLike;
		webkitConnection?: NetworkInformationLike;
	};
	const conn = nav.connection ?? nav.mozConnection ?? nav.webkitConnection;
	const slowConnection = Boolean(
		conn?.saveData || (conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType))
	);
	const reducedMotion = Boolean(
		window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);

	return { slowConnection, reducedMotion };
}
