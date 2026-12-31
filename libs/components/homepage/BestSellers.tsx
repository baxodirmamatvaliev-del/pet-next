import ListingError from '../common/ListingError';
import BestSellerCard from './BestSellerCard';
import { useState } from 'react';
import { useQuery } from '@apollo/client';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Box, Stack, Typography } from '@mui/material';
import Link from 'next/link';

import { GET_PRODUCTS } from '../../../apollo/user/query';
import { Direction } from '../../enums/common.enum';
import { T } from '../../types/common';
import { Product } from '../../types/product/product';
import { ProductsInquiry } from '../../types/product/product.input';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import useAddToCart from '../../hooks/useAddToCart';
import { useTranslation } from '../../i18n';

interface BestSellersProps {
	initialInput?: ProductsInquiry;
}

const BestSellers = (props: BestSellersProps) => {
	const { t } = useTranslation();
	const { initialInput = BestSellers.defaultProps.initialInput } = props;
	const device = useDeviceDetect();
	const { addProductToCart, addToCartLoading } = useAddToCart();

	/** STATES **/
	const [products, setProducts] = useState<Product[]>([]);

	/** APOLLO REQUESTS **/
	const {
		loading: getProductsLoading,
		error: getProductsError,
		refetch: getProductsRefetch,
	} = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: initialInput },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			if (data?.getProducts?.list) setProducts(data.getProducts.list);
		},
	});

	/** COMPUTED VALUES **/
	const productContent = getProductsLoading && !products.length ? (
		<Typography className="product-message">{t('ui.loadingProducts')}</Typography>
	) : getProductsError ? (
		<ListingError className="product-message product-message--error" message={t('ui.productsCouldNotBeLoaded')} onRetry={() => getProductsRefetch()} />
	) : products.length ? (
		<Box className="best-sellers__grid">
			{products.slice(0, 4).map((product) => (
				<BestSellerCard product={product} adding={addToCartLoading} onAddToCart={addProductToCart} key={product._id} />
			))}
		</Box>
	) : (
		<Typography className="product-message">{t('ui.noProductsAvailableYet')}</Typography>
	);

	if (device === 'mobile') {
		/** RENDER MOBILE **/
		return (
			<Stack component="section" className="best-sellers best-sellers--mobile container" aria-live="polite" aria-busy={getProductsLoading}>
				<Stack direction="row" className="section-heading">
					<Box>
						<Typography component="span">{t('ui.customerFavorites')}</Typography>
						<Typography component="h2">{t('nav.best')}</Typography>
					</Box>
					<Stack direction="row" component={Link} href="/product?sort=productSold">
						{t('ui.viewAll')}<ArrowForwardRoundedIcon />
					</Stack>
				</Stack>
				{productContent}
			</Stack>
		);
	} else {
		/** RENDER PC **/
		return (
			<Stack component="section" className="best-sellers best-sellers--pc container" aria-live="polite" aria-busy={getProductsLoading}>
				<Stack direction="row" className="section-heading">
					<Box>
						<Typography component="span">{t('ui.customerFavorites')}</Typography>
						<Typography component="h2">{t('nav.best')}</Typography>
					</Box>
					<Stack direction="row" component={Link} href="/product?sort=productSold">
						{t('ui.viewAll')}<ArrowForwardRoundedIcon />
					</Stack>
				</Stack>
				{productContent}
			</Stack>
		);
	}
};

BestSellers.defaultProps = {
	initialInput: {
		page: 1,
		limit: 4,
		sort: 'productSold',
		direction: Direction.DESC,
		search: {},
	},
};

export default BestSellers;
