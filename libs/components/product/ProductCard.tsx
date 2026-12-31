import { useReactiveVar } from '@apollo/client';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import { Box, Button, Chip, IconButton, Rating, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';

import { userVar } from '../../../apollo/store';
import { REACT_APP_API_URL } from '../../config';
import { ProductStatus } from '../../enums/product.enum';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { CustomJwtPayload } from '../../types/customJwtPayload';
import { Product } from '../../types/product/product';
import { formatterStr } from '../../utils';
import { useTranslation } from '../../i18n';

interface ProductCardType {
	product: Product;
	showFavorite?: boolean;
	favoritePlacement?: 'image' | 'details';
	catalog?: boolean;
	adding?: boolean;
	onAddToCart?: (product: Product) => Promise<void>;
	likeTargetProduct?: (user: CustomJwtPayload | null, productId: string) => Promise<void>;
}

const ProductCard = (props: ProductCardType) => {
	const { t, label } = useTranslation();
	const { product, showFavorite = true, favoritePlacement = 'image', catalog = false, adding = false, onAddToCart, likeTargetProduct } = props;
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);

	/** COMPUTED VALUES **/
	const isFavorite = Boolean(product.meLiked?.[0]?.myFavorite);
	const imagePath = product.productImages[0]
		? `${REACT_APP_API_URL}/${product.productImages[0]}`
		: '/img/banner/home-hero.png';
	const productPrice = product.productVariants.length
		? Math.min(...product.productVariants.map((variant) => variant.price))
		: 0;
	const isSoldOut = !product.productVariants.some((variant) => variant.stock > 0);
	const hasValidCartTarget = product.productVariants.length > 1 || Boolean(product.productVariants[0]?.sku);
	const canAddToCart = product.productStatus === ProductStatus.ACTIVE && !isSoldOut && hasValidCartTarget && Boolean(onAddToCart);
	const detailHref = { pathname: '/product/detail', query: { id: product._id } };
	const ratingLabel = `${product.productRating.toFixed(1)} (${product.productReviews})`;
	const price = <Typography component="strong">₩{formatterStr(productPrice)}</Typography>;
	const rating = (
		<Typography className="product-card__rating" aria-label={`${t('mui.rating', { count: product.productRating })}, ${product.productReviews}`}>
			<Box component="span" aria-hidden="true">★</Box> {ratingLabel}
		</Typography>
	);
	const favoriteButton = showFavorite && likeTargetProduct ? (
		<IconButton
			className={`product-card__favorite${isFavorite ? ' active' : ''}${favoritePlacement === 'details' ? ' product-card__favorite--details' : ''}`}
			onClick={() => void likeTargetProduct(user, product._id)}
			aria-label={isFavorite ? t('ui.removeFromFavorites') : t('ui.addToFavorites')}
		>
			{isFavorite ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
		</IconButton>
	) : null;

	const isMobile = device === 'mobile';

	return (
		<Stack component="article" className={`product-card ${isMobile ? 'product-card--mobile' : 'product-card--pc'}${catalog ? ' product-card--catalog' : ''}`}>
			{!catalog && favoritePlacement === 'image' && favoriteButton}
			<Box component={Link} href={detailHref} className="product-card__image">
				<Image src={imagePath} alt={product.productName} fill sizes={isMobile ? '50vw' : '(max-width: 1100px) 30vw, 240px'} unoptimized />
				{isSoldOut && <Chip className="product-card__stock" label={t('ui.soldOut')} size="small" />}
			</Box>
			{catalog ? (
				<Stack className="product-card__content product-card__catalog-content">
					<Stack className="product-card__catalog-heading" direction="row" alignItems="baseline" justifyContent="space-between">
						<Typography component={Link} href={detailHref} className="product-card__title">{product.productName}</Typography>
						{product.productVariants.length > 0 && price}
					</Stack>
					<Chip className="product-card__category" label={label(product.productType)} size="small" />
					<Stack className="product-card__catalog-rating" direction="row" alignItems="center">
						<Rating value={product.productRating} precision={0.5} readOnly size="small" aria-label={t('mui.rating', { count: product.productRating })} />
						<Typography component="span">{product.productRating.toFixed(1)} ({product.productReviews})</Typography>
					</Stack>
					{product.productDesc?.trim() && <Typography className="product-card__description">{product.productDesc}</Typography>}
					<Button
						variant="contained"
						className="product-card__view product-card__add"
						startIcon={<AddShoppingCartOutlinedIcon />}
						disabled={!canAddToCart || adding}
						onClick={() => onAddToCart && void onAddToCart(product)}
					>
						{adding ? t('ui.adding') : t('ui.addToCart')}
					</Button>
				</Stack>
			) : (
				<Stack className="product-card__content">
					<Typography component={Link} href={detailHref} className="product-card__title">{product.productName}</Typography>
					{favoritePlacement === 'details' ? (
						<Box className="product-card__summary--with-favorite">
							<Box className="product-card__summary-content">
								{price}
								{rating}
							</Box>
							{favoriteButton}
						</Box>
					) : <>{price}{rating}</>}
					<Button href={`/product/detail?id=${encodeURIComponent(product._id)}`} variant="contained" className="product-card__view">{t('ui.view')}</Button>
				</Stack>
			)}
		</Stack>
	);
};

export default ProductCard;
