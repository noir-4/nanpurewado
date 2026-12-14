'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { PUZZLES_CACHE_TAG } from '@/lib/puzzleServer';

export async function revalidatePuzzleList(): Promise<void> {
  revalidateTag(PUZZLES_CACHE_TAG);
  revalidatePath('/');
}
