import { FormEvent, useEffect, useRef, useState } from 'react';
import { useReactiveVar } from '@apollo/client';
import AppleIcon from '@mui/icons-material/Apple';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LocalPhoneOutlinedIcon from '@mui/icons-material/LocalPhoneOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import PetsRoundedIcon from '@mui/icons-material/PetsRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { Box, Button, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import Head from 'next/head';
import Script from 'next/script';
import Link from 'next/link';
import { NextPage } from 'next';
import { useRouter } from 'next/router';

import { authReadyVar, userVar } from '../../apollo/store';
import {
	completeGoogleOnboarding,
	completeGoogleSignIn,
	createGoogleAuthState,
	logIn,
	logOut,
	requestPasswordReset,
	requestSignupVerification,
	resetPassword,
	verifyPasswordReset,
	verifySignupEmail,
} from '../../libs/auth';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { Message } from '../../libs/enums/common.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import { useTranslation } from '../../libs/i18n';

interface AccountInput {
	email: string;
	nick: string;
	password: string;
	phone: string;
}

interface GoogleCodeClient {
	requestCode: () => void;
}

declare global {
	interface Window {
		google?: {
			accounts: {
				oauth2: {
					initCodeClient: (config: {
						client_id: string;
						scope: string;
						ux_mode: 'popup';
						callback: (response: { code?: string; error?: string }) => void;
						error_callback: (error: { type?: string }) => void;
					}) => GoogleCodeClient;
				};
			};
		};
	}
}

const Join: NextPage = () => {
	const { t, errorText } = useTranslation();
	const router = useRouter();

	/** STATES **/
	const [input, setInput] = useState<AccountInput>({ email: '', nick: '', password: '', phone: '' });
	const [loginView, setLoginView] = useState(true);
	const [signupChallenge, setSignupChallenge] = useState('');
	const [verificationCode, setVerificationCode] = useState('');
	const [passwordResetMode, setPasswordResetMode] = useState(false);
	const [passwordResetStage, setPasswordResetStage] = useState<'email' | 'code' | 'password'>('email');
	const [passwordResetGrant, setPasswordResetGrant] = useState('');
	const [googleOnboardingChallenge, setGoogleOnboardingChallenge] = useState('');
	const [googleProfile, setGoogleProfile] = useState({ nick: '', phone: '', fullName: '' });
	const [googleEmailConflict, setGoogleEmailConflict] = useState(false);
	const [googleScriptReady, setGoogleScriptReady] = useState(false);
	const [googleScriptFailed, setGoogleScriptFailed] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const user = useReactiveVar(userVar);
	const authReady = useReactiveVar(authReadyVar);
	const welcomeVideo = useRef<HTMLVideoElement>(null);

	useEffect(() => {
		if (welcomeVideo.current) welcomeVideo.current.playbackRate = 0.5;
		const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
		const syncPlayback = () => {
			if (motionPreference.matches) welcomeVideo.current?.pause();
			else void welcomeVideo.current?.play().catch(() => {});
		};
		syncPlayback();
		motionPreference.addEventListener('change', syncPlayback);
		return () => motionPreference.removeEventListener('change', syncPlayback);
	}, []);

	/** HANDLERS **/
	const viewChangeHandler = (state: boolean) => {
		setLoginView(state);
		setSignupChallenge('');
		setVerificationCode('');
		setPasswordResetMode(false);
		setGoogleOnboardingChallenge('');
		setGoogleEmailConflict(false);
		setShowPassword(false);
	};

	const inputChangeHandler = (name: keyof AccountInput, value: string) => {
		setInput((prev) => ({ ...prev, [name]: value }));
	};

	const redirectAfterAuthHandler = async () => {
		const referrer = typeof router.query.referrer === 'string'
			&& router.query.referrer.startsWith('/')
			&& !router.query.referrer.startsWith('//')
			? router.query.referrer
			: '/';

		await router.push(referrer);
	};

	const loginHandler = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		try {
			setLoading(true);
			await logIn(input.nick, input.password);
			await sweetTopSmallSuccessAlert(t('ui.welcomeBack'), 800);
			if (googleEmailConflict) {
				await router.push('/mypage?category=myProfile');
				return;
			}
			await redirectAfterAuthHandler();
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally {
			setLoading(false);
		}
	};

	const signupHandler = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		try {
			setLoading(true);
			const result = await requestSignupVerification(input);
			if (!result.challengeId) {
				await sweetMixinErrorAlert(t('auth.codeCooldown', { seconds: result.retryAfterSeconds }));
				return;
			}
			setSignupChallenge(result.challengeId);
			await sweetTopSmallSuccessAlert(t('auth.checkEmail'), 1200);
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally {
			setLoading(false);
		}
	};

	const resendSignupCodeHandler = async () => {
		try {
			setLoading(true);
			const result = await requestSignupVerification(input);
			if (result.challengeId) {
				setSignupChallenge(result.challengeId);
				setVerificationCode('');
				await sweetTopSmallSuccessAlert(t('auth.checkEmail'), 1000);
			} else {
				await sweetMixinErrorAlert(t('auth.codeCooldown', { seconds: result.retryAfterSeconds }));
			}
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally { setLoading(false); }
	};

	const verifySignupHandler = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		try {
			setLoading(true);
			await verifySignupEmail(signupChallenge, verificationCode);
			await sweetTopSmallSuccessAlert(t('ui.accountCreated'), 800);
			await redirectAfterAuthHandler();
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally { setLoading(false); }
	};

	const googleSignInHandler = async () => {
		if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || !googleScriptReady || !window.google) {
			await sweetMixinErrorAlert(t('auth.googleNotConfigured'));
			return;
		}
		try {
			setLoading(true);
			setGoogleEmailConflict(false);
			const state = await createGoogleAuthState();
			const client = window.google.accounts.oauth2.initCodeClient({
				client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
				scope: 'openid email profile',
				ux_mode: 'popup',
				callback: (response) => {
					void (async () => {
						try {
							if (response.error || !response.code) throw new Error(Message.SOMETHING_WENT_WRONG);
							const result = await completeGoogleSignIn(response.code, state);
							if (result.emailConflict) {
								if (!loginView) viewChangeHandler(true);
								setGoogleEmailConflict(true);
								return;
							}
							if (result.onboardingChallengeId) {
								setGoogleOnboardingChallenge(result.onboardingChallengeId);
								return;
							}
							await redirectAfterAuthHandler();
						} catch (err) {
							const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
							await sweetMixinErrorAlert(errorText(message));
						} finally { setLoading(false); }
					})();
				},
				error_callback: ({ type }) => {
					setLoading(false);
					if (type === 'popup_closed') return;
					void sweetMixinErrorAlert(t('auth.googlePopupUnavailable'));
				},
			});
			client.requestCode();
		} catch (err) {
			setLoading(false);
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		}
	};

	const googleOnboardingHandler = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		try {
			setLoading(true);
			await completeGoogleOnboarding({ challengeId: googleOnboardingChallenge, ...googleProfile });
			await redirectAfterAuthHandler();
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally { setLoading(false); }
	};

	const requestResetHandler = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		try {
			setLoading(true);
			if (passwordResetStage === 'email') {
				await requestPasswordReset(input.email);
				setPasswordResetStage('code');
				await sweetTopSmallSuccessAlert(t('auth.passwordResetSent'), 1400);
			} else if (passwordResetStage === 'code') {
				const grant = await verifyPasswordReset(input.email, verificationCode);
				setPasswordResetGrant(grant);
				setPasswordResetStage('password');
			} else {
				await resetPassword(input.email, passwordResetGrant, input.password);
				setPasswordResetMode(false);
				setPasswordResetStage('email');
				setVerificationCode('');
				await sweetTopSmallSuccessAlert(t('auth.passwordUpdated'), 1200);
			}
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally { setLoading(false); }
	};

	const resendPasswordResetCodeHandler = async () => {
		try {
			setLoading(true);
			await requestPasswordReset(input.email);
			await sweetTopSmallSuccessAlert(t('auth.passwordResetSent'), 1400);
		} catch (err) {
			const message = err instanceof Error ? err.message : Message.SOMETHING_WENT_WRONG;
			await sweetMixinErrorAlert(errorText(message));
		} finally { setLoading(false); }
	};

	const logoutHandler = async () => {
		try {
			await logOut();
		} catch {
			await sweetMixinErrorAlert(t('ui.logoutFailedPleaseTryAgain'));
		}
	};

	/** COMPUTED VALUES **/
	const isSubmitDisabled = !authReady || loading
		|| !input.nick.trim()
		|| !input.password
		|| (!loginView && input.password.length < 8)
		|| (!loginView && (!input.phone.trim() || !input.email.trim()))
		|| (signupChallenge !== '' && !/^\d{6}$/.test(verificationCode));

	const joinForm = (
		<Stack className="join-form">
			<Stack direction="row" className="join-brand">
				<PetsRoundedIcon aria-hidden="true" />
				<Typography component="strong">PetNest</Typography>
			</Stack>

			{!authReady ? (
				<Typography className="join-loading" role="status">{t('ui.pleaseWait')}</Typography>
			) : user?.sub ? (
				<Stack className="join-session">
					<Typography component="h1">{t('ui.youAreSignedIn')}</Typography>
					<Button
						variant="contained"
						startIcon={<LogoutRoundedIcon />}
						onClick={logoutHandler}
					>
						{t('ui.logout')}
					</Button>
					<Button component={Link} href="/product" variant="outlined">
						{t('ui.continueShopping')}
					</Button>
				</Stack>
			) : passwordResetMode ? (
				<Stack className="join-panel">
					<Typography className="join-heading" component="h1">{t('auth.resetPassword')}</Typography>
					<Stack component="form" className="join-fields" onSubmit={requestResetHandler}>
						{passwordResetStage === 'email' && <TextField id="reset-email" type="email" autoComplete="email" label={t('auth.emailAddress')} value={input.email} onChange={(event) => inputChangeHandler('email', event.target.value)} required fullWidth />}
						{passwordResetStage === 'code' && <TextField id="reset-code" label={t('auth.verificationCode')} value={verificationCode} onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))} slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 6 } }} required fullWidth />}
						{passwordResetStage === 'password' && <TextField id="reset-new-password" type="password" autoComplete="new-password" label={t('ui.password')} value={input.password} onChange={(event) => inputChangeHandler('password', event.target.value)} slotProps={{ htmlInput: { minLength: 8 } }} required fullWidth />}
						<Button type="submit" variant="contained" disabled={loading || (passwordResetStage === 'email' ? !input.email.trim() : passwordResetStage === 'code' ? !/^\d{6}$/.test(verificationCode) : input.password.length < 8)}>{loading ? t('ui.pleaseWait') : passwordResetStage === 'email' ? t('auth.sendResetCode') : passwordResetStage === 'code' ? t('auth.verifyEmail') : t('auth.resetPassword')}</Button>
						{passwordResetStage === 'code' && <Button type="button" variant="text" onClick={resendPasswordResetCodeHandler} disabled={loading}>{t('auth.resendCode')}</Button>}
						<Button type="button" variant="text" onClick={() => { setPasswordResetMode(false); setPasswordResetStage('email'); }} disabled={loading}>{t('nav.login')}</Button>
					</Stack>
				</Stack>
			) : signupChallenge ? (
				<Stack className="join-panel">
					<Typography className="join-heading" component="h1">{t('auth.verifyEmail')}</Typography>
					<Typography>{t('auth.checkEmail')}</Typography>
					<Stack component="form" className="join-fields" onSubmit={verifySignupHandler}>
						<TextField id="signup-code" label={t('auth.verificationCode')} value={verificationCode} onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))} slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'one-time-code', maxLength: 6 } }} required fullWidth />
						<Button type="submit" variant="contained" disabled={loading || !/^\d{6}$/.test(verificationCode)}>{loading ? t('ui.pleaseWait') : t('auth.verifyEmail')}</Button>
						<Button type="button" variant="text" onClick={resendSignupCodeHandler} disabled={loading}>{t('auth.resendCode')}</Button>
						<Button type="button" variant="text" onClick={() => { setSignupChallenge(''); setVerificationCode(''); }} disabled={loading}>{t('auth.editDetails')}</Button>
					</Stack>
				</Stack>
			) : googleOnboardingChallenge ? (
				<Stack className="join-panel">
					<Typography className="join-heading" component="h1">{t('auth.completeProfile')}</Typography>
					<Stack component="form" className="join-fields" onSubmit={googleOnboardingHandler}>
						<TextField label={t('ui.nickname')} value={googleProfile.nick} onChange={(event) => setGoogleProfile((prev) => ({ ...prev, nick: event.target.value }))} required fullWidth />
						<TextField label={t('ui.phoneNumber')} value={googleProfile.phone} onChange={(event) => setGoogleProfile((prev) => ({ ...prev, phone: event.target.value }))} type="tel" required fullWidth />
						<TextField label={t('ui.fullName')} value={googleProfile.fullName} onChange={(event) => setGoogleProfile((prev) => ({ ...prev, fullName: event.target.value }))} fullWidth />
						<Button type="submit" variant="contained" disabled={loading || googleProfile.nick.trim().length < 2 || googleProfile.phone.trim().length < 6}>{loading ? t('ui.pleaseWait') : t('ui.createAccount')}</Button>
						<Button type="button" variant="text" disabled={loading} onClick={() => setGoogleOnboardingChallenge('')}>
							{t('auth.googleRetry')}
						</Button>
					</Stack>
				</Stack>
			) : (
				<>
					<Stack className="join-panel" key={loginView ? 'login' : 'signup'}>
						<Typography className="join-heading" component="h1">{t(loginView ? 'nav.login' : 'ui.signUp')}</Typography>
						{googleEmailConflict && <Typography role="alert">{t('auth.googleEmailConflict')}</Typography>}
						<Stack
							component="form"
							className="join-fields"
							onSubmit={loginView ? loginHandler : signupHandler}
						>
							{!loginView && (
								<TextField id="join-email" name="email" type="email" autoComplete="email" label={t('auth.emailAddress')} value={input.email} onChange={(event) => inputChangeHandler('email', event.target.value)} disabled={loading} slotProps={{ input: { startAdornment: <InputAdornment position="start"><EmailOutlinedIcon /></InputAdornment> } }} required fullWidth />
							)}
							<TextField
								id="join-nickname"
								name="username"
								autoComplete="username"
								label={t('ui.nickname')}
								placeholder={t('ui.enterYourNickname')}
								value={input.nick}
								onChange={(event) => inputChangeHandler('nick', event.target.value)}
								disabled={loading}
								slotProps={{
									input: {
										startAdornment: <InputAdornment position="start"><PersonOutlineRoundedIcon /></InputAdornment>,
									},
								}}
								required
								fullWidth
							/>
							<TextField
								id="join-password"
								name="password"
								autoComplete={loginView ? 'current-password' : 'new-password'}
								label={t('ui.password')}
								placeholder={loginView ? undefined : t('ui.atLeast8Characters')}
								type={showPassword ? 'text' : 'password'}
								value={input.password}
								onChange={(event) => inputChangeHandler('password', event.target.value)}
								disabled={loading}
								slotProps={{
									htmlInput: { minLength: loginView ? undefined : 8 },
									input: {
										startAdornment: <InputAdornment position="start"><LockOutlinedIcon /></InputAdornment>,
										endAdornment: (
											<InputAdornment position="end">
												<IconButton
													type="button"
													aria-label={t(showPassword ? 'auth.hidePassword' : 'auth.showPassword')}
													aria-pressed={showPassword}
													disabled={loading}
													onClick={() => setShowPassword((visible) => !visible)}
												>
													{showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
												</IconButton>
											</InputAdornment>
										),
									},
								}}
								required
								fullWidth
							/>
							{!loginView && (
								<TextField
									id="join-phone"
									name="tel"
									autoComplete="tel"
									label={t('ui.phoneNumber')}
									placeholder="010-0000-0000"
									type="tel"
									value={input.phone}
									onChange={(event) => inputChangeHandler('phone', event.target.value)}
									disabled={loading}
									slotProps={{
										input: {
											startAdornment: <InputAdornment position="start"><LocalPhoneOutlinedIcon /></InputAdornment>,
										},
									}}
									required
									fullWidth
								/>
							)}
							<Button
								className="join-submit"
								type="submit"
								variant="contained"
								disabled={isSubmitDisabled}
								aria-busy={loading}
							>
								{loading ? t('ui.pleaseWait') : t(googleEmailConflict ? 'auth.loginToLinkGoogle' : loginView ? 'nav.login' : 'ui.signUp')}
							</Button>
							{loginView && <Button type="button" variant="text" onClick={() => { setPasswordResetMode(true); setPasswordResetStage('email'); }} disabled={loading}>{t('auth.forgotPassword')}</Button>}
						</Stack>
						<Stack direction="row" className="join-social">
							<Button
								type="button"
								onClick={googleSignInHandler}
								disabled={loading || !process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || !googleScriptReady}
								aria-label={t('auth.googleSignIn')}
								title={!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? t('auth.googleNotConfigured') : t('auth.googleSignIn')}
							>
								<Box component="img" src="/icons/google.svg" alt="" width={24} height={24} />
								<span>{t('auth.googleSignIn')}</span>
							</Button>
							<Button
								type="button"
								disableRipple
								className="join-social-kakao"
								aria-disabled="true"
								aria-label={t('auth.socialUnavailable', { provider: 'KakaoTalk' })}
								title={t('auth.socialUnavailable', { provider: 'KakaoTalk' })}
							>
								<Box component="img" src="/icons/kakaotalk.svg" alt="" width={28} height={28} />
								<span>{t('auth.socialUnavailable', { provider: 'KakaoTalk' })}</span>
							</Button>
							<Button
								type="button"
								disableRipple
								aria-disabled="true"
								aria-label={t('auth.socialUnavailable', { provider: 'Apple' })}
								title={t('auth.socialUnavailable', { provider: 'Apple' })}
							>
								<AppleIcon aria-hidden="true" />
								<span>{t('auth.socialUnavailable', { provider: 'Apple' })}</span>
							</Button>
						</Stack>
						{googleScriptFailed && <Typography role="alert">{t('auth.googleLoadFailed')}</Typography>}
					</Stack>
					<Button className="join-switch" type="button" onClick={() => viewChangeHandler(!loginView)} disabled={loading}>
						{t(loginView ? 'ui.signUp' : 'nav.login')}
					</Button>
				</>
			)}
		</Stack>
	);

	return (
		<>
			{process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
				<Script
					src="https://accounts.google.com/gsi/client"
					strategy="afterInteractive"
					onReady={() => {
						setGoogleScriptReady(true);
						setGoogleScriptFailed(false);
					}}
					onError={() => {
						setGoogleScriptReady(false);
						setGoogleScriptFailed(true);
					}}
				/>
			)}
			<Head>
				<title>{t('ui.accountPetnestKorea')}</title>
				<meta name="title" content={t('ui.accountPetnestKorea')} />
			</Head>
			<Box component="main" className="join-page">
				<video
					ref={welcomeVideo}
					className="join-background-video"
					src="/videos/petnest-welcome.mp4"
					poster="/videos/petnest-welcome.jpg"
					muted
					loop
					playsInline
					disablePictureInPicture
					aria-hidden="true"
					preload="metadata"
				/>
				<Box className="join-card">{joinForm}</Box>
			</Box>
		</>
	);
};

export default withLayoutBasic(Join);
