import { ChangeEvent, FormEvent, useState } from 'react';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import Script from 'next/script';
import axios from 'axios';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import PetsRoundedIcon from '@mui/icons-material/PetsRounded';
import {
	Alert,
	Avatar,
	Box,
	Button,
	CircularProgress,
	Stack,
	TextField,
	Typography,
} from '@mui/material';

import { userVar } from '../../../apollo/store';
import { REQUEST_MEMBER_EMAIL_VERIFICATION, UPDATE_MEMBER, VERIFY_MEMBER_EMAIL } from '../../../apollo/user/mutation';
import { GET_MEMBER, GET_MY_EMAIL } from '../../../apollo/user/query';
import { createGoogleAuthState, getValidAccessToken, linkGoogleAccount, setJwtToken } from '../../auth';
import { REACT_APP_API_GRAPHQL_URL, REACT_APP_API_URL } from '../../config';
import { Message } from '../../enums/common.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { T } from '../../types/common';
import { Member } from '../../types/member/member';
import { MemberUpdateInput } from '../../types/member/member.update';
import { useTranslation } from '../../i18n';

interface GoogleCodeClient {
	requestCode: () => void;
}

type GoogleWindow = Window & {
	google?: {
		accounts: {
			oauth2: {
				initCodeClient: (options: {
					client_id: string;
					scope: string;
					ux_mode: 'popup';
					callback: (response: { code?: string; error?: string }) => void;
					error_callback: (error: { type?: string }) => void;
				}) => GoogleCodeClient;
			};
		};
	};
};

const initialMemberUpdate: MemberUpdateInput = {
	memberFullName: '',
	memberImage: '',
	memberAddress: '',
	memberDesc: '',
};

const MAX_PROFILE_IMAGE_SIZE = 15_000_000;

