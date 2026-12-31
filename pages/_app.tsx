/** TUSHUN TIRISH
 * Access token xotirada, refresh token HttpOnly cookie’da turadi. 
 * Token tugaganda bitta refresh so‘rovi orqali yangilanadi. 
 * Parallel so‘rovlar shu natijani kutadi.
 *  Logout backend sessiyasini bekor qilib,
 *  frontend xotirasi va cache’ini tozalaydi.
 **/

import { useEffect, useMemo } from 'react';
import { FallingLeaves } from 'falling-leaves/react';
import WinterSnowfall from '../libs/components/WinterSnowfall';
import { restoreSession, clearAuthSession } from '../libs/auth/session';
import { ApolloProvider } from '@apollo/client';
import { CssBaseline } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { canonicalUrl, shouldNoindex } from '../libs/seo';

import { useApollo } from '../apollo/client';
import { createAppTheme } from '../scss/MaterialTheme';
import '../scss/app.scss';
import '../scss/pc/main.scss';
import '../scss/mobile/main.scss';
import { useTranslation } from '../libs/i18n';

const socialImage = 'https://koreapet.tech/og-petnest-korea.jpg';
const winterSeason = process.env.NEXT_PUBLIC_PETNEST_SEASON === 'winter';

const App = ({ Component, pageProps }: AppProps) => {
	const router = useRouter();
	const noindex = shouldNoindex(router.pathname);
	const canonical = canonicalUrl(
		router.pathname, router.locale ?? 'en', router.defaultLocale ?? 'en',
		typeof router.query.id === 'string' ? router.query.id : undefined,
	);
	const { t } = useTranslation();
	const theme = useMemo(() => createAppTheme(t), [t]);
	const socialDescription = t('ui.shopQualityProductsForDogsAndCatsAnd');

	const client = useApollo(pageProps.initialApolloState);
    //— sahifa qayta ochilganda sessiyani tiklash.
	// Ilova ochilganda sessiyani tiklaymiz; boshqa tabdagi logoutni ham qabul qilamiz.
	useEffect(() => {
		void restoreSession();
		const onLogout = (event: StorageEvent) => {
			if (event.key !== 'logout') return;
			clearAuthSession();
			void client.clearStore();
		};
		window.addEventListener('storage', onLogout);
		return () => window.removeEventListener('storage', onLogout);
	}, [client]);

	return (
		<ApolloProvider client={client}>
			<ThemeProvider theme={theme} defaultMode="light" modeStorageKey="pet-theme" disableTransitionOnChange>
				<Head>
					<meta name="robots" content={noindex ? 'noindex,follow' : 'index,follow'} key="robots" />
					{!noindex && <link rel="canonical" href={canonical} key="canonical" />}
					<meta property="og:type" content="website" key="og:type" />
					<meta property="og:site_name" content="PetNest Korea" key="og:site_name" />
					<meta property="og:title" content={t('ui.petnestKoreaEverythingTheyLove')} key="og:title" />
					<meta property="og:description" content={socialDescription} key="og:description" />
					<meta property="og:image" content={socialImage} key="og:image" />
					<meta property="og:image:width" content="1200" key="og:image:width" />
					<meta property="og:image:height" content="630" key="og:image:height" />
					<meta property="og:image:alt" content={t('ui.aGoldenRetrieverAndCatWithThePetnest')} key="og:image:alt" />
					<meta name="twitter:card" content="summary_large_image" key="twitter:card" />
					<meta name="twitter:title" content={t('ui.petnestKoreaEverythingTheyLove')} key="twitter:title" />
					<meta name="twitter:description" content={socialDescription} key="twitter:description" />
					<meta name="twitter:image" content={socialImage} key="twitter:image" />
				</Head>
				<CssBaseline />
				<Component {...pageProps} />
				{!router.pathname.startsWith('/_admin') && (
					winterSeason ? (
						<WinterSnowfall />
					) : (
						<FallingLeaves
							fullScreen
							count={20}
							size={[14, 26]}
							speed={[0.4, 0.9]}
							wind={[-0.2, 0.6]}
							shapes={['maple', 'oak', 'ginkgo']}
							colors={['#d97706', '#b45309', '#ca8a04', '#c2410c']}
							opacity={0.65}
							zIndex={1200}
							respectReducedMotion
						/>
					)
				)}
			</ThemeProvider>
		</ApolloProvider>
	);
};

export default App;
