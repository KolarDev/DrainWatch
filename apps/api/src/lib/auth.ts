import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prisma } from './prisma.js';
import { env } from '../config/env.js';

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: ['https://drain-watch-two.vercel.app', env.WEB_ORIGIN, ...(env.WEB_ORIGINS?.split(',').map((origin) => origin.trim()) ?? [])],
  emailAndPassword: { enabled: true, requireEmailVerification: false, autoSignIn: true },
  advanced: { useSecureCookies: env.NODE_ENV === 'production' },
  user: {
    additionalFields: {
      role: { type: 'string', defaultValue: 'RESIDENT', input: false },
    },
  },
});
