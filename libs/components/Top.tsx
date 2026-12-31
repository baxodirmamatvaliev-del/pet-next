import { FormEvent, useEffect, useRef, useState } from 'react';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import PetsRoundedIcon from '@mui/icons-material/PetsRounded';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';

import { cartCountVar, userVar } from '../../apollo/store';
import { GET_MY_CART } from '../../apollo/user/query';
import { T } from '../types/common';
import useDeviceDetect from '../hooks/useDeviceDetect';
import MobileMenu from './MobileMenu';
import { LiquidNavbar } from './navigation/LiquidGlassNavbar';
import { desktopNavigationActive } from './navigation/activeNavigation';
import NotificationBell from './NotificationBell';
import ThemeToggle from './ThemeToggle';
import LanguageSwitcher from './LanguageSwitcher';
import { useTranslation } from '../i18n';
import { colors, darkColors } from '../theme/colors';

const Top = () => {
	const router = useRouter();
	const device = useDeviceDetect();
	const { t } = useTranslation();
	const { mode, systemMode } = useColorScheme();
	const resolvedMode = mode === 'system' ? systemMode : mode;

	/** STATES **/
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
	const [searchPointerFocus, setSearchPointerFocus] = useState(false);
	const headerRef = useRef<HTMLElement>(null);
	const isHome = router.pathname === '/';
	const showSearch = router.pathname !== '/account/join';

	useEffect(() => {
		let frame = 0;
		const update = () => {
			const progress = Math.min(1, Math.max(0, window.scrollY / 180));
			headerRef.current?.style.setProperty('--header-progress', String(progress));
		};
		const onScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', onScroll);
		};
	}, [router.asPath, device]);
	const user = useReactiveVar(userVar);
	const cartCount = useReactiveVar(cartCountVar);

	/** APOLLO REQUESTS **/
	useQuery(GET_MY_CART, {
		fetchPolicy: 'cache-and-network',
		skip: !user?.sub,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			if (data?.getMyCart) cartCountVar(data.getMyCart.totalQuantity);
		},
	});

	/** HANDLERS **/
	const searchProductsHandler = (searchText: string) => {
		const text = searchText.trim();
		void router.push({
			pathname: '/product',
			query: text ? { text } : {},
		});
	};

	const mobileMenuOpenHandler = () => {
		setMobileMenuOpen(true);
	};

	const mobileMenuCloseHandler = () => {
		setMobileMenuOpen(false);
	};

	useEffect(() => {
		const closeSearchOnNavigation = () => setMobileSearchOpen(false);
		router.events.on('routeChangeStart', closeSearchOnNavigation);
		return () => router.events.off('routeChangeStart', closeSearchOnNavigation);
	}, [router.events]);

	useEffect(() => {
		if (!resolvedMode) return;
		const palette = resolvedMode === 'dark' ? darkColors : colors;
		const themeColor = isHome && device === 'mobile' ? palette['hero-background'] : palette.canvas;
		document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor);
	}, [resolvedMode, isHome, device]);

	const searchForm = (
		<form className="storefront-search" role="search"
			id={device === 'mobile' ? 'mobile-product-search' : undefined}
			data-pointer-focus={searchPointerFocus ? 'true' : undefined}
			onPointerDown={() => setSearchPointerFocus(true)}
			onKeyDown={(event) => {
				if (event.key === 'Tab') setSearchPointerFocus(false);
				if (event.key === 'Escape' && device === 'mobile') setMobileSearchOpen(false);
			}}
			onBlur={() => setSearchPointerFocus(false)}
			onSubmit={(event: FormEvent<HTMLFormElement>) => {
				event.preventDefault();
				searchProductsHandler(String(new FormData(event.currentTarget).get('search') ?? ''));
				if (device === 'mobile') setMobileSearchOpen(false);
			}}
		>
			<input name="search" type="search" aria-label={t('nav.search')} placeholder={t(device === 'mobile' ? 'nav.searchPlaceholder' : 'nav.search')} autoFocus={device === 'mobile' && mobileSearchOpen} />
			<button type="submit" aria-label={t('nav.submitSearch')}><SearchRoundedIcon /></button>
		</form>
	);

	const compactSearch = (
		<form className="storefront-search storefront-search--compact" role="search" onSubmit={(event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			searchProductsHandler(String(new FormData(event.currentTarget).get('search') ?? ''));
		}}>
			<input name="search" type="search" aria-label={t('nav.search')} placeholder={t('nav.search')} />
			<button type="submit" aria-label={t('nav.submitSearch')}><SearchRoundedIcon /></button>
		</form>
	);

	const categoryNavigation = (
		<Box className="header-liquid-nav">
			<LiquidNavbar
				layout="desktop"
				label={t('nav.categories')}
				active={desktopNavigationActive(router.pathname, router.query)}
				items={[
					{ label: t('nav.products'), href: '/product' },
					{ label: t('nav.new'), href: '/product?sort=createdAt' },
					{ label: t('nav.best'), href: '/product?sort=productSold' },
					{ label: t('nav.community'), href: '/pet' },
					{ label: t('nav.help'), href: '/cs' },
				]}
			/>
		</Box>
	);

	if (device === 'mobile') {
		/** RENDER MOBILE **/
		return (
			<Stack component="header" ref={headerRef} className={`site-header site-header--mobile${isHome ? ' site-header--home' : ''}`}>
				<Box className="header-main container">
					<Stack direction="row" component={Link} href="/" className="brand" aria-label={t('nav.home')}>
						<PetsRoundedIcon className="brand__mark" />
						<Stack component="span" className="brand__text">
							<Typography component="strong">PetNest</Typography>
							<Typography component="small">Korea</Typography>
						</Stack>
					</Stack>
					<Stack direction="row" component="nav" className="header-actions" aria-label={t('nav.shoppingActions')}>
						{showSearch && (
							<IconButton
								className="mobile-search-toggle"
								onClick={() => setMobileSearchOpen((open) => !open)}
								aria-label={t(mobileSearchOpen ? 'nav.closeSearch' : 'nav.search')}
								aria-expanded={mobileSearchOpen}
								aria-controls="mobile-product-search"
							>
								<SearchRoundedIcon />
							</IconButton>
						)}
						<ThemeToggle />
						<NotificationBell />
					</Stack>
					<IconButton className="mobile-menu" onClick={mobileMenuOpenHandler} aria-label={t('nav.openMenu')} aria-expanded={mobileMenuOpen}>
						<MenuRoundedIcon />
					</IconButton>
				</Box>
				{showSearch && mobileSearchOpen && searchForm}
				<MobileMenu
					open={mobileMenuOpen}
					authenticated={Boolean(user?.sub)}
					cartCount={cartCount}
					closeHandler={mobileMenuCloseHandler}
					searchProductsHandler={searchProductsHandler}
				/>
			</Stack>
		);
	} else {
		/** RENDER PC **/
		return (
			<Stack component="header" ref={headerRef} className={`site-header site-header--pc${isHome ? ' site-header--home' : ''} site-header--inline`}>
				<Box className={`header-main container${isHome ? ' header-main--home' : ''}`}>
					{isHome && ['left', 'right'].map(side => (
						<Image
							key={side}
							src="/img/corgi-peeking.png"
							alt=""
							aria-hidden="true"
							width={335}
							height={236}
							className={`header-corgi header-corgi--${side}`}
							draggable={false}
							unoptimized
						/>
					))}
					<Stack direction="row" component={Link} href="/" className="brand" aria-label={t('nav.home')}>
						<PetsRoundedIcon className="brand__mark" />
						<Stack component="span" className="brand__text">
							<Typography component="strong">PetNest</Typography>
							<Typography component="small">Korea</Typography>
						</Stack>
					</Stack>
					{isHome ? (
						<>
							<div className="home-header-center">{categoryNavigation}</div>
							<div className="home-header-right">
								<div className="home-header-tools">
									{compactSearch}
									<ThemeToggle />
									<LanguageSwitcher />
								</div>
								<Stack direction="row" component="nav" className="header-actions home-header-account" aria-label={t('nav.accountNavigation')}>
									<Stack component={Link} href="/mypage?category=myFavorites" aria-label={t('nav.favorites')}>
										<FavoriteBorderRoundedIcon /><Typography component="span">{t('nav.favorites')}</Typography>
									</Stack>
									<Stack component={Link} href={user?.sub ? '/mypage' : '/account/join'} aria-label={t(user?.sub ? 'nav.account' : 'nav.login')}>
										<PersonOutlineRoundedIcon /><Typography component="span">{t(user?.sub ? 'nav.account' : 'nav.login')}</Typography>
									</Stack>
									<Stack component={Link} href="/cart" aria-label={t('nav.shoppingCart')} className="cart-link">
										<ShoppingCartOutlinedIcon /><Typography component="span">{t('nav.cart')}</Typography><Typography component="b">{cartCount}</Typography>
									</Stack>
								</Stack>
							</div>
						</>
					) : (
						<>
							{showSearch && searchForm}
							{categoryNavigation}
							<Stack direction="row" component="nav" className="header-actions" aria-label={t('nav.accountNavigation')}>
								<ThemeToggle /><LanguageSwitcher /><NotificationBell />
								<Stack component={Link} href="/mypage?category=myFavorites" aria-label={t('nav.favorites')}><FavoriteBorderRoundedIcon /><Typography component="span">{t('nav.favorites')}</Typography></Stack>
								<Stack component={Link} href={user?.sub ? '/mypage' : '/account/join'} aria-label={t(user?.sub ? 'nav.account' : 'nav.login')}><PersonOutlineRoundedIcon /><Typography component="span">{t(user?.sub ? 'nav.account' : 'nav.login')}</Typography></Stack>
								<Stack component={Link} href="/cart" aria-label={t('nav.shoppingCart')} className="cart-link"><ShoppingCartOutlinedIcon /><Typography component="span">{t('nav.cart')}</Typography><Typography component="b">{cartCount}</Typography></Stack>
							</Stack>
						</>
					)}
				</Box>
			</Stack>
		);
	}
};

export default Top;
