import { useMutation, useReactiveVar } from '@apollo/client';
import { useRouter } from 'next/router';

import { cartCountVar, userVar } from '../../apollo/store';
import { ADD_TO_CART } from '../../apollo/user/mutation';
import { Message } from '../enums/common.enum';
import { ProductStatus } from '../enums/product.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../sweetAlert';
import { AddToCartInput } from '../types/cart/cart.input';
import { T } from '../types/common';
import { Product } from '../types/product/product';
import { useTranslation } from '../i18n';

const useAddToCart = () => {
	const { t, errorText } = useTranslation();
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [addToCart, { loading }] = useMutation(ADD_TO_CART, {
		onCompleted: (data: T) => {
			if (data?.addToCart) cartCountVar(data.addToCart.totalQuantity);
		},
	});

	const addProductToCart = async (product: Product) => {
		try {
			if (!user?.sub) throw new Error(Message.NOT_AUTHENTICATED);
			if (product.productVariants.length > 1) {
				await router.push({ pathname: '/product/detail', query: { id: product._id } });
				return;
			}

			const variant = product.productVariants[0];
			if (!variant?.sku || variant.stock < 1 || product.productStatus !== ProductStatus.ACTIVE) return;

			const input: AddToCartInput = { productId: product._id, sku: variant.sku, quantity: 1 };
			await addToCart({ variables: { input } });
			await sweetTopSmallSuccessAlert(t('ui.addedToCart'), 800);
		} catch (error) {
			const message = error instanceof Error ? error.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	return { addProductToCart, addToCartLoading: loading };
};

export default useAddToCart;