const MyProfile = () => {
	const { t, errorText } = useTranslation();

	/** STATES **/
	const [member, setMember] = useState<Member | null>(null);
	const [memberUpdate, setMemberUpdate] = useState<MemberUpdateInput>(initialMemberUpdate);
	const [imageUploaderLoading, setImageUploaderLoading] = useState(false);
	const [emailInput, setEmailInput] = useState('');
	const [emailChallengeId, setEmailChallengeId] = useState('');
	const [emailCode, setEmailCode] = useState('');
	const [googleLinkLoading, setGoogleLinkLoading] = useState(false);
	const [googleScriptReady, setGoogleScriptReady] = useState(false);
	const user = useReactiveVar(userVar);

	/** APOLLO REQUESTS **/
	const [updateMember, { loading: updateMemberLoading }] = useMutation(UPDATE_MEMBER);
	const [requestEmailVerification, { loading: emailRequestLoading }] = useMutation(REQUEST_MEMBER_EMAIL_VERIFICATION);
	const [verifyMemberEmail, { loading: emailVerifyLoading }] = useMutation(VERIFY_MEMBER_EMAIL);
	const { data: emailData, refetch: refetchMyEmail } = useQuery(GET_MY_EMAIL, {
		fetchPolicy: 'network-only',
		skip: !user?.sub,
		onCompleted: (data) => setEmailInput(data?.getMyEmail?.email ?? ''),
	});
	const {
		loading: getMemberLoading,
		error: getMemberError,
	} = useQuery(GET_MEMBER, {
		fetchPolicy: 'network-only',
		variables: { memberId: user?.sub ?? '' },
		skip: !user?.sub,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			if (data?.getMember) {
				setMember(data.getMember);
				setMemberUpdate({
					memberFullName: data.getMember.memberFullName ?? '',
					memberImage: data.getMember.memberImage ?? '',
					memberAddress: data.getMember.memberAddress ?? '',
					memberDesc: data.getMember.memberDesc ?? '',
				});
			}
		},
	});

	/** HANDLERS **/
	const inputChangeHandler = (name: keyof MemberUpdateInput, value: string) => {
		setMemberUpdate((prev) => ({ ...prev, [name]: value }));
	};

	const cancelChangesHandler = () => {
		if (!member) return;
		setMemberUpdate({
			memberFullName: member.memberFullName ?? '',
			memberImage: member.memberImage ?? '',
			memberAddress: member.memberAddress ?? '',
			memberDesc: member.memberDesc ?? '',
		});
	};

	const uploadImageHandler = async (event: ChangeEvent<HTMLInputElement>) => {
		const input = event.currentTarget;
		try {
			const image = input.files?.[0];
			if (!image) return;
			setImageUploaderLoading(true);

			if (!['image/jpeg', 'image/png'].includes(image.type)) {
				throw new Error(t('ui.pleaseChooseJpgJpegOrPngImages'));
			}
			if (image.size > MAX_PROFILE_IMAGE_SIZE) {
				throw new Error(t('ui.profileImageMustBe15MbOrLess'));
			}

			const token = await getValidAccessToken();
			if (!token) throw new Error(Message.NOT_AUTHENTICATED);

			const formData = new FormData();
			formData.append('operations', JSON.stringify({
				query: `mutation ImageUploader($file: Upload!, $target: String!) {
					imageUploader(file: $file, target: $target)
				}`,
				variables: {
					file: null,
					target: 'member',
				},
			}));
			formData.append('map', JSON.stringify({
				'0': ['variables.file'],
			}));
			formData.append('0', image);

			const response = await axios.post(REACT_APP_API_GRAPHQL_URL, formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
					'apollo-require-preflight': true,
					Authorization: `Bearer ${token}`,
				},
				timeout: 60_000,
			});
			const responseImage = response.data?.data?.imageUploader;
			if (!responseImage) {
				throw new Error(response.data?.errors?.[0]?.message ?? Message.SOMETHING_WENT_WRONG);
			}

			setMemberUpdate((prev) => ({ ...prev, memberImage: responseImage }));
			await sweetTopSmallSuccessAlert(t('ui.profileImageUploaded'), 800);
		} catch (err) {
			let message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			if (axios.isAxiosError(err)) {
				const responseMessage = (err.response?.data as { errors?: { message?: string }[] } | undefined)
					?.errors?.[0]?.message;
				message = responseMessage
					?? (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT'
						? t('ui.profileImageUploadTimedOut')
						: t('ui.profileImageUploadFailed'));
			}
			await sweetMixinErrorAlert(errorText(message));
		} finally {
			input.value = '';
			setImageUploaderLoading(false);
		}
	};

	const requestEmailCodeHandler = async () => {
		try {
			const result = await requestEmailVerification({ variables: { input: { email: emailInput.trim() } } });
			const challengeId = result.data?.requestMemberEmailVerification?.challengeId;
			if (challengeId) {
				setEmailChallengeId(challengeId);
				setEmailCode('');
			} else {
				await sweetMixinErrorAlert(t('auth.codeCooldown', { seconds: result.data?.requestMemberEmailVerification?.retryAfterSeconds ?? 60 }));
				return;
			}
			await sweetTopSmallSuccessAlert(t('auth.checkEmail'), 1000);
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	const verifyEmailCodeHandler = async () => {
		try {
			await verifyMemberEmail({ variables: { input: { challengeId: emailChallengeId, code: emailCode } } });
			setEmailChallengeId('');
			setEmailCode('');
			await refetchMyEmail();
			await sweetTopSmallSuccessAlert(t('auth.emailVerified'), 1000);
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	const linkGoogleHandler = async () => {
		const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
		const google = (window as GoogleWindow).google;
		if (!clientId || !googleScriptReady || !google) {
			await sweetMixinErrorAlert(t('auth.googleNotConfigured'));
			return;
		}
		try {
			setGoogleLinkLoading(true);
			const state = await createGoogleAuthState();
			const client = google.accounts.oauth2.initCodeClient({
				client_id: clientId,
				scope: 'openid email profile',
				ux_mode: 'popup',
				callback: (result) => {
					void (async () => {
						try {
							if (result.error || !result.code) throw new Error(Message.SOMETHING_WENT_WRONG);
							await linkGoogleAccount(result.code, state);
							await sweetTopSmallSuccessAlert(t('auth.googleLinked'), 1000);
						} catch (error) {
							const message = error instanceof Error ? error.message : Message.SOMETHING_WENT_WRONG;
							await sweetMixinErrorAlert(errorText(message));
						} finally {
							setGoogleLinkLoading(false);
						}
					})();
				},
				error_callback: ({ type }) => {
					setGoogleLinkLoading(false);
					if (type === 'popup_closed') return;
					void sweetMixinErrorAlert(t('auth.googlePopupUnavailable'));
				},
			});
			client.requestCode();
		} catch (error) {
			setGoogleLinkLoading(false);
			const message = error instanceof Error ? error.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	const updateMemberHandler = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		try {
			const input: MemberUpdateInput = {
				...memberUpdate,
				memberFullName: memberUpdate.memberFullName?.trim() || undefined,
			};
			const result = await updateMember({ variables: { input } });
			const data = result.data as T | null | undefined;
			if (!data?.updateMember) throw new Error(Message.SOMETHING_WENT_WRONG);

			setMember(data.updateMember);
			if (data.updateMember.accessToken) {
				setJwtToken(data.updateMember.accessToken);
			}
			await sweetTopSmallSuccessAlert(t('ui.profileUpdatedSuccessfully'), 800);
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	/** COMPUTED VALUES **/
	const imagePath = memberUpdate.memberImage
		? `${REACT_APP_API_URL}/${memberUpdate.memberImage}`
		: '';
	const fullNameLength = memberUpdate.memberFullName?.trim().length ?? 0;
	const isUpdateDisabled = updateMemberLoading
		|| imageUploaderLoading
		|| (fullNameLength > 0 && fullNameLength < 2);

	if (getMemberLoading && !member) {
		return (
			<Stack className="my-profile__state" role="status" aria-live="polite">
				<CircularProgress color="primary" />
			</Stack>
		);
	}

	if (getMemberError || !member) {
		return <Alert severity="error">{t('ui.profileInformationCouldNotBeLoaded')}</Alert>;
	}

	return (
		<Box className="my-profile">
			{process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setGoogleScriptReady(true)} onError={() => setGoogleScriptReady(false)} />}
			<Stack component="form" className="profile-form" onSubmit={updateMemberHandler}>
				<Box className="my-profile__hero">
					<Stack direction="row" className="my-profile__hero-content">
						<Avatar className="my-profile__avatar" src={imagePath} alt={member.memberNick}>
							<PetsRoundedIcon />
						</Avatar>
						<Box className="my-profile__identity">
							<Typography component="h1">{t('ui.myProfile')}</Typography>
							<Typography>{t('ui.keepYourDeliveryAndAccountInformationUpTo')}</Typography>
						</Box>
						<Stack direction="row" className="my-profile__actions">
							<Button
								type="button"
								variant="outlined"
								onClick={cancelChangesHandler}
								disabled={updateMemberLoading || imageUploaderLoading}
							>
								{t('ui.cancel')}
							</Button>
							<Button type="submit" variant="contained" disabled={isUpdateDisabled}>
								{updateMemberLoading ? t('ui.saving') : t('ui.saveChanges')}
							</Button>
						</Stack>
					</Stack>
				</Box>

				<Box className="profile-fields">
					<Box className="profile-fields__row profile-fields__photo">
						<Box className="profile-fields__label">
							<Typography component="strong">{t('ui.profilePhoto')}</Typography>
							<Typography>{t('ui.jpgJpegOrPngImage')}</Typography>
						</Box>
						<Stack direction="row" className="profile-fields__photo-control">
							<Avatar src={imagePath} alt={member.memberNick}>
								<PetsRoundedIcon />
							</Avatar>
							<Button
								component="label"
								variant="outlined"
								startIcon={<CloudUploadOutlinedIcon />}
								disabled={imageUploaderLoading}
							>
								{imageUploaderLoading ? t('ui.uploading') : t('ui.uploadImage')}
								<Box
									component="input"
									className="profile-photo__input"
									type="file"
									accept="image/jpeg,image/png"
									onChange={uploadImageHandler}
								/>
							</Button>
						</Stack>
					</Box>

					<Box className="profile-fields__row">
						<Typography component="label" htmlFor="profile-email">{t('auth.emailAddress')}</Typography>
						<Stack className="profile-email-control" direction={{ xs: 'column', sm: 'row' }} spacing={1}>
							<TextField id="profile-email" type="email" autoComplete="email" value={emailInput} onChange={(event) => setEmailInput(event.target.value)} disabled={emailData?.getMyEmail?.verified || emailRequestLoading || emailVerifyLoading} fullWidth size="small" />
							{emailData?.getMyEmail?.verified ? (
				<Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} spacing={1}>
					<Typography className="profile-email-status" role="status">{t('auth.emailVerified')}</Typography>
					<Button variant="outlined" onClick={linkGoogleHandler} disabled={googleLinkLoading || !googleScriptReady}>
						{googleLinkLoading ? t('ui.pleaseWait') : t('auth.linkGoogle')}
					</Button>
				</Stack>
							) : emailChallengeId ? (
								<>
									<TextField label={t('auth.verificationCode')} value={emailCode} onChange={(event) => setEmailCode(event.target.value.replace(/\D/g, '').slice(0, 6))} size="small" slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 6 } }} />
									<Button variant="outlined" onClick={verifyEmailCodeHandler} disabled={!/^\d{6}$/.test(emailCode) || emailVerifyLoading}>{t('auth.verifyEmail')}</Button>
					<Button variant="text" onClick={requestEmailCodeHandler} disabled={emailRequestLoading}>{t('auth.resendCode')}</Button>
								</>
							) : (
								<Button variant="outlined" onClick={requestEmailCodeHandler} disabled={!emailInput.includes('@') || emailRequestLoading}>{emailRequestLoading ? t('ui.pleaseWait') : t('auth.addEmail')}</Button>
							)}
						</Stack>
					</Box>

					<Box className="profile-fields__row">
						<Typography component="label" htmlFor="profile-nickname">{t('ui.nickname')}</Typography>
						<TextField id="profile-nickname" value={member.memberNick} disabled fullWidth size="small" />
					</Box>
					<Box className="profile-fields__row">
						<Typography component="label" htmlFor="profile-phone">{t('ui.phoneNumber')}</Typography>
						<TextField id="profile-phone" value={member.memberPhone} disabled fullWidth size="small" />
					</Box>
					<Box className="profile-fields__row">
						<Typography component="label" htmlFor="profile-full-name">
							{t('ui.fullName')}
						</Typography>
						<TextField
							id="profile-full-name"
							value={memberUpdate.memberFullName}
							onChange={(event) => inputChangeHandler('memberFullName', event.target.value)}
							slotProps={{ htmlInput: { minLength: 2, maxLength: 100 } }}
							fullWidth
							size="small"
						/>
					</Box>
					<Box className="profile-fields__row">
						<Typography component="label" htmlFor="profile-address">
							{t('ui.address')}
						</Typography>
						<TextField
							id="profile-address"
							value={memberUpdate.memberAddress}
							onChange={(event) => inputChangeHandler('memberAddress', event.target.value)}
							fullWidth
							size="small"
						/>
					</Box>
					<Box className="profile-fields__row profile-fields__row--about">
						<Typography component="label" htmlFor="profile-about">
							{t('ui.aboutMe')}
						</Typography>
						<TextField
							id="profile-about"
							value={memberUpdate.memberDesc}
							onChange={(event) => inputChangeHandler('memberDesc', event.target.value)}
							multiline
							rows={4}
							fullWidth
							size="small"
						/>
					</Box>
				</Box>
			</Stack>
		</Box>
	);
};

export default MyProfile;
