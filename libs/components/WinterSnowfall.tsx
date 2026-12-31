import { useEffect, useRef, useState } from 'react';
import Snowfall from 'react-snowfall';

const snowflakeShapes = [
	{ levels: [3.5, 6.5], lengths: [2.7, 2.5], branchAngle: 52 },
	{ levels: [3, 5.5, 8], lengths: [2.1, 2.5, 1.6], branchAngle: 48 },
	{ levels: [4, 7], lengths: [3.4, 2.5], branchAngle: 62 },
	{ levels: [2.5, 5, 7.5], lengths: [1.8, 2.7, 1.9], branchAngle: 42 },
] as const;

const point = (distance: number, degrees: number) => {
	const radians = (degrees * Math.PI) / 180;
	return [12 + Math.sin(radians) * distance, 12 - Math.cos(radians) * distance];
};

const snowflakePaths = snowflakeShapes.map(({ levels, lengths, branchAngle }) => {
	const segments = [];
	for (let direction = 0; direction < 360; direction += 60) {
		const [tipX, tipY] = point(10.5, direction);
		segments.push(`M12 12L${tipX.toFixed(2)} ${tipY.toFixed(2)}`);
		levels.forEach((distance, index) => {
			const [branchX, branchY] = point(distance, direction);
			const length = lengths[index];
			const [leftX, leftY] = point(length, direction - branchAngle);
			const [rightX, rightY] = point(length, direction + branchAngle);
			segments.push(
				`M${branchX.toFixed(2)} ${branchY.toFixed(2)}L${(branchX + leftX - 12).toFixed(2)} ${(branchY + leftY - 12).toFixed(2)}`,
				`M${branchX.toFixed(2)} ${branchY.toFixed(2)}L${(branchX + rightX - 12).toFixed(2)} ${(branchY + rightY - 12).toFixed(2)}`,
			);
		});
	}
	return segments.join(' ');
});

const createSnowflakeImage = (path: string) =>
	new Promise<HTMLImageElement>((resolve, reject) => {
		const image = new Image();
		image.onload = () => resolve(image);
		image.onerror = () => reject(new Error('Could not load inline snowflake image'));
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${path}" fill="none" stroke="rgba(24,63,89,0.55)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
		image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
	});

const WinterSnowfall = () => {
	const snowfallRef = useRef<HTMLDivElement>(null);
	const [snowflakeImages, setSnowflakeImages] = useState<HTMLImageElement[]>([]);
	const [snowflakeCount, setSnowflakeCount] = useState(0);

	useEffect(() => {
		let active = true;
		void Promise.allSettled(snowflakePaths.map(createSnowflakeImage)).then((results) => {
			if (active) {
				setSnowflakeImages(
					results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : [])),
				);
			}
		});
		return () => {
			active = false;
		};
	}, []);

	useEffect(() => {
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		const mobileViewport = window.matchMedia('(max-width: 760px)');
		const syncPreferences = () => setSnowflakeCount(reducedMotion.matches ? 0 : mobileViewport.matches ? 28 : 42);

		syncPreferences();
		reducedMotion.addEventListener('change', syncPreferences);
		mobileViewport.addEventListener('change', syncPreferences);
		return () => {
			reducedMotion.removeEventListener('change', syncPreferences);
			mobileViewport.removeEventListener('change', syncPreferences);
		};
	}, []);

	useEffect(() => {
		const snowfall = snowfallRef.current;
		if (!snowfall || snowflakeCount === 0) return;

		let frame = 0;
		let previousScrollY = window.scrollY;
		let currentOffset = 0;
		let targetOffset = 0;
		const offsetLimit = 16;

		const animateParallax = () => {
			frame = 0;
			targetOffset *= 0.84;
			currentOffset += (targetOffset - currentOffset) * 0.22;

			if (Math.abs(targetOffset) < 0.08 && Math.abs(currentOffset) < 0.08) {
				currentOffset = 0;
				targetOffset = 0;
			}

			snowfall.style.setProperty('--snow-scroll-offset', `${currentOffset.toFixed(2)}px`);
			if (currentOffset !== 0 || targetOffset !== 0) frame = window.requestAnimationFrame(animateParallax);
		};

		const onScroll = () => {
			const scrollY = window.scrollY;
			const scrollDelta = scrollY - previousScrollY;
			previousScrollY = scrollY;
			targetOffset = Math.max(-offsetLimit, Math.min(offsetLimit, targetOffset - scrollDelta * 0.045));
			if (!frame) frame = window.requestAnimationFrame(animateParallax);
		};

		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			if (frame) window.cancelAnimationFrame(frame);
		};
	}, [snowflakeCount]);

	return (
		<div className="winter-snowfall" ref={snowfallRef} aria-hidden="true">
			{snowflakeImages.length > 0 && snowflakeCount > 0 && (
				<Snowfall
					snowflakeCount={snowflakeCount}
					radius={[8, 22]}
					speed={[0.55, 1.15]}
					wind={[-0.35, 0.35]}
					rotationSpeed={[-0.18, 0.18]}
					opacity={[0.72, 0.9]}
					changeFrequency={160}
					enable3DRotation={false}
					images={snowflakeImages}
					style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
				/>
			)}
		</div>
	);
};

export default WinterSnowfall;
