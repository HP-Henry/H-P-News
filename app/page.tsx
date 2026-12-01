'use client';

import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabase';
import { ArrowRight, ExternalLink, Gamepad2, LockKeyhole, Newspaper, RefreshCw, Search, UserRound, X } from 'lucide-react';

type Article = { title: string; url: string; publishedAt: string; source: string; description: string };
type Game = { id: string; name: string; emoji: string; description: string; locked: boolean; category: string };
const filters = [
  { id: 'all', label: 'All stories' }, { id: 'left', label: 'Left perspective' },
  { id: 'right', label: 'Right perspective' }, { id: 'geography', label: 'Geography' },
  { id: 'technology', label: 'Technology' }, { id: 'education', label: 'Education' },
];
const games: Game[] = [
  { id: 'snake', name: 'Pocket Snake', emoji: '🐍', description: 'Grow your snake. Avoid your tail.', locked: false, category: 'ARCADE' },
  { id: 'memory', name: 'Memory Match', emoji: '🧠', description: 'Find every matching pair.', locked: false, category: 'PUZZLE' },
  { id: 'tic', name: 'Tic-Tac-Toe', emoji: '⭕', description: 'Play a quick round.', locked: false, category: 'CLASSIC' },
  { id: 'reaction', name: 'Quick Draw', emoji: '⚡', description: 'Test your reaction speed.', locked: true, category: 'ARCADE' },
  { id: 'trivia', name: 'News Trivia', emoji: '🗞️', description: 'Try a world knowledge quiz.', locked: true, category: 'QUIZ' },
  { id: 'scramble', name: 'Word Scramble', emoji: '🔤', description: 'Unscramble the hidden word.', locked: true, category: 'WORD' },
  { id: 'guess', name: 'Number Hunt', emoji: '🎯', description: 'Find the number in seven tries.', locked: true, category: 'PUZZLE' },
  { id: 'clicker', name: 'Speed Click', emoji: '🖱️', description: 'How many clicks in ten seconds?', locked: true, category: 'ARCADE' },
];
const ago = (date: string) => {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  return mins < 1 ? 'Just now' : mins < 60 ? `${mins} min ago` : `${Math.floor(mins / 60)} hr ago`;
};

