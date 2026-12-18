/**
 * 部分一致でブロックするNGワード（通常語と誤爆しにくい明確な禁止表現）
 */
export const SUBSTRING_NG_WORDS: string[] = [
  '死ね',
  'ころす',
  '殺す',
  'くたばれ',
  '馬鹿',
  'きえろ',
  '消えろ',
  'うざい',
  'きもい',
  'セックス',
  'オナニー',
  'フェラ',
  'アナル',
  'レイプ',
  'ポルノ',
  'ちんぽ',
  'ちんちん',
  'おまんこ',
  'エロい',
  'エロ動画',
  'エロ画像',
  'エロ漫画',
  'エロ本',
  'エロサイト',
  'エロゲー',
  '暴力',
  'ぼうりょく',
  '犯罪',
  'はんざい',
  '闇バイト',
  'やみばいと',
  '詐欺',
  '麻薬',
  'まやく',
  '覚せい剤',
  '覚醒剤',
  'かくせいざい',
  '自殺',
  'じさつ',
];

/**
 * 完全一致でブロックするNGワード
 * （「ウサギ→さぎ」「ピエロ→えろ」「シネマ→しね」「パチンコ→ちんこ」「運行→うんこ」
 *  などの通常語への誤爆を防ぐため、単語全体が一致した場合のみブロックする）
 */
export const EXACT_NG_WORDS: string[] = [
  'しね',
  'ばか',
  'あほ',
  'くず',
  'ごみ',
  'ちんこ',
  'まんこ',
  'うんこ',
  'えろ',
  'さぎ',
];

/**
 * 互換用：全NGワード一覧
 */
export const NG_WORDS: string[] = [...SUBSTRING_NG_WORDS, ...EXACT_NG_WORDS];

export interface NgCheckResult {
  hasNg: boolean;
  matchedWord?: string;
}

const SMALL_TO_LARGE_HIRAGANA: Record<string, string> = {
  ぁ: 'あ',
  ぃ: 'い',
  ぅ: 'う',
  ぇ: 'え',
  ぉ: 'お',
  っ: 'つ',
  ゃ: 'や',
  ゅ: 'ゆ',
  ょ: 'よ',
  ゎ: 'わ',
  ゕ: 'か',
  ゖ: 'け',
};

/**
 * NFKC正規化（半角カナ・全角英数の吸収）、空白・中黒の除去、
 * カタカナ→ひらがな変換、小書き仮名→大書き仮名変換（クロスワード盤面仕様対応）を行う。
 */
function normalizeForNgCheck(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\s\u200B-\u200D\uFEFF・･_]+/g, '')
    .replace(/[\u30a1-\u30f6]/g, (ch) =>
      String.fromCharCode(ch.charCodeAt(0) - 0x60)
    )
    .replace(
      /[ぁぃぅぇぉっゃゅょゎゕゖ]/g,
      (ch) => SMALL_TO_LARGE_HIRAGANA[ch] ?? ch
    );
}

const NORMALIZED_SUBSTRING_NG = SUBSTRING_NG_WORDS.map((word) => ({
  word,
  normalized: normalizeForNgCheck(word),
}));

const NORMALIZED_EXACT_NG = EXACT_NG_WORDS.map((word) => ({
  word,
  normalized: normalizeForNgCheck(word),
}));

const ENGLISH_SEX_WORD_REGEX = /(?:^|[^a-z])sex(?:[^a-z]|$)/i;

/**
 * テキストまたはテキスト配列の中にNGワードが含まれているか判定する
 * （ひらがな・カタカナ・半角カナ・小文字/大文字の違いを吸収してチェックする）
 */
export function checkNgWords(texts: string | string[]): NgCheckResult {
  const list = Array.isArray(texts) ? texts : [texts];
  for (const rawText of list) {
    if (!rawText) continue;

    const nfkcText = rawText.normalize('NFKC');
    if (ENGLISH_SEX_WORD_REGEX.test(nfkcText)) {
      return {
        hasNg: true,
        matchedWord: 'SEX',
      };
    }

    const normalized = normalizeForNgCheck(rawText);
    if (!normalized) continue;

    for (const entry of NORMALIZED_SUBSTRING_NG) {
      if (normalized.includes(entry.normalized)) {
        return {
          hasNg: true,
          matchedWord: entry.word,
        };
      }
    }

    for (const entry of NORMALIZED_EXACT_NG) {
      if (normalized === entry.normalized) {
        return {
          hasNg: true,
          matchedWord: entry.word,
        };
      }
    }
  }
  return { hasNg: false };
}
