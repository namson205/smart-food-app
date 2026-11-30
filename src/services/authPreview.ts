type Credentials = { email: string; password: string };
type AuthResult = { status: 'signed_in' | 'confirmation_required' };

export const demoAccount = { email: 'demo@smartfood.example', password: 'SmartFoodDemo' };

// Replace this adapter with the Auth service when the backend branch is merged.
// Form credentials are never sent or persisted in the preview.
export const authPreview = {
  async signIn({ email, password }: Credentials): Promise<AuthResult> {
    await new Promise(resolve => setTimeout(resolve, 300));
    if (email.toLowerCase() !== demoAccount.email || password !== demoAccount.password) {
      throw new Error('Email hoặc mật khẩu chưa đúng. Bạn có thể điền tài khoản mẫu để thử.');
    }
    return { status: 'signed_in' };
  },
  async signUp(_credentials: Credentials): Promise<AuthResult> {
    await new Promise(resolve => setTimeout(resolve, 300));
    return { status: 'confirmation_required' };
  },
};
