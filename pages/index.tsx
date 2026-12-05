import type { NextPage } from 'next';
import { Stack } from '@mui/material';

import Agents from '../libs/components/homepage/Agents';
import AboutPetNest from '../libs/components/homepage/AboutPetNest';
import BestSellers from '../libs/components/homepage/BestSellers';
import Benefits from '../libs/components/homepage/Benefits';
import CommunityPets from '../libs/components/homepage/CommunityPets';
import Hero from '../libs/components/homepage/Hero';
import PetCareTips from '../libs/components/homepage/PetCareTips';
import PetVideo from '../libs/components/homepage/PetVideo';
import withLayoutHome from '../libs/components/layout/LayoutHome';
import useDeviceDetect from '../libs/hooks/useDeviceDetect';

const Home: NextPage = () => {
	const device = useDeviceDetect();

	return (
		<Stack component="main" className={`home-page home-page--${device === 'mobile' ? 'mobile' : 'pc'}`}>
			<Hero />
			<BestSellers />
			<Benefits />
			<AboutPetNest />
			<PetCareTips />
			<CommunityPets />
			<Agents />
			<PetVideo />
		</Stack>
	);
};

export default withLayoutHome(Home);
