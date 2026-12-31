import { ChangeEvent, FormEvent, useState } from 'react';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Alert, Avatar, Box, Button, CircularProgress, LinearProgress, Pagination, Rating, Stack, TextField, Typography } from '@mui/material';
import Link from 'next/link';

import { userVar } from '../../../apollo/store';
import { CREATE_COMMENT } from '../../../apollo/user/mutation';
import { GET_COMMENTS } from '../../../apollo/user/query';
import { REACT_APP_API_URL } from '../../config';
import { CommentGroup } from '../../enums/comment.enum';
import { Direction, Message } from '../../enums/common.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { Comment } from '../../types/comment/comment';
import { CommentInput, CommentsInquiry } from '../../types/comment/comment.input';
import { T } from '../../types/common';
import { useTranslation } from '../../i18n';

interface ProductReviewsProps {
	productId: string;
	ownerId: string;
	averageRating: number;
	onReviewCreated: () => Promise<void>;
}

const ProductReviews = (props: ProductReviewsProps) => {
	const { t, locale, errorText } = useTranslation();
	const { productId, ownerId, averageRating, onReviewCreated } = props;

	/** STATES **/
	const user = useReactiveVar(userVar);
	const [reviewPage, setReviewPage] = useState(1);
	const [reviewText, setReviewText] = useState('');
	const [reviewRating, setReviewRating] = useState<number | null>(5);
	const [reviews, setReviews] = useState<Comment[]>([]);
	const [reviewTotal, setReviewTotal] = useState(0);

	/** APOLLO REQUESTS **/
	const [createComment, { loading: createCommentLoading }] = useMutation(CREATE_COMMENT);
	const reviewInquiry: CommentsInquiry = {
		page: reviewPage,
		limit: 5,
		sort: 'createdAt',
		direction: Direction.DESC,
		search: { commentRefId: productId },
	};
	const {
		loading: getCommentsLoading,
		error: getCommentsError,
		refetch: getCommentsRefetch,
	} = useQuery(GET_COMMENTS, {
		fetchPolicy: 'network-only',
		variables: { input: reviewInquiry },
		skip: !productId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			if (data?.getComments?.list) setReviews(data.getComments.list);
			setReviewTotal(data?.getComments?.metaCounter[0]?.total ?? 0);
		},
	});

	/** HANDLERS **/
	const reviewSubmitHandler = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		try {
			if (!user?.sub) throw new Error(Message.NOT_AUTHENTICATED);
			if (!reviewRating || !reviewText.trim()) return;

			const input: CommentInput = {
				commentGroup: CommentGroup.PRODUCT,
				commentContent: reviewText.trim(),
				commentRating: reviewRating,
				commentRefId: productId,
			};
			await createComment({ variables: { input } });
			setReviewText('');
			setReviewRating(5);
			if (reviewPage > 1) setReviewPage(1);
			else await getCommentsRefetch({ input: reviewInquiry });
			await onReviewCreated();
			await sweetTopSmallSuccessAlert(t('ui.reviewPosted'), 800);
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	const paginationHandler = (_event: ChangeEvent<unknown>, page: number) => {
		setReviewPage(page);
	};

	/** COMPUTED VALUES **/
	const totalPages = Math.ceil(reviewTotal / reviewInquiry.limit);
	const hasCompleteReviewData = !getCommentsLoading && !getCommentsError && reviews.length === reviewTotal;
	const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({
		rating,
		count: hasCompleteReviewData
			? reviews.filter((review) => review.commentRating === rating).length
			: 0,
	}));
	const ratedReviewTotal = ratingCounts.reduce((total, item) => total + item.count, 0);
	const canWriteReview = Boolean(user?.sub && user.sub !== ownerId);
	const signInHref = `/account/join?referrer=${encodeURIComponent(`/product/detail?id=${productId}`)}`;
	const content = (
		<Box className="product-reviews__layout">
			<Box className="product-reviews__summary">
				<Typography component="h2">{t('ui.averageRating')}</Typography>
				<Stack direction="row" className="product-reviews__overview">
					<Typography component="strong" className="product-reviews__average">{averageRating.toFixed(1)}</Typography>
					<Stack className="product-reviews__overview-detail">
						<Rating value={averageRating} readOnly precision={0.1} size="medium" />
						<Typography>{t('counts.reviews', { count: reviewTotal })}</Typography>
					</Stack>
				</Stack>

				{getCommentsLoading ? (
					<Stack className="product-reviews__distribution-state" aria-live="polite">
						<CircularProgress size={18} />
						<Typography>{t('ui.loadingReviews')}</Typography>
					</Stack>
				) : !getCommentsError && hasCompleteReviewData ? (
					<Stack className="product-reviews__distribution" aria-label={t('ui.ratingDistribution')}>
						{ratingCounts.map(({ rating, count }) => {
							const percentage = ratedReviewTotal ? Math.round((count / ratedReviewTotal) * 100) : 0;
							return (
								<Stack direction="row" className="product-reviews__distribution-row" key={rating}>
									<Typography>{rating}</Typography>
									<LinearProgress variant="determinate" value={percentage} aria-label={t('mui.rating', { count: rating })} />
									<Typography>{percentage}%</Typography>
								</Stack>
							);
						})}
					</Stack>
				) : !getCommentsError ? (
					<Typography className="product-reviews__distribution-unavailable">{t('ui.ratingDistributionUnavailable')}</Typography>
				) : null}

				<Box className="product-reviews__write">
					<Typography component="h3">{t('ui.writeYourReview')}</Typography>
					<Typography className="product-reviews__write-description">{t('ui.shareYourExperienceWithThisProduct')}</Typography>
					{canWriteReview ? (
						<Stack component="form" className="product-reviews__form" onSubmit={reviewSubmitHandler}>
							<Stack direction="row" className="product-reviews__rating-input">
								<Typography component="strong">{t('ui.yourRating')}</Typography>
								<Rating value={reviewRating} onChange={(_event, value) => setReviewRating(value)} />
							</Stack>
							<TextField
								value={reviewText}
								onChange={(event) => setReviewText(event.target.value)}
								placeholder={t('ui.whatDidYouLikeAboutThisProduct')}
								multiline
								rows={3}
								fullWidth
								slotProps={{ htmlInput: { maxLength: 500, 'aria-label': t('common.writeReview') } }}
							/>
							<Button type="submit" variant="contained" disabled={!reviewRating || !reviewText.trim() || createCommentLoading}>
								{createCommentLoading ? t('ui.posting') : t('ui.postReview')}
							</Button>
						</Stack>
					) : !user?.sub ? (
						<Stack direction="row" className="product-reviews__sign-in">
							<Typography>{t('ui.signInToReviewThisProduct')}</Typography>
							<Button component={Link} href={signInHref} variant="outlined">{t('ui.signIn')}</Button>
						</Stack>
					) : (
						<Alert severity="info" className="product-reviews__owner-message">{t('ui.youCannotReviewYourOwnProduct')}</Alert>
					)}
				</Box>
			</Box>

			<Box className="product-reviews__feedback">
				<Typography component="h2">{t('ui.customerFeedback')}</Typography>
				{getCommentsLoading && !reviews.length ? (
					<Stack className="product-reviews__state" role="status"><CircularProgress color="primary" /></Stack>
				) : getCommentsError ? (
					<Alert severity="error">{t('ui.reviewsCouldNotBeLoaded')}</Alert>
				) : reviews.length ? (
					<>
						<Stack className="product-reviews__list">
							{reviews.map((review) => {
								const author = review.memberData?.memberNick ?? t('common.member');
								const avatar = review.memberData?.memberImage
									? `${REACT_APP_API_URL}/${review.memberData.memberImage}`
									: undefined;
								const rating = review.commentRating ?? 0;

								return (
									<Stack component="article" className="product-reviews__item" key={review._id}>
										<Stack direction="row" className="product-reviews__item-heading">
											<Stack direction="row" className="product-reviews__identity">
												<Avatar component={Link} href={`/member/detail?id=${review.memberId}`} src={avatar} alt={author}>
													{author.charAt(0).toUpperCase()}
												</Avatar>
												<Stack className="product-reviews__author">
													<Typography component={Link} href={`/member/detail?id=${review.memberId}`}>{author}</Typography>
													<Typography>{new Date(review.createdAt).toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Seoul' })}</Typography>
												</Stack>
											</Stack>
											<Rating value={rating} readOnly size="small" aria-label={t('mui.rating', { count: rating })} />
										</Stack>
										<Typography className="product-reviews__text">{review.commentContent}</Typography>
									</Stack>
								);
							})}
						</Stack>
						{totalPages > 1 && <Pagination page={reviewPage} count={totalPages} onChange={paginationHandler} color="primary" shape="rounded" />}
					</>
				) : (
					<Typography className="product-reviews__empty">{t('ui.noReviewsYetBeTheFirstToShare')}</Typography>
				)}
			</Box>
		</Box>
	);

	return <Box component="section" className="product-reviews">{content}</Box>;
};

export default ProductReviews;
