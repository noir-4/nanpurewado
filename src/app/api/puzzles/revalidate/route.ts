import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { PUZZLES_CACHE_TAG } from '@/lib/puzzleServer';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    revalidateTag(PUZZLES_CACHE_TAG);
    revalidatePath('/');
    revalidatePath('/sudoku');
    revalidatePath('/crossword');
    revalidatePath('/sitemap.xml');
  } catch (err) {
    console.warn('[API] Failed to revalidate puzzle list:', err);
  }
  return NextResponse.json(
    { ok: true },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
