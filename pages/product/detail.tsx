import { useState } from 'react';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, CircularProgress, IconButton, Stack, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { NextPage } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';

import { cartCountVar, userVar } from '../../apollo/store';
import { ADD_TO_CART, LIKE_TARGET_PRODUCT } from '../../apollo/user/mutation';
import { GET_MEMBER, GET_PRODUCT, GET_PRODUCTS } from '../../apollo/user/query';
import withLayoutFull from '../../libs/components/layout/LayoutFull';
import ProductCard from '../../libs/components/product/ProductCard';
import ProductReviews from '../../libs/components/product/ProductReviews';
import { REACT_APP_API_URL } from '../../libs/config';
import { Direction, Message } from '../../libs/enums/common.enum';
import useDeviceDetect from '../../libs/hooks/useDeviceDetect';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import { AddToCartInput } from '../../libs/types/cart/cart.input';
import { T } from '../../libs/types/common';
import { Member } from '../../libs/types/member/member';
import { Product } from '../../libs/types/product/product';
import { CustomJwtPayload } from '../../libs/types/customJwtPayload';
import { formatterStr } from '../../libs/utils';
import { useTranslation } from '../../libs/i18n';

const ProductDetail: NextPage = () => {
	const { t, errorText } = useTranslation();
	const router = useRouter();
	const device = useDeviceDetect();
	const productId = typeof router.query.id === 'string' ? router.query.id : '';

	/** STATES **/
	const [product, setProduct] = useState<Product | null>(null);
	const [slideImage, setSlideImage] = useState('');
	const [selectedSku, setSelectedSku] = useState('');
	const [quantity, setQuantity] = useState(1);
	const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
	const [seller, setSeller] = useState<Member | null>(null);
	const user = useReactiveVar(userVar);

	/** APOLLO REQUESTS **/
	const [addToCart, { loading: addToCartLoading }] = useMutation(ADD_TO_CART, {
		onCompleted: (data: T) => {
			if (data?.addToCart) cartCountVar(data.addToCart.totalQuantity);
		},
	});
	const [likeTargetProduct, { loading: likeTargetProductLoading }] = useMutation(LIKE_TARGET_PRODUCT);
	const {
		error: getProductError,
		refetch: getProductRefetch,
	} = useQuery(GET_PRODUCT, {
		fetchPolicy: 'network-only',
		variables: { productId },
		skip: !productId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			if (data?.getProduct) {
				setProduct(data.getProduct);
				setSlideImage(data.getProduct.productImages[0] ?? '');
				setSelectedSku('');
				setQuantity(1);
			}
		},
	});
	const { refetch: getProductsRefetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: {
			input: {
				page: 1,
				limit: 5,
				sort: 'createdAt',
				direction: Direction.DESC,
				search: { categoryList: product?.productCategory ? [product.productCategory] : [] },
			},
		},
		skip: !productId || !product || product._id !== productId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setRelatedProducts(data?.getProducts?.list ?? []);
		},
	});
	useQuery(GET_MEMBER, {
		fetchPolicy: 'cache-and-network',
		variables: { memberId: product?.memberId ?? '' },
		skip: !product?.memberId,
		onCompleted: (data: T) => setSeller(data?.getMember ?? null),
	});

	/** HANDLERS **/
	const changeImageHandler = (image: string) => {
		setSlideImage(image);
	};

	const variantSelectHandler = (sku: string) => {
		setSelectedSku(sku);
		setQuantity(1);
	};

	const decreaseQuantityHandler = () => {
		if (quantity > 1) setQuantity(quantity - 1);
	};

	const increaseQuantityHandler = (stock: number) => {
		if (quantity < stock) setQuantity(quantity + 1);
	};

	const addToCartHandler = async () => {
		try {
			if (!user?.sub) throw new Error(Message.NOT_AUTHENTICATED);
			if (!product || !activeVariant?.sku) return;

			const input: AddToCartInput = {
				productId: product._id,
				sku: activeVariant.sku,
				quantity,
			};

			await addToCart({ variables: { input } });
			await sweetTopSmallSuccessAlert(t('ui.addedToCart'), 800);
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	const reviewCreatedHandler = async () => {
		await getProductRefetch({ productId });
	};

	const likeProductHandler = async (authUser: CustomJwtPayload | null, id: string) => {
		try {
			if (!id) return;
			if (!authUser?.sub) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProduct({ variables: { productId: id } });
			if (id === productId) await getProductRefetch({ productId });
			await getProductsRefetch();
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	/** COMPUTED VALUES **/
	const activeVariant = product?.productVariants.find((variant) => variant.sku === selectedSku)
		?? product?.productVariants[0];
	const isOutOfStock = !activeVariant || activeVariant.stock < 1;
	const visibleRelatedProducts = relatedProducts
		.filter((item) => item._id !== productId && item.productCategory === product?.productCategory)
		.slice(0, 4);
	const imagePath = slideImage
		? `${REACT_APP_API_URL}/${slideImage}`
		: '/img/banner/home-hero.png';
	const sellerName = seller && seller._id === product?.memberId ? seller.memberNick : t('ui.seller');
	const isFavorite = Boolean(product?.meLiked?.[0]?.myFavorite);

	if (!router.isReady || !productId || (product?._id !== productId && !getProductError)) {
		return (
			<Stack className="product-detail-state">
				<CircularProgress color="primary" />
			</Stack>
		);
	}

	if (getProductError || !product) {
		return (
			<Box className="product-detail-state container">
				<Alert severity="error">{t('ui.productCouldNotBeLoaded')}</Alert>
			</Box>
		);
	}

	const productInfo = (
		<Stack className="product-detail__info">
			<Typography component="h1">{product.productName}</Typography>
			<Typography className="product-detail__rating">
				<Box component="span" aria-hidden="true">★</Box> {product.productRating.toFixed(1)} ({t('counts.reviews', { count: product.productReviews })})
			</Typography>
			{product.productDesc && <Typography className="product-detail__summary">{product.productDesc}</Typography>}
			<Typography component="strong" className="product-detail__price">
				₩{formatterStr(activeVariant?.price ?? 0)}
			</Typography>
			<Typography className="product-detail__seller">
				{t('ui.soldBy')} <Link href={`/member/detail?id=${product.memberId}&category=products`}>{sellerName}</Link>
			</Typography>

			<Box className="product-variants">
				<Typography component="strong">{t('ui.chooseAnOption')}</Typography>
				<Stack direction="row">
					{product.productVariants.map((variant) => (
						<Button
							variant={variant.sku === activeVariant?.sku ? 'contained' : 'outlined'}
							onClick={() => variantSelectHandler(variant.sku)}
							key={variant.sku}
						>
							{[variant.color, variant.size].filter(Boolean).join(' / ') || variant.sku}
						</Button>
					))}
				</Stack>
				<Typography className="product-detail__stock" aria-live="polite">
					{t('counts.inStock', { count: activeVariant?.stock ?? 0 })}
				</Typography>
			</Box>

			<Stack direction="row" className="product-detail__cart-action">
				<Stack direction="row" className="product-detail__quantity">
					<IconButton onClick={decreaseQuantityHandler} disabled={quantity === 1 || isOutOfStock} aria-label={t('ui.decreaseQuantity')}>
						<RemoveRoundedIcon />
					</IconButton>
					<Typography>{quantity}</Typography>
					<IconButton onClick={() => increaseQuantityHandler(activeVariant?.stock ?? 0)} disabled={quantity >= (activeVariant?.stock ?? 0)} aria-label={t('ui.increaseQuantity')}>
						<AddRoundedIcon />
					</IconButton>
				</Stack>
				<Button variant="contained" startIcon={<ShoppingBagOutlinedIcon />} onClick={addToCartHandler} disabled={isOutOfStock || addToCartLoading}>
					{addToCartLoading ? t('ui.adding') : t('ui.addToCart')}
				</Button>
				<IconButton className={`product-detail__favorite ${isFavorite ? 'active' : ''}`} onClick={() => void likeProductHandler(user, productId)} disabled={likeTargetProductLoading} aria-label={isFavorite ? t('ui.removeFromFavorites') : t('ui.addToFavorites')}>
					{isFavorite ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
				</IconButton>
			</Stack>

			<Box className="product-detail__accordions">
				<Accordion disableGutters>
					<AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
						{t('ui.productInformation')}
					</AccordionSummary>
					<AccordionDetails>
						<Typography>{product.productDesc || t('ui.productDetailsUnavailable')}</Typography>
					</AccordionDetails>
				</Accordion>
				<Accordion disableGutters>
					<AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
						{t('ui.shipping')}
					</AccordionSummary>
					<AccordionDetails>
						<Typography>{t('benefits.deliveryDescription')}</Typography>
					</AccordionDetails>
				</Accordion>
				<Accordion disableGutters>
					<AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
						{t('benefits.returnsTitle')}
					</AccordionSummary>
					<AccordionDetails>
						<Typography>{t('benefits.returnsDescription')}</Typography>
					</AccordionDetails>
				</Accordion>
			</Box>

			{user?.sub === product.memberId && (
				<Button component={Link} href={`/product/edit?id=${product._id}`} variant="outlined" className="product-detail__edit">
					{t('ui.editProduct')}
				</Button>
			)}
		</Stack>
	);

	/** RENDER MOBILE **/
	if (device === 'mobile') {
		return (
			<Box component="main" className="product-detail-page product-detail-page--mobile container">
				<Typography className="product-detail-page__breadcrumb">
					<Link href="/">{t('ui.home')}</Link> / <Link href="/product">{t('ui.shop')}</Link> / {product.productName}
				</Typography>

				<Box className="product-detail product-detail--mobile">
					<Box className="product-gallery">
						<Box className="product-gallery__main">
							<Image src={imagePath} alt={product.productName} fill sizes="100vw" priority unoptimized />
						</Box>
						<Stack component="div" role="group" aria-label={t('ui.productImages')} className="product-gallery__thumbs">
							{product.productImages.map((image, index) => (
								<Button
									className={image === slideImage ? 'active' : ''}
									onClick={() => changeImageHandler(image)}
									aria-label={`${product.productName} ${index + 1}`}
									aria-pressed={image === slideImage}
									key={image}
								>
									<Image src={`${REACT_APP_API_URL}/${image}`} alt="" fill sizes="72px" unoptimized />
								</Button>
							))}
						</Stack>
					</Box>

					{productInfo}
				</Box>
				<ProductReviews productId={product._id} ownerId={product.memberId} averageRating={product.productRating} onReviewCreated={reviewCreatedHandler} />
				{visibleRelatedProducts.length > 0 && (
					<Box component="section" className="product-related">
						<Stack direction="row" className="product-related__heading">
							<Typography component="h2">{t('ui.youMayAlsoLike')}</Typography>
							<Link href="/product">{t('ui.viewAllProducts')}</Link>
						</Stack>
						<Box className="product-related__grid">
							{visibleRelatedProducts.map((item) => <ProductCard product={item} likeTargetProduct={likeProductHandler} key={item._id} />)}
						</Box>
					</Box>
				)}
			</Box>
		);
	} else {
		/** RENDER PC **/
		return (
			<Box component="main" className="product-detail-page container">
				<Typography className="product-detail-page__breadcrumb">
					<Link href="/">{t('ui.home')}</Link> / <Link href="/product">{t('ui.shop')}</Link> / {product.productName}
				</Typography>

				<Box className="product-detail">
					<Box className="product-gallery">
						<Box className="product-gallery__main">
							<Image
								src={imagePath}
								alt={product.productName}
								fill
								sizes="(max-width: 1023px) 100vw, 440px"
								priority
								unoptimized
							/>
						</Box>
						<Stack component="div" role="group" aria-label={t('ui.productImages')} className="product-gallery__thumbs">
							{product.productImages.map((image, index) => (
								<Button
									className={image === slideImage ? 'active' : ''}
									onClick={() => changeImageHandler(image)}
									aria-label={`${product.productName} ${index + 1}`}
									aria-pressed={image === slideImage}
									key={image}
								>
									<Image src={`${REACT_APP_API_URL}/${image}`} alt="" fill sizes="72px" unoptimized />
								</Button>
							))}
						</Stack>
					</Box>

					{productInfo}
				</Box>
				<ProductReviews productId={product._id} ownerId={product.memberId} averageRating={product.productRating} onReviewCreated={reviewCreatedHandler} />
				{visibleRelatedProducts.length > 0 && (
					<Box component="section" className="product-related">
						<Stack direction="row" className="product-related__heading">
							<Typography component="h2">{t('ui.youMayAlsoLike')}</Typography>
							<Link href="/product">{t('ui.viewAllProducts')}</Link>
						</Stack>
						<Box className="product-related__grid">
							{visibleRelatedProducts.map((item) => <ProductCard product={item} likeTargetProduct={likeProductHandler} key={item._id} />)}
						</Box>
					</Box>
				)}
			</Box>
		);
	}
};

export default withLayoutFull(ProductDetail);
