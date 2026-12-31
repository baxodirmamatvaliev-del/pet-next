import Link from 'next/link';
import dynamic from 'next/dynamic';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import HeadphonesOutlinedIcon from '@mui/icons-material/HeadphonesOutlined';
import { useTranslation } from '../i18n';

const FuzzyCritterFooter = dynamic(() => import('./common/FuzzyCritterFooter'));

interface FooterProps {
	showSupportNav?: boolean;
}

const Footer = ({ showSupportNav = false }: FooterProps) => {
	const { t } = useTranslation();

	return (
		<>
		{showSupportNav && <nav className="footer-support" aria-label={t('nav.help')}>
			<Link href="/cs?tab=ask" className="footer-support__item">
				<span className="footer-support__icon" aria-hidden="true"><LocalShippingOutlinedIcon /></span>
				<span>{t('benefits.deliveryTitle')}</span>
			</Link>
			<Link href="/cs?tab=ask" className="footer-support__item">
				<span className="footer-support__icon" aria-hidden="true"><AutorenewOutlinedIcon /></span>
				<span>{t('benefits.returnsTitle')}</span>
			</Link>
			<Link href="/cs" className="footer-support__item">
				<span className="footer-support__icon" aria-hidden="true"><HeadphonesOutlinedIcon /></span>
				<span>{t('nav.help')}</span>
			</Link>
		</nav>}
		<FuzzyCritterFooter
			wordmark="PetNest"
			name="PetNest Korea"
			tagline={`${t('ui.everythingTheyLove')} ${t('ui.happyPetsHappyFamilies')}`}
			footerLabel={t('footer.navigation')}
			instructions={t('footer.critterInstructions')}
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
