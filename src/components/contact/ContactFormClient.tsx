'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  ArrowLeft,
} from 'lucide-react';
import {
  DailyContactLimitError,
  submitContactInquiry,
} from '@/repositories/contactRepository';
import { getFirebaseFriendlyError } from '@/lib/formatters';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_MESSAGE_LENGTH = 10;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_EMAIL_LENGTH = 120;

export function ContactFormClient() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  // スパムボット対策用の非表示ハニーポット
  const [website, setWebsite] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    // ハニーポットに値が入っている場合は送信成功として静かに終了
    if (website.trim() !== '') {
      setIsSubmitted(true);
      return;
    }

    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedEmail !== '') {
      if (
        trimmedEmail.length > MAX_EMAIL_LENGTH ||
        !EMAIL_PATTERN.test(trimmedEmail)
      ) {
        setError('メールアドレスの形式が正しくありません。');
        return;
      }
    }

    if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
      setError(
        `内容は${MIN_MESSAGE_LENGTH}文字以上で入力してください。`
      );
      return;
    }

    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      setError(
        `内容は${MAX_MESSAGE_LENGTH}文字以内で入力してください。`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await submitContactInquiry({
        email: trimmedEmail,
        message: trimmedMessage,
      });
      setIsSubmitted(true);
      setEmail('');
      setMessage('');
    } catch (err) {
      if (err instanceof DailyContactLimitError) {
        setError(err.message);
      } else {
        setError(
          getFirebaseFriendlyError(
            err,
            '送信に失敗しました。時間をおいて再度お試しください。'
          )
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center dark:border-emerald-900/60 dark:bg-emerald-950/30">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60 dark:text-emerald-300">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-base font-bold text-slate-900 sm:text-lg dark:text-slate-100">
          送信しました
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
          ご連絡ありがとうございます。内容を確認のうえ、必要に応じて対応いたします。
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>トップページへ戻る</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsSubmitted(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <span>続けて送信する</span>
          </button>
        </div>
      </div>
    );
  }

  const trimmedLength = message.trim().length;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* スパム対策用ハニーポット */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">ウェブサイト</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <label
          htmlFor="contact-email"
          className="block text-xs font-bold text-slate-800 sm:text-sm dark:text-slate-200"
        >
          メールアドレス
          <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            任意
          </span>
        </label>
        <input
          id="contact-email"
          type="email"
          maxLength={MAX_EMAIL_LENGTH}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="返信が必要な場合のみご記入ください"
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="contact-message"
            className="block text-xs font-bold text-slate-800 sm:text-sm dark:text-slate-200"
          >
            内容
            <span className="ml-1.5 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
              必須
            </span>
          </label>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            {trimmedLength} / {MAX_MESSAGE_LENGTH}文字
          </span>
        </div>
        <textarea
          id="contact-message"
          rows={6}
          required
          minLength={MIN_MESSAGE_LENGTH}
          maxLength={MAX_MESSAGE_LENGTH}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="お問い合わせ・ご要望をご記入ください（10文字以上）"
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
      </div>

      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        送信内容は
        <Link
          href="/terms"
          className="mx-0.5 font-semibold text-sky-700 hover:underline dark:text-sky-400"
        >
          利用規約・プライバシーポリシー
        </Link>
        に基づいて取り扱います。
      </p>

      <div className="pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>送信中...</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>送信する</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
