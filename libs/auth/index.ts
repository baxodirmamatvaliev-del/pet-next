//— login/signup/logout.//
import { initializeApollo } from '../../apollo/client';
import { COMPLETE_GOOGLE_ONBOARDING, COMPLETE_GOOGLE_SIGN_IN, CREATE_GOOGLE_AUTH_STATE, LINK_GOOGLE_ACCOUNT, LOGIN, REQUEST_PASSWORD_RESET, REQUEST_SIGNUP_VERIFICATION, RESET_PASSWORD, VERIFY_PASSWORD_RESET, VERIFY_SIGNUP_EMAIL } from '../../apollo/user/mutation';
import { Message } from '../enums/common.enum';
import { endSession, restoreSession, setJwtToken } from './session';

export { getValidAccessToken, setJwtToken } from './session';

// Login javobidagi access token xotiraga, refresh cookie esa brauzerga yoziladi.
export async function logIn(nick: string, password: string): Promise<void> {
	await restoreSession();
	const { data } = await initializeApollo().mutate<{ login: { accessToken: string } }>({
		mutation: LOGIN,
		variables: { input: { memberNick: nick, memberPassword: password } },
		context: { skipRefresh: true },
	});
	if (!data?.login.accessToken) throw new Error(Message.SOMETHING_WENT_WRONG);
	await initializeApollo().clearStore(); // Oldingi akkaunt ma’lumotlari cache’da qolmasin.
	setJwtToken(data.login.accessToken);
}

// Signup ham login kabi access token va refresh cookie beradi.
async function saveAuthenticatedSession(accessToken?: string): Promise<void> {
	if (!accessToken) throw new Error(Message.SOMETHING_WENT_WRONG);
	await initializeApollo().clearStore();
	setJwtToken(accessToken);
}

export async function requestSignupVerification(input: { email: string; nick: string; password: string; phone: string }): Promise<{ challengeId?: string; retryAfterSeconds: number }> {
	const { data } = await initializeApollo().mutate<{ requestSignupVerification: { accepted: boolean; challengeId?: string; retryAfterSeconds: number } }>({
		mutation: REQUEST_SIGNUP_VERIFICATION,
		variables: { input: { email: input.email, memberNick: input.nick, memberPassword: input.password, memberPhone: input.phone } },
		context: { skipRefresh: true },
	});
	if (!data?.requestSignupVerification.accepted) throw new Error(Message.SOMETHING_WENT_WRONG);
	return { challengeId: data.requestSignupVerification.challengeId, retryAfterSeconds: data.requestSignupVerification.retryAfterSeconds };
}

export async function verifySignupEmail(challengeId: string, code: string): Promise<void> {
	const { data } = await initializeApollo().mutate<{ verifySignupEmail: { accessToken: string } }>({
		mutation: VERIFY_SIGNUP_EMAIL, variables: { input: { challengeId, code } }, context: { skipRefresh: true },
	});
	await saveAuthenticatedSession(data?.verifySignupEmail.accessToken);
}

export async function createGoogleAuthState(): Promise<string> {
	const { data } = await initializeApollo().mutate<{ createGoogleAuthState: string }>({ mutation: CREATE_GOOGLE_AUTH_STATE, context: { skipRefresh: true } });
	if (!data?.createGoogleAuthState) throw new Error(Message.SOMETHING_WENT_WRONG);
	return data.createGoogleAuthState;
}

export async function completeGoogleSignIn(code: string, state: string): Promise<{ onboardingChallengeId?: string; emailConflict: boolean }> {
	const { data } = await initializeApollo().mutate<{ completeGoogleSignIn: { auth?: { accessToken: string }; onboardingChallengeId?: string; emailConflict?: boolean } }>({
		mutation: COMPLETE_GOOGLE_SIGN_IN, variables: { input: { code, state } },
		// Google GIS popup code flow requires this header as its CSRF signal.
		context: { skipRefresh: true, headers: { 'X-Requested-With': 'XmlHttpRequest' } },
	});
	const result = data?.completeGoogleSignIn;
	if (!result || (!result.auth?.accessToken && !result.onboardingChallengeId && !result.emailConflict)) {
		throw new Error(Message.SOMETHING_WENT_WRONG);
	}
	if (result.auth?.accessToken) await saveAuthenticatedSession(result.auth.accessToken);
	return { onboardingChallengeId: result.onboardingChallengeId, emailConflict: Boolean(result.emailConflict) };
}

export async function completeGoogleOnboarding(input: { challengeId: string; nick: string; phone: string; fullName: string }): Promise<void> {
	const { data } = await initializeApollo().mutate<{ completeGoogleOnboarding: { accessToken: string } }>({
		mutation: COMPLETE_GOOGLE_ONBOARDING,
		variables: {
			input: {
				challengeId: input.challengeId,
				memberNick: input.nick.trim(),
				memberPhone: input.phone.trim(),
				memberFullName: input.fullName.trim() || undefined,
			},
		},
		context: { skipRefresh: true },
	});
	await saveAuthenticatedSession(data?.completeGoogleOnboarding.accessToken);
}

export async function linkGoogleAccount(code: string, state: string): Promise<void> {
	const { data } = await initializeApollo().mutate<{ linkGoogleAccount: boolean }>({
		mutation: LINK_GOOGLE_ACCOUNT,
		variables: { input: { code, state } },
		context: { skipRefresh: false, headers: { 'X-Requested-With': 'XmlHttpRequest' } },
	});
	if (!data?.linkGoogleAccount) throw new Error(Message.SOMETHING_WENT_WRONG);
}

export async function requestPasswordReset(email: string): Promise<number> {
	const { data } = await initializeApollo().mutate<{ requestPasswordReset: { accepted: boolean; retryAfterSeconds: number } }>({ mutation: REQUEST_PASSWORD_RESET, variables: { input: { email } }, context: { skipRefresh: true } });
	if (!data?.requestPasswordReset.accepted) throw new Error(Message.SOMETHING_WENT_WRONG);
	return data.requestPasswordReset.retryAfterSeconds;
}

export async function verifyPasswordReset(email: string, code: string): Promise<string> {
	const { data } = await initializeApollo().mutate<{ verifyPasswordReset: { grant: string } }>({ mutation: VERIFY_PASSWORD_RESET, variables: { input: { email, code } }, context: { skipRefresh: true } });
	if (!data?.verifyPasswordReset.grant) throw new Error(Message.SOMETHING_WENT_WRONG);
	return data.verifyPasswordReset.grant;
}

export async function resetPassword(email: string, grant: string, newPassword: string): Promise<void> {
	await initializeApollo().mutate({ mutation: RESET_PASSWORD, variables: { input: { email, grant, newPassword } }, context: { skipRefresh: true } });
}

// Server sessiyasi yopilgach, eski foydalanuvchi cache’ini ham tozalaymiz.
export async function logOut(): Promise<void> {
	await endSession();
	await initializeApollo().clearStore();
	window.location.reload();
}
