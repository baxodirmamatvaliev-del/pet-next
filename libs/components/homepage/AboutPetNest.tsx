import PetsRoundedIcon from '@mui/icons-material/PetsRounded';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { useTranslation } from '../../i18n';

const AboutPetNest = () => {
	const { t } = useTranslation();
	const sectionRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const section = sectionRef.current;
		if (!section) return;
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
	}, []);

	return (
		<section ref={sectionRef} className="about-petnest container" aria-labelledby="about-petnest-title">
			<div className="about-petnest__copy">
				<h2 id="about-petnest-title"><PetsRoundedIcon aria-hidden="true" />{t('about.heading')}</h2>
				<p>{t('about.intro')}</p>
				<p>{t('about.description')}</p>
			</div>
			<div className="about-petnest__visual">
				<Image className="about-petnest__dog" src="/img/about-dog.png" width={1536} height={1024}
					alt={t('about.dogAlt')} unoptimized />
			</div>
		</section>
	);
};

export default AboutPetNest;
