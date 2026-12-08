const FIREBASE_WEBAPP_ENV_MAP = [
  ['apiKey', 'NEXT_PUBLIC_FIREBASE_API_KEY'],
  ['authDomain', 'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN'],
  ['projectId', 'NEXT_PUBLIC_FIREBASE_PROJECT_ID'],
  ['storageBucket', 'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET'],
  ['messagingSenderId', 'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID'],
  ['appId', 'NEXT_PUBLIC_FIREBASE_APP_ID'],
];

/** @type {import('next').NextConfig} */
function buildFirebasePublicEnv() {
  const env = {};
  const raw = process.env.FIREBASE_WEBAPP_CONFIG;
  if (!raw) return env;

  try {
    const parsed = JSON.parse(raw);
    for (const [jsonKey, envKey] of FIREBASE_WEBAPP_ENV_MAP) {
      if (!process.env[envKey] && parsed[jsonKey]) {
        env[envKey] = parsed[jsonKey];
      }
    }
  } catch {
    // JSON パース失敗時は無視
  }

  return env;
}

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  env: buildFirebasePublicEnv(),
};

export default nextConfig;
