import { NextResponse } from 'next/server';
import { getFreshServerPuzzles } from '@/lib/puzzleServer';
import { toPuzzleListItem } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { puzzles, loaded } = await getFreshServerPuzzles();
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
        'Cache-Control': 'no-store',
      },
    }
  );
}
