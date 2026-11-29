// Adapted from the user-supplied 21st.dev Tabbed Feature Categories source.
// Original pill/card color transitions retained; no separate license notice was supplied.
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AssignmentReturnOutlinedIcon from '@mui/icons-material/AssignmentReturnOutlined';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import PetsRoundedIcon from '@mui/icons-material/PetsRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import { Tab, Tabs } from '@mui/material';
import Link from 'next/link';
import { useState } from 'react';
import { useTranslation } from '../../i18n';

type Category = 'shopping' | 'community' | 'support';
type Feature = {
	id: string;
	title: string;
	description: string;
	icon: typeof PetsRoundedIcon;
	href?: string;
	action?: () => void;
};

const openLiveChat = () => {
	const trigger = document.querySelector<HTMLButtonElement>('.chat-button[aria-controls="live-chat"]');
	if (!trigger) return;
	trigger.focus();
	if (trigger.getAttribute('aria-expanded') !== 'true') trigger.click();
};

const Benefits = () => {
	const { t } = useTranslation();
	const [category, setCategory] = useState<Category>('shopping');
	const tabs: { value: Category; label: string; features: Feature[] }[] = [
		{ value: 'shopping', label: t('services.shopping'), features: [
			{
				id: 'delivery',
				title: t('benefits.deliveryTitle'),
				description: t('benefits.deliveryDescription'),
				icon: LocalShippingRoundedIcon,
				href: '/cs?tab=ask',
			},
			{
				id: 'orders',
				title: t('benefits.ordersTitle'),
				description: t('benefits.ordersDescription'),
				icon: Inventory2OutlinedIcon,
				href: '/mypage?category=myOrders',
			},
			{
				id: 'returns',
				title: t('benefits.returnsTitle'),
				description: t('benefits.returnsDescription'),
				icon: AssignmentReturnOutlinedIcon,
				href: '/cs?tab=ask',
			},
		] },
		{ value: 'community', label: t('services.community'), features: [
			{
				id: 'pets',
				title: t('services.petsTitle'),
				description: t('services.petsDescription'),
				icon: PetsRoundedIcon,
				href: '/pet',
			},
			{
				id: 'sellers',
				title: t('services.sellersTitle'),
				description: t('services.sellersDescription'),
				icon: StorefrontOutlinedIcon,
				href: '/#agents',
			},
			{
				id: 'favorites',
				title: t('nav.favorites'),
				description: t('services.favoritesDescription'),
				icon: FavoriteBorderRoundedIcon,
				href: '/mypage?category=myFavorites',
			},
		] },
		{ value: 'support', label: t('services.support'), features: [
			{
				id: 'help',
				title: t('nav.help'),
				description: t('services.helpDescription'),
				icon: SupportAgentRoundedIcon,
				href: '/cs',
			},
			{
				id: 'chat',
				title: t('services.chatTitle'),
				description: t('services.chatDescription'),
				icon: ChatBubbleOutlineRoundedIcon,
				action: openLiveChat,
			},
			{
				id: 'account',
				title: t('services.accountTitle'),
				description: t('services.accountDescription'),
				icon: AccountCircleOutlinedIcon,
				href: '/mypage?category=myProfile',
			},
		] },
	];

	return (
		<section className="petnest-services container" aria-labelledby="petnest-services-heading">
			<header className="petnest-services__header">
				<span className="petnest-services__badge"><PetsRoundedIcon aria-hidden="true" />PetNest</span>
				<h2 id="petnest-services-heading">{t('services.heading')}</h2>
				<p>{t('services.description')}</p>
			</header>
			<Tabs value={category} onChange={(_, value: Category) => setCategory(value)}
				selectionFollowsFocus className="petnest-services__tabs" aria-labelledby="petnest-services-heading">
				{tabs.map(tab => (
					<Tab disableRipple key={tab.value} value={tab.value} label={tab.label}
						id={`service-tab-${tab.value}`} aria-controls={`service-panel-${tab.value}`} />
				))}
			</Tabs>
			{tabs.map(tab => (
				<div key={tab.value} id={`service-panel-${tab.value}`} role="tabpanel" tabIndex={0}
					aria-labelledby={`service-tab-${tab.value}`} hidden={category !== tab.value} className="petnest-services__panel">
					{category === tab.value && (
						<div className="petnest-services__grid">
							{tab.features.map(({ id, title, description, icon: Icon, href, action }) => {
								const content = <>
									<span className="petnest-services__icon"><Icon aria-hidden="true" /></span>
									<span className="petnest-services__copy"><span className="petnest-services__title" role="heading" aria-level={3}>{title}</span><span className="petnest-services__description">{description}</span></span>
									<span className="petnest-services__action">{t(href ? 'services.viewDetails' : 'services.openChat')}<ArrowForwardRoundedIcon aria-hidden="true" /></span>
								</>;
								return href ? (
									<Link key={id} href={href} className="petnest-services__card">{content}</Link>
								) : (
									<button key={id} type="button" onClick={action} aria-controls="live-chat" className="petnest-services__card">{content}</button>
								);
							})}
						</div>
					)}
				</div>
			))}
		</section>
	);
};

export default Benefits;
