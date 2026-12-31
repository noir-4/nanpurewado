import type { Timestamp } from 'firebase/firestore';
import { ensureAnonymousUid, getFirestoreContext } from '@/lib/firebaseClient';

export const CONTACTS_COLLECTION = 'contacts';
export const USER_CONTACT_QUOTAS_COLLECTION = 'user_contact_quotas';
export const DAILY_CONTACT_LIMIT = 5;

export interface ContactSubmissionInput {
  email: string;
  message: string;
}

export class DailyContactLimitError extends Error {
  readonly code = 'daily-contact-limit-exceeded';

  constructor(limit: number = DAILY_CONTACT_LIMIT) {
    super(
      `本日の送信上限（1日${limit}件まで）に達しました。日本時間の0時以降に再度お試しください。`
    );
    this.name = 'DailyContactLimitError';
  }
}

const jstDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function isSameJstDate(a: Date, b: Date): boolean {
  return jstDateFormatter.format(a) === jstDateFormatter.format(b);
}

interface UserContactQuotaDoc {
  count?: number;
  lastSubmittedAt?: Timestamp;
  lastContactId?: string;
}

export async function submitContactInquiry(
  input: ContactSubmissionInput
): Promise<string> {
  const uid = await ensureAnonymousUid();
  const { db, firestore } = await getFirestoreContext();
  const { collection, doc, runTransaction, serverTimestamp } = firestore;

  const contactRef = doc(collection(db, CONTACTS_COLLECTION));
  const quotaRef = doc(db, USER_CONTACT_QUOTAS_COLLECTION, uid);
  const nowIso = new Date().toISOString();

  await runTransaction(db, async (tx) => {
    const quotaSnap = await tx.get(quotaRef);
    const now = new Date();
    let nextCount = 1;

    if (quotaSnap.exists()) {
      const data = quotaSnap.data() as UserContactQuotaDoc;
      const prevDate = data.lastSubmittedAt?.toDate();
      if (prevDate && isSameJstDate(prevDate, now)) {
        const currentCount = typeof data.count === 'number' ? data.count : 0;
        if (currentCount >= DAILY_CONTACT_LIMIT) {
          throw new DailyContactLimitError(DAILY_CONTACT_LIMIT);
        }
        nextCount = currentCount + 1;
      }
    }

    tx.set(quotaRef, {
      count: nextCount,
      lastSubmittedAt: serverTimestamp(),
      lastContactId: contactRef.id,
    });

    tx.set(contactRef, {
      id: contactRef.id,
      uid,
      email: input.email.trim(),
      message: input.message.trim(),
      createdAt: nowIso,
      submittedAt: serverTimestamp(),
    });
  });

  return contactRef.id;
}
