import type { FirebaseApp } from 'firebase/app';
import type { Firestore } from 'firebase/firestore';

export interface FirestoreContext {
  app: FirebaseApp;
  db: Firestore;
  firestore: typeof import('firebase/firestore');
}

let firestoreContextPromise: Promise<FirestoreContext> | null = null;
let anonymousUidPromise: Promise<string> | null = null;

/**
 * Firebase SDK（firebase/app, firebase/firestore）を必要になったタイミングで動的インポートして初期化する。
 * これにより、初期ページ表示時のクライアント JS バンドルから巨大な Firestore SDK を分離できる。
 */
export function getFirestoreContext(): Promise<FirestoreContext> {
  if (firestoreContextPromise) return firestoreContextPromise;

  firestoreContextPromise = (async () => {
    const [appMod, firestore] = await Promise.all([
      import('firebase/app'),
      import('firebase/firestore'),
    ]);

    const { getApps, initializeApp } = appMod;
    const { getFirestore, initializeFirestore } = firestore;

    const resolveFirestore = (app: FirebaseApp): Firestore => {
      if (typeof window !== 'undefined') {
        try {
          // モバイル回線・キャリアプロキシ環境でのWebChannelハングを防ぐため自動ロングポーリングを有効化
          return initializeFirestore(app, {
            experimentalAutoDetectLongPolling: true,
          });
        } catch {
          // 既に初期化済みの場合は既存インスタンスを取得
          return getFirestore(app);
        }
      }
      return getFirestore(app);
    };

    if (getApps().length > 0) {
      const app = getApps()[0];
      return { app, db: resolveFirestore(app), firestore };
    }

    const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (apiKey) {
      const app = initializeApp({
        apiKey,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      });
      return { app, db: resolveFirestore(app), firestore };
    }

    // Firebase App Hosting がサーバー/ビルド時に注入する FIREBASE_WEBAPP_CONFIG を明示的に読み込む
    const webappConfigRaw = process.env.FIREBASE_WEBAPP_CONFIG;
    if (webappConfigRaw) {
      try {
        const parsed = JSON.parse(webappConfigRaw) as Record<string, string>;
        if (parsed && parsed.projectId) {
          const app = initializeApp(parsed);
          return { app, db: resolveFirestore(app), firestore };
        }
      } catch {
        // JSON パース失敗時は後続のデフォルト初期化にフォールバック
      }
    }

    try {
      // Firebase App Hosting の自動初期化フォールバック
      const app = initializeApp();
      return { app, db: resolveFirestore(app), firestore };
    } catch {
      firestoreContextPromise = null;
      throw new Error(
        'Firebase の接続設定が見つかりません。ローカル環境では .env.local に NEXT_PUBLIC_FIREBASE_* を設定してください。'
      );
    }
  })().catch((err) => {
    firestoreContextPromise = null;
    throw err;
  });

  return firestoreContextPromise;
}

/**
 * パズル作成時のみ Firebase 匿名認証を遅延初期化して端末固有の UID を取得する。
 * authStateReady() を待つことで、リロード時に既存の匿名ユーザーを確実に復元する。
 */
export function ensureAnonymousUid(): Promise<string> {
  if (typeof window === 'undefined') {
    return Promise.reject(
      new Error('パズル投稿はブラウザからのみ実行できます。')
    );
  }
  if (anonymousUidPromise) return anonymousUidPromise;

  anonymousUidPromise = (async () => {
    const [{ app }, authMod] = await Promise.all([
      getFirestoreContext(),
      import('firebase/auth'),
    ]);
    const auth = authMod.getAuth(app);
    await auth.authStateReady();
    if (auth.currentUser) {
      return auth.currentUser.uid;
    }
    const credential = await authMod.signInAnonymously(auth);
    return credential.user.uid;
  })().catch((err) => {
    anonymousUidPromise = null;
    throw err;
  });

  return anonymousUidPromise;
}
