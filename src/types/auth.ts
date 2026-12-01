import type { Profile } from './models';

export interface AuthCredentials {
  email: string;
  password: string;
}

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'email_already_registered'
  | 'invalid_email'
  | 'weak_password'
  | 'invalid_input'
  | 'rate_limited'
  | 'network'
  | 'configuration'
  | 'unexpected';

export interface AuthFailure {
  code: AuthErrorCode;
  message: string;
}

export type AuthResult<Status extends string> =
  | { status: Status }
  | { status: 'error'; error: AuthFailure };

export type SessionState =
  | { status: 'restoring'; error?: AuthFailure }
  | { status: 'signed_out' }
  | { status: 'signed_in'; userId: string };

export type ProfileState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'ready'; profile: Profile }
  | { status: 'error'; error: AuthFailure };
