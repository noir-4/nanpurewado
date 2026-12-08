import { NextResponse } from 'next/server';
import { getServerPuzzles } from '@/lib/puzzleServer';
import { toPuzzleListItem } from '@/lib/seo';

export async function GET() {
  const { puzzles, loaded } = await getServerPuzzles();
  if (!loaded) {
    return NextResponse.json(
      { error: 'パズル一覧の取得に失敗しました。' },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { puzzles: puzzles.map(toPuzzleListItem) },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    }
  );
}
