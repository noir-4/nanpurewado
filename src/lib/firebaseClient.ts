import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

export interface FirestoreContext {
  app: FirebaseApp;
  db: Firestore;
  auth: Auth | null;
  firestore: typeof import('firebase/firestore');
}

let firestoreContextPromise: Promise<FirestoreContext> | null = null;
let anonymousUidPromise: Promise<string> | null = null;

function resolveFirebaseApp(
  appMod: typeof import('firebase/app')
): FirebaseApp {
  const { getApps, initializeApp } = appMod;
  if (getApps().length > 0) {
    return getApps()[0];
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (apiKey) {
    return initializeApp({
      apiKey,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    });
  }

  // Firebase App Hosting がサーバー/ビルド時に注入する FIREBASE_WEBAPP_CONFIG を明示的に読み込む
  const webappConfigRaw = process.env.FIREBASE_WEBAPP_CONFIG;
  if (webappConfigRaw) {
    try {
      const parsed = JSON.parse(webappConfigRaw) as Record<string, string>;
      if (parsed && parsed.projectId) {
        return initializeApp(parsed);
      }
    } catch {
      // JSON パース失敗時は後続のデフォルト初期化にフォールバック
    }
  }

  try {
    // Firebase App Hosting の自動初期化フォールバック
    return initializeApp();
  } catch {
    throw new Error(
      'Firebase の接続設定が見つかりません。ローカル環境では .env.local に NEXT_PUBLIC_FIREBASE_* を設定してください。'
    );
  }
}

/**
 * Firebase SDK を必要になったタイミングで動的インポートして初期化する。
 * ブラウザ環境では Firestore が認証トークンを確実に認識できるよう、
 * 必ず firebase/auth の getAuth(app) を initializeFirestore(app) より先に登録する。
 */
export function getFirestoreContext(): Promise<FirestoreContext> {
  if (firestoreContextPromise) return firestoreContextPromise;

  firestoreContextPromise = (async () => {
    const isBrowser = typeof window !== 'undefined';

    const [appMod, authMod, firestore] = await Promise.all([
      import('firebase/app'),
      isBrowser ? import('firebase/auth') : Promise.resolve(null),
      import('firebase/firestore'),
    ]);

    const app = resolveFirebaseApp(appMod);

    // Firestore 初期化より前に Auth コンポーネントを登録し、request.auth のトークン連携を保証する
    const auth = authMod ? authMod.getAuth(app) : null;

    const { getFirestore, initializeFirestore } = firestore;
    let db: Firestore;
    if (isBrowser) {
      try {
        // モバイル回線・キャリアプロキシ環境でのWebChannelハングを防ぐため自動ロングポーリングを有効化
        db = initializeFirestore(app, {
          experimentalAutoDetectLongPolling: true,
        });
      } catch {
        // 既に初期化済みの場合は既存インスタンスを取得
        db = getFirestore(app);
      }
    } else {
      db = getFirestore(app);
    }

    return { app, db, auth, firestore };
  })().catch((err) => {
    firestoreContextPromise = null;
    throw err;
  });

  return firestoreContextPromise;
}

/**
 * パズル作成時に Firebase 匿名認証を完了して端末固有の UID を取得する。
 * authStateReady() と getIdToken() を待つことで、既存ユーザーの復元と
 * Firestore リクエストへの認証トークン付与を確実にする。
 */
export function ensureAnonymousUid(): Promise<string> {
  if (typeof window === 'undefined') {
    return Promise.reject(
      new Error('パズル投稿はブラウザからのみ実行できます。')
    );
  }
  if (anonymousUidPromise) return anonymousUidPromise;

  anonymousUidPromise = (async () => {
    const [{ auth }, authMod] = await Promise.all([
      getFirestoreContext(),
      import('firebase/auth'),
    ]);
    if (!auth) {
      throw new Error('Firebase Auth の初期化に失敗しました。');
    }

    await auth.authStateReady();
    let user = auth.currentUser;
    if (!user) {
      const credential = await authMod.signInAnonymously(auth);
      user = credential.user;
    }

    await user.getIdToken();
    return user.uid;
  })().catch((err) => {
    anonymousUidPromise = null;
    throw err;
  });

  return anonymousUidPromise;
}
