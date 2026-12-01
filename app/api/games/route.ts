import { getServerSupabase } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

export const revalidate = 300;

const defaults = [
  { id: 'snake', name: 'Pocket Snake', emoji: '🐍', description: 'Grow your snake. Avoid your tail.', locked: false, category: 'ARCADE', position: 1 },
  { id: 'memory', name: 'Memory Match', emoji: '🧠', description: 'Find all the matching pairs.', locked: false, category: 'PUZZLE', position: 2 },
  { id: 'tic', name: 'Tic-Tac-Toe', emoji: '⭕', description: 'Can you outsmart the computer?', locked: false, category: 'CLASSIC', position: 3 },
  { id: 'reaction', name: 'Quick Draw', emoji: '⚡', description: 'Test your reaction speed.', locked: true, category: 'ARCADE', position: 4 },
  { id: 'trivia', name: 'News Trivia', emoji: '🗞️', description: 'A quick round of world knowledge.', locked: true, category: 'QUIZ', position: 5 },
  { id: 'scramble', name: 'Word Scramble', emoji: '🔤', description: 'Unscramble the hidden word.', locked: true, category: 'WORD', position: 6 },
  { id: 'guess', name: 'Number Hunt', emoji: '🎯', description: 'Find the secret number in 7 tries.', locked: true, category: 'PUZZLE', position: 7 },
  { id: 'clicker', name: 'Speed Click', emoji: '🖱️', description: 'How many clicks in 10 seconds?', locked: true, category: 'ARCADE', position: 8 },
];

export async function GET() {
  const db = getServerSupabase(true);
  if (!db) return NextResponse.json({ games: defaults, source: 'defaults' });

  try {
    const { data, error } = await db.from('games')
      .select('id,name,emoji,description,locked,category,position')
      .eq('enabled', true).order('position');
    if (error || !data?.length) {
      if (error) console.error('Could not load game catalog:', error.message);
      return NextResponse.json({ games: defaults, source: 'defaults' });
    }
    return NextResponse.json({ games: data, source: 'database' }, {
      headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=600' },
    });
  } catch (error) {
    console.error('Game catalog request failed:', error);
    return NextResponse.json({ games: defaults, source: 'defaults' });
  }
}
