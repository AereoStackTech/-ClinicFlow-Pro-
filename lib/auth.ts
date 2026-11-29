import crypto from 'crypto';
import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { getServerSession } from 'next-auth';
import { NextRequest } from 'next/server';
import { getDemoStore, verifyPassword } from './mock-store';
import type { SessionUser, UserRole } from './types';

declare global {
  var __medflowSessionSecret: string | undefined;
}

function getSigningSecret(): string {
  if (process.env.NEXTAUTH_SECRET && process.env.NEXTAUTH_SECRET.trim().length >= 16) {
    return process.env.NEXTAUTH_SECRET.trim();
  }
  if (!globalThis.__medflowSessionSecret) {
    globalThis.__medflowSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__medflowSessionSecret;
}

export function signSessionToken(user: SessionUser): string {
  const payload = {
    sub: user.id,
    email: user.email,
    nameAr: user.nameAr,
    nameEn: user.nameEn,
    role: user.role,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    clinicId: user.clinicId,
    doctorProfileId: user.doctorProfileId,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(encoded)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return {
      id: decoded.sub,
      email: decoded.email,
      nameAr: decoded.nameAr,
      nameEn: decoded.nameEn,
      role: decoded.role as UserRole,
      phone: decoded.phone,
      avatarUrl: decoded.avatarUrl,
      clinicId: decoded.clinicId,
      doctorProfileId: decoded.doctorProfileId,
    };
  } catch {
    return null;
  }
}

export function findDemoUserByRole(role: UserRole): SessionUser | null {
  const store = getDemoStore();
  const user = store.users.find((u) => u.role === role);
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    nameAr: user.nameAr,
    nameEn: user.nameEn,
    role: user.role,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    clinicId: user.clinicId,
    doctorProfileId: user.doctorProfileId,
  };
}

export function authenticateCredentials(email: string, password: string): SessionUser | null {
  const store = getDemoStore();
  const normalized = email.trim().toLowerCase();
  const user = store.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    return null;
  }
  return {
    id: user.id,
    email: user.email,
    nameAr: user.nameAr,
    nameEn: user.nameEn,
    role: user.role,
    phone: user.phone,
    avatarUrl: user.avatarUrl,
    clinicId: user.clinicId,
    doctorProfileId: user.doctorProfileId,
  };
}

const providers: NextAuthOptions['providers'] = [
  CredentialsProvider({
    id: 'credentials',
    name: 'Credentials',
    credentials: {
      email: { label: 'Email', type: 'email' },
      password: { label: 'Password', type: 'password' },
      demoRole: { label: 'Demo Role', type: 'text' },
    },
    async authorize(credentials) {
      if (!credentials) return null;

      // Instant 4-Role RBAC Demo Switcher support
      if (credentials.demoRole) {
        const validRoles: UserRole[] = ['CLINIC_OWNER', 'DOCTOR', 'RECEPTIONIST', 'PATIENT'];
        if (validRoles.includes(credentials.demoRole as UserRole)) {
          const demoUser = findDemoUserByRole(credentials.demoRole as UserRole);
          if (demoUser) {
            return {
              id: demoUser.id,
              email: demoUser.email,
              name: demoUser.nameEn,
              role: demoUser.role,
              nameAr: demoUser.nameAr,
              nameEn: demoUser.nameEn,
              phone: demoUser.phone,
              avatarUrl: demoUser.avatarUrl,
              clinicId: demoUser.clinicId,
              doctorProfileId: demoUser.doctorProfileId,
            };
          }
        }
        return null;
      }

      if (!credentials.email || !credentials.password) return null;
      const user = authenticateCredentials(credentials.email, credentials.password);
      if (!user) return null;
      return {
        id: user.id,
        email: user.email,
        name: user.nameEn,
        role: user.role,
        nameAr: user.nameAr,
        nameEn: user.nameEn,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        clinicId: user.clinicId,
        doctorProfileId: user.doctorProfileId,
      };
    },
  }),
];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  );
}

const useSecureCookies = process.env.NODE_ENV === 'production' || Boolean(process.env.APP_URL?.startsWith('https://'));

export const authOptions: NextAuthOptions = {
  secret: getSigningSecret(),
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 24,
  },
  pages: {
    signIn: '/login',
  },
  cookies: {
    sessionToken: {
      name: useSecureCookies ? '__Secure-medflow.session-token' : 'medflow.session-token',
      options: {
        httpOnly: true,
        sameSite: useSecureCookies ? 'none' : 'lax',
        path: '/',
        secure: useSecureCookies,
      },
    },
  },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as unknown as SessionUser;
        token.id = u.id;
        token.role = u.role || 'PATIENT';
        token.nameAr = u.nameAr || user.name || 'مستخدم';
        token.nameEn = u.nameEn || user.name || 'User';
        token.phone = u.phone;
        token.avatarUrl = u.avatarUrl;
        token.clinicId = u.clinicId;
        token.doctorProfileId = u.doctorProfileId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const sUser = session.user as unknown as SessionUser;
        sUser.id = String(token.id || token.sub || '');
        sUser.role = (token.role as UserRole) || 'PATIENT';
        sUser.nameAr = String(token.nameAr || session.user.name || '');
        sUser.nameEn = String(token.nameEn || session.user.name || '');
        sUser.phone = token.phone as string | undefined;
        sUser.avatarUrl = token.avatarUrl as string | undefined;
        sUser.clinicId = token.clinicId as string | undefined;
        sUser.doctorProfileId = token.doctorProfileId as string | undefined;
      }
      return session;
    },
  },
};

/**
 * Resolves authenticated user from either Bearer token (works reliably in iframes)
 * or NextAuth server session cookie.
 */
export async function getRequestUser(req: NextRequest): Promise<SessionUser | null> {
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const verified = verifySessionToken(token);
    if (verified) return verified;
  }

  try {
    const session = await getServerSession(authOptions);
    if (session?.user) {
      const u = session.user as unknown as SessionUser;
      if (u.id && u.role) return u;
    }
  } catch {
    // No active NextAuth cookie
  }

  return null;
}

export function isStaffRole(role?: UserRole): boolean {
  return role === 'CLINIC_OWNER' || role === 'DOCTOR' || role === 'RECEPTIONIST';
}
