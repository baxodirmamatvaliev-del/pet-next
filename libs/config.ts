const normalizeUrl = (url: string): string => url.trim().replace(/\/$/, '');
const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1']);

const resolveApiUrl = (url: string): string => {
	const normalizedUrl = normalizeUrl(url);
	if (process.env.NODE_ENV === 'production' || typeof window === 'undefined') return normalizedUrl;

	const frontendHost = window.location.hostname;
	if (!LOOPBACK_HOSTS.has(frontendHost)) return normalizedUrl;

	try {
		const apiUrl = new URL(normalizedUrl);
		if (LOOPBACK_HOSTS.has(apiUrl.hostname)) apiUrl.hostname = frontendHost;
		return normalizeUrl(apiUrl.toString());
	} catch {
		return normalizedUrl;
	}
};

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

if (process.env.NODE_ENV === 'production' && !configuredApiUrl?.trim()) {
	throw new Error('NEXT_PUBLIC_API_URL must be configured for production');
}

export const REACT_APP_API_URL = resolveApiUrl(configuredApiUrl ?? 'http://localhost:3002');

export const REACT_APP_API_GRAPHQL_URL =
	resolveApiUrl(process.env.NEXT_PUBLIC_API_GRAPHQL_URL ?? `${REACT_APP_API_URL}/graphql`);

export const REACT_APP_API_SOCKET_URL =
	resolveApiUrl(process.env.NEXT_PUBLIC_API_SOCKET_URL ?? REACT_APP_API_URL);

// Raw WebSocket chat shares the API port; notifications keep Socket.IO.
export const REACT_APP_API_WS = REACT_APP_API_SOCKET_URL.replace(/^http/, 'ws');
