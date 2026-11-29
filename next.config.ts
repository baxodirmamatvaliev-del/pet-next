import type { NextConfig } from 'next';
import { relative } from 'node:path';
import { defaultLocale, locales } from './libs/i18n/config';
import { noindexSources } from './libs/seo';

const nextConfig: NextConfig = {
	devIndicators: false,
	reactStrictMode: true,
	poweredByHeader: false,
	compress: true,
	output: 'standalone',
	outputFileTracingExcludes: {
		'/api/local-about-dog': [
			relative(process.cwd(), '/tmp/petnest-about-dog-candidate.png'),
			relative(process.cwd(), '/private/tmp/petnest-about-dog-candidate.png'),
		],
	},
	// Til prefiksi va NEXT_LOCALE cookie’sini Next.js boshqaradi.
	i18n: { locales, defaultLocale },
	async headers() {
		return [
			...noindexSources.map((source) => ({
				source,
				headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }],
			})),
			{
				source: '/:path*',
				headers: [
					{ key: 'X-Content-Type-Options', value: 'nosniff' },
					{ key: 'X-Frame-Options', value: 'DENY' },
					{ key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
					{ key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
				],
			},
		];
	},
};

export default nextConfig;
