import 'dotenv/config';

const fallback = {
  PORT: 4000,
  NODE_ENV: 'development',
  DATABASE_URL: 'file:./data/game.db',
  JWT_SECRET: 'development-secret',
  ALLOWED_ORIGINS: 'http://localhost:5173',
  ENABLE_GHOST_CHAT: 'false',
  ENABLE_VOICE_CHAT: 'false',
} as const;

const required = ['JWT_SECRET'] as const satisfies readonly (keyof typeof fallback)[];

type EnvConfig = {
  PORT: number;
  NODE_ENV: 'development' | 'production' | 'test';
  DATABASE_URL: string;
  JWT_SECRET: string;
  ALLOWED_ORIGINS: string[];
  ENABLE_GHOST_CHAT: boolean;
  ENABLE_VOICE_CHAT: boolean;
};

function resolveBoolean(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) {
    return defaultValue;
  }
  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase());
}

export const env: EnvConfig = {
  PORT: Number(process.env.PORT ?? fallback.PORT),
  NODE_ENV: (process.env.NODE_ENV ?? fallback.NODE_ENV) as EnvConfig['NODE_ENV'],
  DATABASE_URL: process.env.DATABASE_URL ?? fallback.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET ?? fallback.JWT_SECRET,
  ALLOWED_ORIGINS: (process.env.ALLOWED_ORIGINS ?? fallback.ALLOWED_ORIGINS)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  ENABLE_GHOST_CHAT: resolveBoolean(process.env.ENABLE_GHOST_CHAT, fallback.ENABLE_GHOST_CHAT === 'true'),
  ENABLE_VOICE_CHAT: resolveBoolean(process.env.ENABLE_VOICE_CHAT, fallback.ENABLE_VOICE_CHAT === 'true'),
};

required.forEach((key) => {
  if (!env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});
