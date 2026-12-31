import { ChangeEvent, useState } from 'react';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { Alert, Box, Button, CircularProgress, IconButton, Pagination, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';

import { userVar } from '../../../apollo/store';
import { LIKE_TARGET_PRODUCT } from '../../../apollo/user/mutation';
import { GET_VISITED_PETS, GET_VISITED_PRODUCTS } from '../../../apollo/user/query';
import { REACT_APP_API_URL } from '../../config';
import { Message } from '../../enums/common.enum';
import { PetListingType } from '../../enums/pet.enum';
import { ProductStatus } from '../../enums/product.enum';
import useAddToCart from '../../hooks/useAddToCart';
import { useTranslation } from '../../i18n';
import { sweetMixinErrorAlert } from '../../sweetAlert';
import { T } from '../../types/common';
import { Pet } from '../../types/pet/pet';
import { OrdinaryInquiry } from '../../types/pet/pet.input';
import { Product } from '../../types/product/product';
import { formatterStr } from '../../utils';

const RecentlyVisited = () => {
	const { t, errorText, label } = useTranslation();
	const [searchVisited, setSearchVisited] = useState<OrdinaryInquiry>({ page: 1, limit: 6 });
	const [visitedType, setVisitedType] = useState<'pets' | 'products'>('products');
	const [visitedPets, setVisitedPets] = useState<Pet[]>([]);
	const [visitedProducts, setVisitedProducts] = useState<Product[]>([]);
	const [petTotal, setPetTotal] = useState(0);
	const [productTotal, setProductTotal] = useState(0);
	const user = useReactiveVar(userVar);
	const { addProductToCart, addToCartLoading } = useAddToCart();

	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);
	const {
		loading: getVisitedPetsLoading,
		error: getVisitedPetsError,
	} = useQuery(GET_VISITED_PETS, {
		fetchPolicy: 'network-only',
		variables: { input: searchVisited },
		skip: !user?.sub || visitedType !== 'pets',
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setVisitedPets(data?.getVisitedPets?.list ?? []);
			setPetTotal(data?.getVisitedPets?.metaCounter[0]?.total ?? 0);
		},
	});
	const {
		loading: getVisitedProductsLoading,
		error: getVisitedProductsError,
		refetch: getVisitedProductsRefetch,
	} = useQuery(GET_VISITED_PRODUCTS, {
		fetchPolicy: 'network-only',
		variables: { input: searchVisited },
		skip: !user?.sub || visitedType !== 'products',
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setVisitedProducts(data?.getVisitedProducts?.list ?? []);
			setProductTotal(data?.getVisitedProducts?.metaCounter[0]?.total ?? 0);
		},
	});

	const paginationHandler = (_event: ChangeEvent<unknown>, page: number) => {
		setSearchVisited({ ...searchVisited, page });
	};

	const visitedTypeHandler = (type: 'pets' | 'products') => {
		setVisitedType(type);
		setSearchVisited({ ...searchVisited, page: 1 });
	};

	const likeProductHandler = async (productId: string) => {
		try {
			if (!productId) return;
			if (!user?.sub) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProduct({ variables: { productId } });
			await getVisitedProductsRefetch({ input: searchVisited });
		} catch (error) {
			const message = error instanceof Error ? error.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	const activeItems = visitedType === 'products' ? visitedProducts : visitedPets;
	const total = visitedType === 'products' ? productTotal : petTotal;
	const loading = visitedType === 'products' ? getVisitedProductsLoading : getVisitedPetsLoading;
	const error = visitedType === 'products' ? getVisitedProductsError : getVisitedPetsError;
	const totalPages = Math.ceil(total / searchVisited.limit);

	return (
		<Box className="recently-visited">
			<Box className="recently-visited__heading">
				<Typography component="h1">{t('ui.recentlyVisited')}</Typography>
				<Typography>{t('ui.productsAndPetListingsYouViewedRecently')}</Typography>
			</Box>
			<Box className="my-favorites recently-visited__content">
				<Stack direction="row" className="my-favorites__tabs">
					<Button className={visitedType === 'products' ? 'active' : ''} onClick={() => visitedTypeHandler('products')}>{t('ui.products')}</Button>
					<Button className={visitedType === 'pets' ? 'active' : ''} onClick={() => visitedTypeHandler('pets')}>{t('ui.petListings')}</Button>
				</Stack>
				{loading && !activeItems.length ? (
					<Stack className="my-favorites__state" role="status"><CircularProgress color="primary" /></Stack>
				) : error ? (
					<Alert severity="error">{t('ui.recentlyVisitedItemsCouldNotBeLoaded')}</Alert>
				) : activeItems.length ? (
					<>
						<Box className="my-favorites__table recently-visited__table" role="table" aria-label={t('ui.recentlyVisited')}>
							<Box className="my-favorites__table-head recently-visited__table-head" role="row">
								<Typography role="columnheader">{t(visitedType === 'products' ? 'ui.product' : 'ui.petListings')}</Typography>
								<Typography role="columnheader">{t('ui.price')}</Typography>
								{visitedType === 'products' && <Typography role="columnheader">{t('ui.rating')}</Typography>}
								<Typography role="columnheader">{t('ui.stockStatus')}</Typography>
								<Typography role="columnheader">{t('ui.actions')}</Typography>
							</Box>
							{visitedType === 'products' ? visitedProducts.map((product) => {
								const availableVariant = product.productVariants.find((variant) => variant.stock > 0);
								const productPrice = product.productVariants.length
									? Math.min(...product.productVariants.map((variant) => variant.price))
									: 0;
								const inStock = product.productStatus === ProductStatus.ACTIVE && Boolean(availableVariant);
								const isFavorite = Boolean(product.meLiked?.[0]?.myFavorite);
								const imagePath = product.productImages[0]
									? `${REACT_APP_API_URL}/${product.productImages[0]}`
									: '/img/banner/home-hero.png';
								return (
									<Box className="my-favorites__row recently-visited__product-row" role="row" key={product._id}>
										<Box className="my-favorites__item-cell" role="cell">
											<IconButton
												className={`recently-visited__favorite${isFavorite ? ' is-active' : ''}`}
												aria-label={`${t(isFavorite ? 'ui.removeFromFavorites' : 'ui.addToFavorites')}: ${product.productName}`}
												onClick={() => void likeProductHandler(product._id)}
											>
												{isFavorite ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
											</IconButton>
											<Box component={Link} href={{ pathname: '/product/detail', query: { id: product._id } }} className="my-favorites__product-link">
												<Image src={imagePath} alt="" width={80} height={80} unoptimized />
												<Typography component="span">{product.productName}</Typography>
											</Box>
										</Box>
										<Typography className="my-favorites__price" role="cell">₩{formatterStr(productPrice)}</Typography>
										<Stack className="recently-visited__rating" role="cell" aria-label={t('mui.rating', { count: product.productRating })}>
											<Typography component="span" aria-hidden="true">★</Typography>
											<Typography component="span">{product.productRating.toFixed(1)}</Typography>
											<Typography component="span">({product.productReviews})</Typography>
										</Stack>
										<Typography className={`my-favorites__stock${inStock ? ' is-available' : ''}`} role="cell">{t(inStock ? 'ui.inStock' : 'ui.soldOut')}</Typography>
										<Box className="my-favorites__actions" role="cell">
											<Button
												variant="contained"
												startIcon={<ShoppingBagOutlinedIcon />}
												onClick={() => void addProductToCart(product)}
												disabled={!inStock || addToCartLoading}
											>
												{addToCartLoading ? t('ui.adding') : product.productVariants.length > 1 ? t('ui.chooseAnOption') : t('ui.addToCart')}
											</Button>
										</Box>
									</Box>
								);
							}) : visitedPets.map((pet) => {
								const imagePath = pet.petImages[0] ? `${REACT_APP_API_URL}/${pet.petImages[0]}` : '/img/banner/home-hero.png';
								const petPrice = pet.petListingType === PetListingType.ADOPTION ? t('ui.freeAdoption') : `₩${formatterStr(pet.petPrice)}`;
								return (
									<Box className="my-favorites__row my-favorites__row--pet recently-visited__pet-row" role="row" key={pet._id}>
										<Box className="my-favorites__item-cell" role="cell">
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
								<Pagination page={searchVisited.page} count={totalPages} onChange={paginationHandler} color="primary" shape="rounded" />
								<Typography>{t('counts.viewed', { count: total })}</Typography>
							</Stack>
						)}
					</>
				) : (
					<Stack className="my-favorites__state">
						<HistoryRoundedIcon />
						<Typography component="h2">{t(visitedType === 'products' ? 'message.noVisitedProducts' : 'message.noVisitedPets')}</Typography>
						<Typography>{t('ui.itemsYouOpenWillAppearHere')}</Typography>
						<Button component={Link} href={visitedType === 'products' ? '/product' : '/pet'} variant="contained">{t(visitedType === 'products' ? 'ui.browseProducts' : 'ui.exploreCommunity')}</Button>
					</Stack>
				)}
			</Box>
		</Box>
	);
};

export default RecentlyVisited;
