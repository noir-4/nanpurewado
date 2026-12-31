export interface GuideMeta {
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  category: 'sudoku' | 'crossword';
  categoryLabel: string;
  level: string;
  readingTime: string;
  description: string;
}

export const GUIDE_ARTICLES: GuideMeta[] = [
  {
    slug: 'sudoku',
    href: '/guide/sudoku',
    title: 'ナンプレ（数独）の遊び方・解き方のコツ',
    shortTitle: 'ナンプレの遊び方',
    category: 'sudoku',
    categoryLabel: 'ナンプレ',
    level: '初級',
    readingTime: '約3分',
    description:
      '9×9の基本ルール3つと、クロスチェック法・フルハウス・候補数字メモを活用した解き方の基礎を解説します。',
  },
  {
    slug: 'sudoku-techniques',
    href: '/guide/sudoku-techniques',
    title: 'ナンプレ中級・上級テクニック解説（予約・X-Wing等）',
    shortTitle: 'ナンプレ中上級テクニック',
    category: 'sudoku',
    categoryLabel: 'ナンプレ',
    level: '中〜上級',
    readingTime: '約5分',
    description:
      '基本だけでは詰まる問題に効く「隠れシングル」「ネイキッドペア（予約）」「ロックドキャンディデイト」「X-Wing」を具体例付きで解説します。',
  },
  {
    slug: 'sudoku-unique-solution',
    href: '/guide/sudoku-unique-solution',
    title: 'ナンプレ「唯一解」とは？良問を作るヒント数と配置のコツ',
    shortTitle: '唯一解ナンプレの作り方',
    category: 'sudoku',
    categoryLabel: 'ナンプレ',
    level: '作成向け',
    readingTime: '約4分',
    description:
      '答えが1通りに定まる「唯一解」の意味、難易度ごとのヒント数目安、理詰めで楽しく解けるナンプレを作成する手順を解説します。',
  },
  {
    slug: 'crossword',
    href: '/guide/crossword',
    title: 'クロスワードの作り方ガイド・良問を作るコツ',
    shortTitle: 'クロスワードの作り方',
    category: 'crossword',
    categoryLabel: 'クロスワード',
    level: '初級',
    readingTime: '約3分',
    description:
      '3×3〜15×15サイズの作成手順、カギ番号の自動採番ルール、カタカナ小文字（ッ・ャ・ュ・ョ）の扱い方をわかりやすく解説します。',
  },
  {
    slug: 'crossword-grid-design',
    href: '/guide/crossword-grid-design',
    title: 'クロスワードの黒マス配置ルールと盤面設計のコツ',
    shortTitle: '黒マス配置と盤面設計',
    category: 'crossword',
    categoryLabel: 'クロスワード',
    level: '作成向け',
    readingTime: '約4分',
    description:
      '盤面を分断しない黒マス配置の基本原則、サイズ別のおすすめ黒マス比率、「ン」や長音「ー」を活かす盤面設計術を紹介します。',
  },
  {
    slug: 'crossword-clues',
    href: '/guide/crossword-clues',
    title: '解きやすくて面白いクロスワードのカギ（ヒント文）の書き方',
    shortTitle: 'カギ（ヒント文）の書き方',
    category: 'crossword',
    categoryLabel: 'クロスワード',
    level: '作成向け',
    readingTime: '約4分',
    description:
      '別解が出ないカギ文の作り方、初心者向け・上級者向けの難易度調整、解いたときに閃きが生まれるヒント表現の実例集です。',
  },
];

export function getRelatedGuides(currentSlug: string): GuideMeta[] {
  return GUIDE_ARTICLES.filter((g) => g.slug !== currentSlug);
}
