import { ChangeEvent, useState } from 'react';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { Alert, Box, Button, CircularProgress, IconButton, Pagination, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';

import { userVar } from '../../../apollo/store';
import { LIKE_TARGET_PET, LIKE_TARGET_PRODUCT } from '../../../apollo/user/mutation';
import { GET_FAVORITE_PETS, GET_FAVORITE_PRODUCTS } from '../../../apollo/user/query';
import { REACT_APP_API_URL } from '../../config';
import { Message } from '../../enums/common.enum';
import { PetListingType } from '../../enums/pet.enum';
import { ProductStatus } from '../../enums/product.enum';
import { sweetMixinErrorAlert } from '../../sweetAlert';
import { T } from '../../types/common';
import { FavoriteInquiry } from '../../types/like/like.input';
import { Pet } from '../../types/pet/pet';
import { Product } from '../../types/product/product';
import { formatterStr } from '../../utils';
import { useTranslation } from '../../i18n';
import useAddToCart from '../../hooks/useAddToCart';

const MyFavorites = () => {
	const { t, errorText, label } = useTranslation();

	/** STATES **/
	const [searchFavorites, setSearchFavorites] = useState<FavoriteInquiry>({ page: 1, limit: 6 });
	const [favoriteType, setFavoriteType] = useState<'pets' | 'products'>('products');
	const [favoritePets, setFavoritePets] = useState<Pet[]>([]);
	const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([]);
	const [petTotal, setPetTotal] = useState(0);
	const [productTotal, setProductTotal] = useState(0);
	const [removingId, setRemovingId] = useState('');
	const user = useReactiveVar(userVar);

	/** APOLLO REQUESTS **/
	const [likeTargetPet] = useMutation(LIKE_TARGET_PET);
	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);
	const { addProductToCart, addToCartLoading } = useAddToCart();
	const {
		loading: getFavoritePetsLoading,
		error: getFavoritePetsError,
		refetch: getFavoritePetsRefetch,
	} = useQuery(GET_FAVORITE_PETS, {
		fetchPolicy: 'network-only',
		variables: { input: searchFavorites },
		skip: !user?.sub || favoriteType !== 'pets',
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setFavoritePets(data?.getFavoritePets?.list ?? []);
			setPetTotal(data?.getFavoritePets?.metaCounter[0]?.total ?? 0);
		},
	});
	const {
		loading: getFavoriteProductsLoading,
		error: getFavoriteProductsError,
		refetch: getFavoriteProductsRefetch,
	} = useQuery(GET_FAVORITE_PRODUCTS, {
		fetchPolicy: 'network-only',
		variables: { input: searchFavorites },
		skip: !user?.sub || favoriteType !== 'products',
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setFavoriteProducts(data?.getFavoriteProducts?.list ?? []);
			setProductTotal(data?.getFavoriteProducts?.metaCounter[0]?.total ?? 0);
		},
	});

	/** HANDLERS **/
	const paginationHandler = (_event: ChangeEvent<unknown>, page: number) => {
		setSearchFavorites({ ...searchFavorites, page });
	};

	const removeFavoriteHandler = async (petId: string) => {
		try {
			if (!petId) return;
			if (!user?.sub) throw new Error(Message.NOT_AUTHENTICATED);

			setRemovingId(petId);
			await likeTargetPet({ variables: { petId } });
			if (favoritePets.length === 1 && searchFavorites.page > 1) {
				setSearchFavorites({ ...searchFavorites, page: searchFavorites.page - 1 });
			} else {
				await getFavoritePetsRefetch({ input: searchFavorites });
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally {
			setRemovingId('');
		}
	};

	const removeFavoriteProductHandler = async (productId: string) => {
		try {
			if (!productId) return;
			if (!user?.sub) throw new Error(Message.NOT_AUTHENTICATED);

			setRemovingId(productId);
			await likeTargetProduct({ variables: { productId } });
			if (favoriteProducts.length === 1 && searchFavorites.page > 1) {
				setSearchFavorites({ ...searchFavorites, page: searchFavorites.page - 1 });
			} else {
				await getFavoriteProductsRefetch({ input: searchFavorites });
			}
		} catch (error) {
			const message = error instanceof Error ? error.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally {
			setRemovingId('');
		}
	};

	const favoriteTypeHandler = (type: 'pets' | 'products') => {
		setFavoriteType(type);
		setSearchFavorites({ ...searchFavorites, page: 1 });
	};

	/** COMPUTED VALUES **/
	const activeItems = favoriteType === 'products' ? favoriteProducts : favoritePets;
	const total = favoriteType === 'products' ? productTotal : petTotal;
	const getFavoritesLoading = favoriteType === 'products' ? getFavoriteProductsLoading : getFavoritePetsLoading;
	const getFavoritesError = favoriteType === 'products' ? getFavoriteProductsError : getFavoritePetsError;
	const totalPages = Math.ceil(total / searchFavorites.limit);
	const favoritesContent = (
		<>
			<Stack direction="row" className="my-favorites__tabs">
				<Button className={favoriteType === 'products' ? 'active' : ''} onClick={() => favoriteTypeHandler('products')}>{t('ui.products')}</Button>
				<Button className={favoriteType === 'pets' ? 'active' : ''} onClick={() => favoriteTypeHandler('pets')}>{t('ui.petListings')}</Button>
			</Stack>
			{getFavoritesLoading && !activeItems.length ? (
				<Stack className="my-favorites__state" role="status"><CircularProgress color="primary" /></Stack>
			) : getFavoritesError ? (
				<Alert severity="error">{t('ui.favoritesCouldNotBeLoaded')}</Alert>
			) : activeItems.length ? (
				<>
					<Box className="my-favorites__table" role="table" aria-label={t('ui.myFavorites')}>
						<Box className="my-favorites__table-head" role="row">
							<Typography role="columnheader">{t(favoriteType === 'products' ? 'ui.product' : 'ui.petListings')}</Typography>
							<Typography role="columnheader">{t('ui.price')}</Typography>
							<Typography role="columnheader">{t('ui.stockStatus')}</Typography>
							<Typography role="columnheader">{t('ui.actions')}</Typography>
						</Box>
						{favoriteType === 'products' ? favoriteProducts.map((product) => {
							const availableVariant = product.productVariants.find((variant) => variant.stock > 0);
							const productPrice = product.productVariants.length
								? Math.min(...product.productVariants.map((variant) => variant.price))
								: 0;
							const inStock = product.productStatus === ProductStatus.ACTIVE && Boolean(availableVariant);
							const imagePath = product.productImages[0]
								? `${REACT_APP_API_URL}/${product.productImages[0]}`
								: '/img/banner/home-hero.png';
							return (
								<Box className="my-favorites__row" role="row" key={product._id}>
									<Box className="my-favorites__item-cell" role="cell">
										<IconButton className="my-favorites__remove" onClick={() => void removeFavoriteProductHandler(product._id)} disabled={Boolean(removingId)} aria-label={`${t('ui.removeFromFavorites')}: ${product.productName}`}>
											{removingId === product._id ? <CircularProgress size={18} /> : <CloseRoundedIcon />}
										</IconButton>
										<Box component={Link} href={{ pathname: '/product/detail', query: { id: product._id } }} className="my-favorites__product-link">
											<Image src={imagePath} alt="" width={80} height={80} unoptimized />
											<Typography component="span">{product.productName}</Typography>
										</Box>
									</Box>
									<Typography className="my-favorites__price" role="cell">₩{formatterStr(productPrice)}</Typography>
									<Typography className={`my-favorites__stock${inStock ? ' is-available' : ''}`} role="cell">{t(inStock ? 'ui.inStock' : 'ui.soldOut')}</Typography>
									<Box className="my-favorites__actions" role="cell">
										<Button
											variant="contained"
											startIcon={<ShoppingBagOutlinedIcon />}
											onClick={() => void addProductToCart(product)}
											disabled={!inStock || addToCartLoading || Boolean(removingId)}
										>
											{addToCartLoading ? t('ui.adding') : product.productVariants.length > 1 ? t('ui.chooseAnOption') : t('ui.addToCart')}
										</Button>
									</Box>
								</Box>
							);
						}) : favoritePets.map((pet) => {
							const imagePath = pet.petImages[0] ? `${REACT_APP_API_URL}/${pet.petImages[0]}` : '/img/banner/home-hero.png';
							const petPrice = pet.petListingType === PetListingType.ADOPTION ? t('ui.freeAdoption') : `₩${formatterStr(pet.petPrice)}`;
							return (
								<Box className="my-favorites__row my-favorites__row--pet" role="row" key={pet._id}>
									<Box className="my-favorites__item-cell" role="cell">
										<IconButton className="my-favorites__remove" onClick={() => void removeFavoriteHandler(pet._id)} disabled={Boolean(removingId)} aria-label={`${t('ui.removeFromFavorites')}: ${pet.petName}`}>
											{removingId === pet._id ? <CircularProgress size={18} /> : <CloseRoundedIcon />}
										</IconButton>
										<Box component={Link} href={{ pathname: '/pet/detail', query: { id: pet._id } }} className="my-favorites__product-link">
											<Image src={imagePath} alt="" width={80} height={80} unoptimized />
											<Stack component="span" className="my-favorites__pet-name">
												<Typography component="span">{pet.petName}</Typography>
												<Typography component="span">{pet.petTitle}</Typography>
											</Stack>
										</Box>
									</Box>
									<Typography className="my-favorites__price" role="cell">{petPrice}</Typography>
									<Typography className="my-favorites__stock" role="cell">{label(pet.petStatus)}</Typography>
									<Box className="my-favorites__actions" role="cell">
										<Button component={Link} href={`/pet/detail?id=${encodeURIComponent(pet._id)}`} variant="outlined">{t('ui.view')}</Button>
									</Box>
								</Box>
							);
						})}
					</Box>
					{totalPages > 0 && (
						<Stack direction="row" className="my-favorites__pagination">
							<Pagination page={searchFavorites.page} count={totalPages} onChange={paginationHandler} color="primary" shape="rounded" />
							<Typography>{t('counts.saved', { count: total })}</Typography>
						</Stack>
					)}
				</>
			) : (
				<Stack className="my-favorites__state">
					<FavoriteRoundedIcon />
					<Typography component="h2">{t(favoriteType === 'products' ? 'message.noFavoriteProducts' : 'message.noFavoritePets')}</Typography>
					<Typography>{t('ui.itemsYouSaveWillAppearHere')}</Typography>
					<Button component={Link} href={favoriteType === 'products' ? '/product' : '/pet'} variant="contained">{t(favoriteType === 'products' ? 'ui.browseProducts' : 'ui.exploreCommunity')}</Button>
				</Stack>
			)}
		</>
	);

	return (
		<Box className="my-favorites">
			<Box className="my-favorites__heading">
				<Typography component="h1">{t('ui.myFavorites')}</Typography>
				<Typography>{t('ui.productsAndPetListingsYouSaved')}</Typography>
			</Box>
			{favoritesContent}
		</Box>
	);
};

export default MyFavorites;
