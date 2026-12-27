import { api, ApiError } from '@/lib/api';

type Done = { message: string };
export type OtpPurpose = 'email_verification' | 'password_reset';

export const register = (full_name: string, email: string, password: string) =>
    api.post<Done>('/api/auth/register', { full_name, email, password });

export const verifyEmail = (email: string, code: string) => api.post<Done>('/api/auth/verify-email', { email, code });

export const resendCode = (email: string, purpose: OtpPurpose) => api.post<Done>('/api/auth/resend-otp', { email, purpose });

export const login = (email: string, password: string, remember: boolean) =>
    api.post<Done>(`/api/auth/login${remember ? '?remember=1' : ''}`, { email, password });

export const logout = () => api.post<Done>('/api/auth/logout');

export const forgotPassword = (email: string) => api.post<Done>('/api/auth/forgot-password', { email });

export const resetPassword = (email: string, code: string, new_password: string) =>
    api.post<Done>('/api/auth/reset-password', { email, code, new_password });

/** FastAPI also answers 403 for a closed account, so the message tells which one it is */
export const isEmailNotConfirmed = (failure: unknown) =>
    failure instanceof ApiError && failure.status === 403 && failure.message === 'Confirm your email before you sign in.';
