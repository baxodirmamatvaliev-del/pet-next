import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useTranslation } from '../i18n';

const FuzzyCritterFooter = dynamic(() => import('./common/FuzzyCritterFooter'));

const Footer = () => {
	const { t } = useTranslation();

	return (
		<>
		<nav className="footer-support" aria-label={t('nav.help')}>
			<Link href="/cs?tab=ask">{t('benefits.deliveryTitle')}</Link>
			<Link href="/cs?tab=ask">{t('benefits.returnsTitle')}</Link>
			<Link href="/cs">{t('nav.help')}</Link>
		</nav>
		<FuzzyCritterFooter
			wordmark="PetNest"
			name="PetNest Korea"
			tagline={`${t('ui.everythingTheyLove')} ${t('ui.happyPetsHappyFamilies')}`}
			copyright={t('ui.2026PetnestKoreaAllRightsReserved')}
			footerLabel={t('footer.navigation')}
			instructions={t('footer.critterInstructions')}
			dropLabel={t('footer.dropAgain')}
			columns={[
				{ title: t('ui.shop'), links: [
					{ label: t('nav.dogs'), href: '/product?category=DOG' },
					{ label: t('nav.cats'), href: '/product?category=CAT' },
					{ label: t('nav.best'), href: '/product?sort=productSold' },
				] },
				{ title: t('ui.yourAccount'), links: [
					{ label: t('ui.myOrders'), href: '/mypage?category=myOrders' },
					{ label: t('nav.favorites'), href: '/mypage?category=myFavorites' },
					{ label: t('ui.myProfile'), href: '/mypage?category=myProfile' },
				] },
				{ title: t('ui.explore'), links: [
					{ label: t('nav.community'), href: '/pet' },
					{ label: t('ui.seller'), href: '/#agents' },
					{ label: t('nav.help'), href: '/cs' },
					{ label: t('ui.createListing'), href: '/pet/create' },
				] },
			]}
		/>
		</>
	);
};

export default Footer;
