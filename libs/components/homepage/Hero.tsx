import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Box, Button, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTranslation } from '../../i18n';

const Hero = () => {
	const { t } = useTranslation();
	const [localPreview, setLocalPreview] = useState(false);

	useEffect(() => {
		if (process.env.NODE_ENV !== 'development' ||
			!['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
			return;
		}

		const image = new Image();
		image.onload = () => setLocalPreview(true);
		image.src = '/img/hero-cat.png';
		return () => {
			image.onload = null;
		};
	}, []);

	return (
		<Stack component="section" className={`home-hero${localPreview ? ' home-hero--local-preview' : ''}`} aria-labelledby="home-hero-title">
			<Stack className="home-hero__content container">
				<Typography component="h1" id="home-hero-title">
					{t('ui.everything')}
					<br />
					{t('ui.theyLove')}
				</Typography>
				<Box className="home-hero__actions">
					<Button component={Link} href="/product?category=DOG" className="button button--primary">
						{t('ui.shopDogs')}
						<ArrowForwardRoundedIcon />
					</Button>
					<Button component={Link} href="/product?category=CAT" className="button button--secondary">
						{t('ui.shopCats')}
						<ArrowForwardRoundedIcon />
					</Button>
				</Box>
			</Stack>
			<svg className="home-hero__wave" viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true">
				<path d="M0 135C140 135 190 50 300 55S530 160 680 130S1030-35 1160 10S1360 60 1440 115V0H0Z" fill="currentColor" />
			</svg>
		</Stack>
	);
};

export default Hero;
