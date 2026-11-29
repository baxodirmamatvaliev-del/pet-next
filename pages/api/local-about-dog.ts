import type { NextApiRequest, NextApiResponse } from 'next';
import { readFile } from 'node:fs/promises';

// Preview only: keep the unlicensed source outside the repository/public assets.
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	res.setHeader('Cache-Control', 'private, no-store');
	res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
	const localAddresses = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
	const host = req.headers.host?.replace(/:\d+$/, '');
	const forwardedFor = req.headers['x-forwarded-for'];
	if (process.env.NODE_ENV !== 'development' ||
		!['localhost', '127.0.0.1', '[::1]'].includes(host ?? '') ||
		!localAddresses.includes(req.socket.remoteAddress ?? '') ||
		(forwardedFor !== undefined && (typeof forwardedFor !== 'string' || !localAddresses.includes(forwardedFor))) ||
		(req.headers['x-forwarded-host'] !== undefined && req.headers['x-forwarded-host'] !== req.headers.host)) {
		res.status(404).end();
		return;
	}
	if (req.method !== 'GET' && req.method !== 'HEAD') {
		res.setHeader('Allow', 'GET, HEAD');
		res.status(405).end();
		return;
	}
	try {
		const image = await readFile('/tmp/petnest-about-dog-candidate.png');
		res.setHeader('Content-Type', 'image/png');
		res.setHeader('Content-Length', image.length);
		res.status(200);
		if (req.method === 'HEAD') res.end();
		else res.send(image);
	} catch {
		res.status(404).end();
	}
}
