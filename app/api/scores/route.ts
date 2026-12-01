import { getServerSupabase } from '@/lib/supabase-server';
import { NextResponse } from 'next/server';

const gameIds = new Set(['snake', 'memory', 'tic', 'reaction', 'trivia', 'scramble', 'guess', 'clicker']);

export async function POST(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Sign in is required to save a game result.' }, { status: 401 });
  }

  const db = getServerSupabase();
  if (!db) return NextResponse.json({ error: 'Account storage is not configured yet.' }, { status: 503 });

  const body = await request.json().catch(() => null) as { gameId?: string; score?: number; metadata?: unknown } | null;
  if (!body || !body.gameId || !gameIds.has(body.gameId) || !Number.isFinite(body.score) || (body.score ?? -1) < 0 || (body.score ?? 0) > 1000000) {
    return NextResponse.json({ error: 'Invalid game result.' }, { status: 400 });
  }

  try {
    const token = authorization.slice('Bearer '.length);
    const { data: { user }, error: authError } = await db.auth.getUser(token);
    if (authError || !user) return NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 });

    const { data, error } = await db.from('game_scores').insert({
      user_id: user.id,
      game_id: body.gameId,
      score: Math.floor(body.score as number),
      metadata: body.metadata && typeof body.metadata === 'object' ? body.metadata : {},
    }).select('id,game_id,score,created_at').single();
    if (error) {
      console.error('Could not save game result:', error.message);
      return NextResponse.json({ error: 'Could not save your score. Please check the database setup.' }, { status: 500 });
    }
    return NextResponse.json({ result: data }, { status: 201 });
  } catch (error) {
    console.error('Score request failed:', error);
    return NextResponse.json({ error: 'Could not save your score right now.' }, { status: 500 });
  }
}
