import { Button, Rating, Stack, Typography } from '@mui/material';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import Image from 'next/image';
import Link from 'next/link';

import { REACT_APP_API_URL } from '../../config';
import { ProductStatus } from '../../enums/product.enum';
import { Product } from '../../types/product/product';
import { formatterStr } from '../../utils';
import { useTranslation } from '../../i18n';

interface BestSellerCardProps {
	product: Product;
	adding: boolean;
	onAddToCart: (product: Product) => Promise<void>;
}

const BestSellerCard = ({ product, adding, onAddToCart }: BestSellerCardProps) => {
	const { t } = useTranslation();
	const detailHref = { pathname: '/product/detail', query: { id: product._id } };
	const availableVariant = product.productVariants.find((variant) => variant.stock > 0 && Boolean(variant.sku));
	const hasAvailableVariant = Boolean(availableVariant) || product.productVariants.some((variant) => variant.stock > 0);
	const productPrice = product.productVariants.length
		? Math.min(...product.productVariants.map((variant) => variant.price))
		: 0;
	const canAddToCart = product.productStatus === ProductStatus.ACTIVE && hasAvailableVariant;
	const imagePath = product.productImages[0] ? `${REACT_APP_API_URL}/${product.productImages[0]}` : null;

	return (
		<Stack component="article" className="best-seller-card">
			<Link href={detailHref} className="best-seller-card__image" aria-label={product.productName}>
				{imagePath ? <Image src={imagePath} alt={product.productName} fill sizes="(max-width: 760px) 46vw, (max-width: 1100px) 30vw, 24vw" unoptimized /> : null}
			</Link>
			<Stack className="best-seller-card__content">
				<Stack className="best-seller-card__rating" direction="row" alignItems="center" spacing={0.75}>
					<Rating value={product.productRating} precision={0.5} readOnly size="small" aria-label={t('mui.rating', { count: product.productRating })} />
					<Typography component="span">{product.productRating.toFixed(1)}</Typography>
				</Stack>
				<Stack className="best-seller-card__title-row" direction="row" alignItems="baseline" justifyContent="space-between" spacing={1}>
					<Typography component={Link} href={detailHref} className="best-seller-card__title">{product.productName}</Typography>
					<Typography component="strong" className="best-seller-card__price">₩{formatterStr(productPrice)}</Typography>
				</Stack>
				{product.productDesc?.trim() && (
					<Typography className="best-seller-card__description">{product.productDesc}</Typography>
				)}
				<Button
					className="best-seller-card__add"
					variant="contained"
					startIcon={<AddShoppingCartOutlinedIcon />}
					href={product.productVariants.length > 1 ? `/product/detail?id=${encodeURIComponent(product._id)}` : undefined}
					disabled={!canAddToCart || adding}
					onClick={product.productVariants.length > 1 ? undefined : () => void onAddToCart(product)}
				>
					{adding ? t('ui.adding') : t('ui.addToCart')}
				</Button>
			</Stack>
		</Stack>
	);
};

export default BestSellerCard;
