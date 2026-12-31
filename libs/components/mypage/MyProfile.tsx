import { ChangeEvent, FormEvent, useState } from 'react';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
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
import { UPDATE_MEMBER } from '../../../apollo/user/mutation';
import { GET_MEMBER } from '../../../apollo/user/query';
import { getValidAccessToken, setJwtToken } from '../../auth';
import { REACT_APP_API_GRAPHQL_URL, REACT_APP_API_URL } from '../../config';
import { Message } from '../../enums/common.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { T } from '../../types/common';
import { Member } from '../../types/member/member';
import { MemberUpdateInput } from '../../types/member/member.update';
import { useTranslation } from '../../i18n';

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
	const user = useReactiveVar(userVar);

	/** APOLLO REQUESTS **/
	const [updateMember, { loading: updateMemberLoading }] = useMutation(UPDATE_MEMBER);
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
