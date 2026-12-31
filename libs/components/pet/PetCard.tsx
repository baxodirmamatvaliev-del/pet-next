import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';

import { REACT_APP_API_URL } from '../../config';
import { PetListingType } from '../../enums/pet.enum';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Pet } from '../../types/pet/pet';
import { formatterStr } from '../../utils';
import { useTranslation } from '../../i18n';

interface PetCardProps {
	pet: Pet;
	variant?: 'homepage-community';
}

const PetCard = (props: PetCardProps) => {
	const { t, label } = useTranslation();
	const { pet, variant } = props;
	const device = useDeviceDetect();
	const isCommunityCard = variant === 'homepage-community';
	const cardClassName = `pet-card pet-card--${device === 'mobile' ? 'mobile' : 'pc'}${isCommunityCard ? ' pet-card--homepage-community' : ''}`;
	const imagePath = pet.petImages[0]
		? `${REACT_APP_API_URL}/${pet.petImages[0]}`
		: '/img/banner/home-hero.png';
	const petAge = typeof pet.petAgeMonths === 'number' ? t('message.ageMonths', { count: pet.petAgeMonths }) : t('ui.ageNotListed');
	const petPrice = pet.petListingType === PetListingType.ADOPTION
		? t('ui.freeAdoption')
		: `₩${formatterStr(pet.petPrice)}`;
	const petDescription = pet.petDesc?.trim() || pet.petTitle;

	return (
		<Stack component="article" className={cardClassName}>
			<Box component={Link} href={{ pathname: '/pet/detail', query: { id: pet._id } }} className="pet-card__image">
				<Image src={imagePath} alt={pet.petName} fill sizes={device === 'mobile' ? '86vw' : '33vw'} unoptimized />
				<Chip label={pet.petListingType === PetListingType.ADOPTION ? t('ui.adoption') : t('ui.saleListingType')} className="pet-card__status" />
			</Box>
			<Stack className="pet-card__content">
				<Stack direction="row" className="pet-card__heading">
					<Box component={Link} href={{ pathname: '/pet/detail', query: { id: pet._id } }} className="pet-card__identity">
						<Typography component="h2">{pet.petName}</Typography>
						<Typography>{pet.petBreed ?? label(pet.petType)}</Typography>
					</Box>
					<Typography component="strong">{petPrice}</Typography>
				</Stack>
				<Typography className="pet-card__title">{isCommunityCard ? petDescription : pet.petTitle}</Typography>
				<Stack direction="row" className="pet-card__meta">
					<Typography><LocationOnOutlinedIcon /> {label(pet.petLocation)}</Typography>
					<Typography>{label(pet.petGender)} · {petAge}</Typography>
				</Stack>
				<Stack direction="row" className="pet-card__stats">
					<Typography><FavoriteBorderRoundedIcon /> {pet.petLikes}</Typography>
					<Typography><VisibilityOutlinedIcon /> {pet.petViews}</Typography>
					<Box component={Link} href={`/member/detail?id=${pet.memberId}`} className="pet-card__owner">
						{pet.memberData?.memberNick ?? t('common.member')}
					</Box>
				</Stack>
				{isCommunityCard && (
					<Button
						component={Link}
						href={`/pet/detail?id=${pet._id}`}
						className="pet-card__view-details"
						endIcon={<ArrowForwardRoundedIcon />}
					>
						{t('ui.viewDetails')}
					</Button>
				)}
			</Stack>
		</Stack>
	);
};

export default PetCard;