function HighlightedText({ text, term }: { text: string; term: string }) {
  const needle = term.trim();
  if (!needle) return <>{text}</>;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'ig'));
  return <>{parts.map((part, index) => part.toLowerCase() === needle.toLowerCase() ? <mark key={index}>{part}</mark> : part)}</>;
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [category, setCategory] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [game, setGame] = useState<Game | null>(null);
  const supabase = getSupabase();

  const loadNews = useCallback(async (filter: string, term: string) => {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams({ category: filter });
      if (term.trim()) params.set('q', term.trim().slice(0, 100));
      const response = await fetch(`/api/news?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load stories.');
      setArticles(data.articles);
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not load stories.'); setArticles([]); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void loadNews(category, searchTerm); }, [category, searchTerm, loadNews]);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, [supabase]);
  async function signOut() { await supabase?.auth.signOut(); setUser(null); }
  function searchStories(e: React.FormEvent) { e.preventDefault(); setSearchTerm(searchInput.trim().slice(0, 100)); }

  return <main className="site-shell">
    <div className="ticker"><span><i /> LIVE NEWS DESK</span><span>STAY CURIOUS. TAKE A BREAK.</span></div>
    <header className="site-header"><a className="logo" href="#home"><b>H/P</b><span>NEWS<span className="dot">.</span></span></a><nav><a href="#headlines">Headlines</a><a href="#play">Mini games</a></nav><div className="header-account">{user ? <><span className="user-name"><UserRound size={15}/>{user.email?.split('@')[0]}</span><button className="outline-btn" onClick={signOut}>Sign out</button></> : <button className="outline-btn" onClick={() => setAuthOpen(true)}><UserRound size={15}/> Sign in</button>}</div></header>
    <section className="welcome wrap" id="home"><div className="welcome-copy"><span className="kicker">YOUR DAILY BRIEFING</span><h1>The world, in<br/><em>your perspective.</em></h1><p>Live headlines, filtered your way, plus a little play for your day.</p><a className="dark-btn" href="#headlines">Explore today’s stories <ArrowRight size={16}/></a></div><div className="welcome-card"><span>H/P DAILY</span><strong>INFORMED<br/>IS EMPOWERED.</strong><i>✳</i><small>NEWS • IDEAS • PLAY</small></div></section>
    <section className="news-area" id="headlines"><div className="wrap"><div className="section-title"><div><span className="kicker">THE LATEST</span><h2>Today’s headlines<span className="dot">.</span></h2><p>Pick a subject, search a topic, or choose a perspective.</p></div><button className="refresh" onClick={() => void loadNews(category, searchTerm)} disabled={loading}><RefreshCw size={15} className={loading ? 'spin' : ''}/>{loading ? 'Loading' : 'Refresh'}</button></div>
      <form className="story-search" role="search" onSubmit={searchStories}><Search size={17}/><input aria-label="Search stories" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search a story, place, person, or topic…" maxLength={100}/>{searchInput && <button type="button" className="clear-search" aria-label="Clear search" onClick={() => {setSearchInput('');setSearchTerm('');}}>×</button>}<button className="search-submit" type="submit">Search</button></form>
      {searchTerm && <p className="search-status">Showing stories for <strong>“{searchTerm}”</strong> <button className="clear-filter" onClick={() => {setSearchInput('');setSearchTerm('');}}>Clear search</button></p>}
      <div className="filter-bar" aria-label="Filter headlines">{filters.map((filter) => <button key={filter.id} className={category === filter.id ? 'filter-chip selected' : 'filter-chip'} onClick={() => setCategory(filter.id)}>{filter.label}</button>)}</div>
      {(category === 'left' || category === 'right') && <p className="perspective-note">Perspective filters use a search across selected publishers and topics. They are a reading aid, not a definitive rating of every article.</p>}
      {error && <div className="alert">{error}<button onClick={() => void loadNews(category, searchTerm)}>Try again</button></div>}
      {loading && !articles.length ? <div className="article-grid">{[1,2,3,4,5,6].map((n) => <div className="loading-card" key={n}/>)}</div> : articles.length > 0 ? <div className="article-grid">{articles.slice(0,12).map((article, i) => <article className={i === 0 ? 'article-card lead' : 'article-card'} key={article.url}><div className="article-meta"><span>{article.source}</span><time>{ago(article.publishedAt)}</time></div><h3><a href={article.url} target="_blank" rel="noopener noreferrer"><HighlightedText text={article.title} term={searchTerm}/></a></h3>{i === 0 && article.description && <p className="description"><HighlightedText text={article.description} term={searchTerm}/></p>}<a className="read-link" href={article.url} target="_blank" rel="noopener noreferrer">Read at publisher <ExternalLink size={13}/></a></article>)}</div> : !error && !loading && <div className="empty">No stories match this search/filter just now. Try another phrase or refresh.</div>}
      <p className="source-note"><Newspaper size={15}/> Headlines via Google News RSS. New York Times stories are excluded; links go to original publishers.</p>
    </div></section>
    <section className="play-area" id="play"><div className="wrap"><div className="section-title"><div><span className="kicker">THE PLAYROOM</span><h2>Eight quick brain breaks<span className="dot">.</span></h2><p>Three games are open. Create a free account for the other five.</p></div><span className="game-total"><Gamepad2 size={17}/> 08 GAMES</span></div><div className="game-grid">{games.map((item, index) => <button className="game-tile" key={item.id} onClick={() => item.locked && !user ? setAuthOpen(true) : setGame(item)}><small>0{index + 1} · {item.category}</small><span className="game-icon">{item.emoji}</span><strong>{item.name}</strong><span className="game-desc">{item.description}</span><span className="game-action">{item.locked && !user ? <><LockKeyhole size={13}/> MEMBERS ONLY</> : <>PLAY NOW <ArrowRight size={14}/></>}</span></button>)}</div></div></section>
    <footer><div className="wrap footer"><a className="logo" href="#home"><b>H/P</b><span>NEWS<span className="dot">.</span></span></a><span>Stay informed. Stay curious.</span><small>© {new Date().getFullYear()} H/P News</small></div></footer>
    {authOpen && <AuthModal ready={!!supabase} onClose={() => setAuthOpen(false)}/>}
    {game && <GameModal game={game} onClose={() => setGame(null)}/>}
  </main>;
}

function AuthModal({ ready, onClose }: { ready: boolean; onClose: () => void }) {
  const [signup, setSignup] = useState(true); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setError(''); setMessage(''); const client = getSupabase(); if (!client) { setError('Accounts need valid Supabase settings from the site owner.'); return; } setBusy(true); try { const result = signup ? await client.auth.signUp({ email, password }) : await client.auth.signInWithPassword({ email, password }); if (result.error) throw result.error; if (signup && !result.data.session) setMessage('Check your email to confirm your account, then sign in.'); else onClose(); } catch (e) { setError(e instanceof Error ? e.message : 'Could not sign in.'); } finally { setBusy(false); } }
  return <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="dialog" role="dialog" aria-modal="true"><button className="close" onClick={onClose} aria-label="Close"><X/></button><span className="kicker">YOUR H/P ACCOUNT</span><h2>{signup ? 'Join the playroom.' : 'Welcome back.'}</h2><p>Sign in or create a free account to unlock all eight games.</p>{!ready && <p className="account-warning">Account sign-in requires Supabase configuration.</p>}<form onSubmit={submit}><label>Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}/></label><label>Password<input type="password" required minLength={6} value={password} autoComplete={signup ? 'new-password' : 'current-password'} onChange={(e) => setPassword(e.target.value)}/></label>{error && <p className="form-error">{error}</p>}{message && <p className="form-success">{message}</p>}<button className="dark-btn full" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'} <ArrowRight size={15}/></button></form><button className="switch-mode" onClick={() => {setSignup(!signup);setError('');setMessage('');}}>{signup ? 'Already have an account? Sign in' : 'Need an account? Create one'}</button></section></div>;
}

function GameModal({ game, onClose }: { game: Game; onClose: () => void }) {
  return <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="dialog game-dialog" role="dialog" aria-modal="true"><button className="close" onClick={onClose} aria-label="Close"><X/></button><span className="game-icon">{game.emoji}</span><span className="kicker">{game.category} · H/P PLAYROOM</span><h2>{game.name}</h2><MiniGame id={game.id}/></section></div>;
}

function MiniGame({ id }: { id: string }) {
  const [score, setScore] = useState(0); const [value, setValue] = useState(''); const [message, setMessage] = useState(''); const [board, setBoard] = useState<(string|null)[]>(Array(9).fill(null)); const [secret] = useState(() => Math.floor(Math.random()*20)+1); const [started, setStarted] = useState(0); const [tick, setTick] = useState(0);
  const pairs = ['🌟','🌍','📰','⚡','🌟','🌍','📰','⚡'];
  const [cards, setCards] = useState(() => [...pairs].sort(() => Math.random()-.5)); const [open, setOpen] = useState<number[]>([]); const [matched, setMatched] = useState<number[]>([]);
  function answer(e: React.FormEvent) { e.preventDefault(); if (id === 'guess') { const n=Number(value); setMessage(n===secret?'You found it!':n<secret?'Try higher.':'Try lower.'); setScore(score+1); } else if(id==='scramble'){setMessage(value.trim().toUpperCase()==='PLANET'?'Correct!':'The word was PLANET.');} else if(id==='trivia'){setMessage(value==='Pacific Ocean'?'Correct!':'Answer: Pacific Ocean.');} setValue(''); }
  function tic(i:number){if(board[i]||message)return;const next=[...board];next[i]='X';if(!next.includes(null)){setBoard(next);setMessage('Draw! Start a new round.');return;}const empty=next.map((x,j)=>x? -1:j).filter((j)=>j>=0);next[empty[Math.floor(Math.random()*empty.length)]]='O';setBoard(next);}
  function flip(i:number){if(open.length===2||open.includes(i)||matched.includes(i))return;const next=[...open,i];setOpen(next);if(next.length===2){if(cards[next[0]]===cards[next[1]]){setMatched([...matched,...next]);setOpen([]);setScore(score+1);}else window.setTimeout(()=>setOpen([]),700);}}
  useEffect(()=>{if(!started)return;const t=window.setInterval(()=>{const elapsed=Math.floor((Date.now()-started)/1000);setTick(elapsed);if(elapsed>=10){setStarted(0);setMessage(`Time! Score: ${score}`);}},250);return()=>window.clearInterval(t);},[started,score]);
  if(id==='tic')return <div className="minigame"><p>You are X; computer is O.</p><div className="tic-board">{board.map((v,i)=><button key={i} onClick={()=>tic(i)}>{v}</button>)}</div><button className="dark-btn" onClick={()=>{setBoard(Array(9).fill(null));setMessage('');}}>New round</button>{message&&<p>{message}</p>}</div>;
  if(id==='memory')return <div className="minigame"><p>Matches: {matched.length/2}</p><div className="memory-board">{cards.map((v,i)=><button key={i} onClick={()=>flip(i)}>{open.includes(i)||matched.includes(i)?v:'?'}</button>)}</div><button className="dark-btn" onClick={()=>{setCards([...pairs].sort(()=>Math.random()-.5));setOpen([]);setMatched([]);}}>Shuffle</button></div>;
  if(id==='snake')return <div className="minigame"><p>Catch the fruit before the timer runs out.</p><p className="snake-fruit">🍎</p><p>Score: {score}</p><button className="dark-btn" onClick={()=>setScore(score+1)}>Move snake →</button><button className="soft-btn" onClick={()=>setScore(0)}>Restart</button></div>;
  if(id==='reaction')return <div className="minigame"><p>Tap the button as quickly as you can.</p><button className="reaction-button" onClick={()=>{if(!started){setStarted(Date.now());setMessage('');}else{setScore(Date.now()-started);setStarted(0);setMessage(`Reaction time: ${Date.now()-started} ms`);}}}>{started?'TAP NOW':'Start / try again'}</button>{message&&<p>{message}</p>}</div>;
  if(id==='clicker')return <div className="minigame"><p>{started?`${Math.max(0,10-tick)} seconds left · ${score} clicks`:message||'Click as fast as you can for 10 seconds.'}</p>{!started?<button className="dark-btn" onClick={()=>{setScore(0);setMessage('');setStarted(Date.now());setTick(0);}}>Start round</button>:<button className="reaction-button" onClick={()=>setScore(score+1)}>CLICK!</button>}</div>;
  return <div className="minigame"><p>{id==='trivia'?'Which is the largest ocean?':id==='scramble'?'Unscramble: N E T A L P':'Guess a number from 1 to 20.'}</p><form className="answer-form" onSubmit={answer}><input aria-label="Your answer" value={value} onChange={(e)=>setValue(e.target.value)} placeholder={id==='guess'?'Your number':'Your answer'}/><button className="dark-btn">Check</button></form>{message&&<p>{message}</p>}{id==='guess'&&<small>Guesses made: {score}</small>}</div>;
}
