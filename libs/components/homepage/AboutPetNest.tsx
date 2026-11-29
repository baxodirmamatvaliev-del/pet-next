import PetsRoundedIcon from '@mui/icons-material/PetsRounded';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../../i18n';

const AboutPetNest = () => {
	const { t } = useTranslation();
	const [ready, setReady] = useState(false);
	const sectionRef = useRef<HTMLElement>(null);

	useEffect(() => {
		if (process.env.NODE_ENV !== 'development' ||
			!['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) return;
		const image = new window.Image();
		image.onload = () => setReady(true);
		image.src = '/api/local-about-dog';
		return () => { image.onload = null; };
	}, []);

	useEffect(() => {
		const section = sectionRef.current;
		if (!ready || !section) return;
		if (!('IntersectionObserver' in window)) {
			section.dataset.entered = 'true';
			return;
		}
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				section.dataset.entered = 'true';
				observer.disconnect();
			}
		}, { threshold: 0.2 });
		observer.observe(section);
		return () => observer.disconnect();
	}, [ready]);

	if (!ready) return null;

	return (
		<section ref={sectionRef} className="about-petnest container" aria-labelledby="about-petnest-title">
			<div className="about-petnest__copy">
				<h2 id="about-petnest-title"><PetsRoundedIcon aria-hidden="true" />{t('about.heading')}</h2>
				<p>{t('about.intro')}</p>
				<p>{t('about.description')}</p>
			</div>
			<div className="about-petnest__visual">
				<span className="about-petnest__line" aria-hidden="true" />
				<Image className="about-petnest__dog" src="/api/local-about-dog" width={2754} height={2154}
					alt={t('about.dogAlt')} unoptimized />
			</div>
		</section>
	);
};

export default AboutPetNest;
