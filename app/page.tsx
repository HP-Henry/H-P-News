'use client';

import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabase } from '@/lib/supabase';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bolt, Check, ChevronRight, Clock3, ExternalLink, Gamepad2, Globe2, LockKeyhole, LogIn, Menu, Newspaper, RefreshCw, Sparkles, Trophy, UserRound, X } from 'lucide-react';

type Article = { title: string; url: string; publishedAt: string; source: string; description: string };
type Game = { id: string; name: string; emoji: string; description: string; locked: boolean; category: string };

const games: Game[] = [
  { id: 'snake', name: 'Pocket Snake', emoji: '🐍', description: 'Grow your snake. Avoid your tail.', locked: false, category: 'ARCADE' },
  { id: 'memory', name: 'Memory Match', emoji: '🧠', description: 'Find all the matching pairs.', locked: false, category: 'PUZZLE' },
  { id: 'tic', name: 'Tic-Tac-Toe', emoji: '⭕', description: 'Can you outsmart the computer?', locked: false, category: 'CLASSIC' },
  { id: 'reaction', name: 'Quick Draw', emoji: '⚡', description: 'Test your reaction speed.', locked: true, category: 'ARCADE' },
  { id: 'trivia', name: 'News Trivia', emoji: '🗞️', description: 'A quick round of world knowledge.', locked: true, category: 'QUIZ' },
  { id: 'scramble', name: 'Word Scramble', emoji: '🔤', description: 'Unscramble the hidden word.', locked: true, category: 'WORD' },
  { id: 'guess', name: 'Number Hunt', emoji: '🎯', description: 'Find the secret number in 7 tries.', locked: true, category: 'PUZZLE' },
  { id: 'clicker', name: 'Speed Click', emoji: '🖱️', description: 'How many clicks in 10 seconds?', locked: true, category: 'ARCADE' },
];

function timeAgo(date: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours} hr ago` : `${Math.floor(hours / 24)} days ago`;
}

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState<Game | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const supabase = getSupabase();

  const loadNews = useCallback(async () => {
    setNewsLoading(true);
    setNewsError('');
    try {
      const response = await fetch('/api/news');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not load headlines.');
      setArticles(data.articles);
    } catch (error) {
      setNewsError(error instanceof Error ? error.message : 'Could not load headlines.');
    } finally { setNewsLoading(false); }
  }, []);

  useEffect(() => { void loadNews(); }, [loadNews]);
  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  async function signOut() { await supabase?.auth.signOut(); setUser(null); }
  function openGame(game: Game) {
    if (game.locked && !user) { setAuthOpen(true); return; }
    setGameOpen(game);
  }

  return <main>
    <div className="topline"><span><span className="live-dot" /> LIVE HEADLINES</span><span className="topline-note">Independent reads. A little play.</span><span className="top-date">YOUR DAILY BRIEFING</span></div>
    <header className="header wrap">
      <a className="brand" href="#home" aria-label="H/P News home"><span className="brand-mark">H/P</span><span className="brand-name">NEWS<span className="brand-period">.</span></span></a>
      <nav className={mobileMenu ? 'nav nav-open' : 'nav'}><a href="#headlines" onClick={() => setMobileMenu(false)}>Headlines</a><a href="#games" onClick={() => setMobileMenu(false)}>Mini games</a><a href="#about" onClick={() => setMobileMenu(false)}>About</a></nav>
      <div className="header-actions">{user ? <><span className="signed-in"><UserRound size={15} /> {user.email?.split('@')[0]}</span><button className="account-button" onClick={signOut}>Sign out</button></> : <button className="account-button" onClick={() => setAuthOpen(true)}><UserRound size={16} /> Sign in</button>}<button className="menu-button" aria-label="Toggle navigation" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X size={21} /> : <Menu size={21} />}</button></div>
    </header>

    <section className="hero wrap" id="home">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> THE WORLD, IN THE KNOW</div><h1>Good news.<br /><span>Good perspective.</span></h1><p>Your front-row seat to what’s happening — and a few minutes of fun when you need a break.</p><div className="hero-cta"><a className="button button-dark" href="#headlines">Read today’s news <ArrowDown size={16} /></a><a className="text-link" href="#games">Take a play break <ChevronRight size={16} /></a></div><div className="hero-meta"><span><Globe2 size={15} /> Headlines from around the world</span><span><Clock3 size={15} /> Updated throughout the day</span></div></div>
      <div className="hero-art" aria-label="Illustration of the daily news"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="paper-card"><div className="paper-top"><span>H/P DAILY</span><span>VOL. 01</span></div><div className="paper-image"><span>THE<br />WORLD<br />TODAY</span><div className="sun" /><div className="hill hill-a" /><div className="hill hill-b" /></div><div className="paper-lines"><i /><i /><i /></div><div className="paper-footer">STAY CURIOUS. STAY INFORMED.</div></div><span className="sparkle sparkle-a">✳</span><span className="sparkle sparkle-b">✦</span><span className="art-caption">YOUR WORLD, AT A GLANCE</span></div>
    </section>

    <section className="news-section" id="headlines"><div className="wrap"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE LATEST</div><h2>Today’s headlines<span className="brand-period">.</span></h2><p className="section-sub">A live selection of stories from trusted publishers.</p></div><button className="refresh-button" onClick={() => void loadNews()} disabled={newsLoading}><RefreshCw size={15} className={newsLoading ? 'spin' : ''} /> {newsLoading ? 'Updating' : 'Refresh'}</button></div>
    {newsError && <div className="news-alert"><span>{newsError}</span><button className="text-link" onClick={() => void loadNews()}>Try again <RefreshCw size={14} /></button></div>}
    {newsLoading && articles.length === 0 ? <div className="loading-grid">{[1, 2, 3, 4, 5, 6].map((n) => <div className="skeleton" key={n} />)}</div> : articles.length > 0 && <div className="news-grid">{articles.slice(0, 12).map((article, index) => <article className={`news-card ${index === 0 ? 'featured-card' : ''}`} key={`${article.url}-${index}`}><div className="article-meta"><span className="source-label">{article.source}</span><span>{timeAgo(article.publishedAt)}</span></div><h3><a href={article.url} target="_blank" rel="noopener noreferrer">{article.title}</a></h3>{index === 0 && article.description && <p className="article-description" dangerouslySetInnerHTML={{ __html: article.description }} />}<a className="article-link" href={article.url} target="_blank" rel="noopener noreferrer">Read story <ExternalLink size={13} /></a></article>)}</div>}
    <div className="news-footnote"><Newspaper size={15} /> Headlines are provided by Google News. Stories link to their original publishers.</div>
    </div></section>

    <section className="games-section" id="games"><div className="wrap"><div className="section-heading game-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE PLAYROOM</div><h2>A little play goes a long way<span className="brand-period">.</span></h2><p className="section-sub">Eight quick games for your brain break. Three are open to everyone.</p></div><div className="game-count"><Gamepad2 size={18} /><span><b>08</b> MINI GAMES</span></div></div><div className="games-grid">{games.map((game, index) => <button className={`game-card ${game.locked && !user ? 'game-locked' : ''}`} key={game.id} onClick={() => openGame(game)}><span className="game-number">0{index + 1}</span><span className="game-emoji">{game.emoji}</span><span className="game-category">{game.category}</span><strong>{game.name}</strong><span className="game-description">{game.description}</span><span className="game-card-bottom">{game.locked && !user ? <><LockKeyhole size={13} /> MEMBERS ONLY</> : <>PLAY NOW <ChevronRight size={14} /></>}</span>{game.locked && !user && <span className="lock-badge"><LockKeyhole size={13} /></span>}</button>)}</div><div className="games-note"><Sparkles size={16} /><span>Sign in for the full playroom. It’s free to join.</span><button className="text-link" onClick={() => setAuthOpen(true)}>{user ? 'You’re all set!' : 'Create an account'} <ChevronRight size={15} /></button></div></div></section>

    <footer id="about"><div className="wrap footer-inner"><a className="brand footer-brand" href="#home"><span className="brand-mark">H/P</span><span className="brand-name">NEWS<span className="brand-period">.</span></span></a><p>Stay informed. Stay curious. Take a little break.</p><span className="copyright">© {new Date().getFullYear()} H/P News</span></div></footer>
    {authOpen && <AuthModal supabaseReady={!!supabase} onClose={() => setAuthOpen(false)} />}
    {gameOpen && <GameModal game={gameOpen} onClose={() => setGameOpen(null)} />}
  </main>;
}

function AuthModal({ supabaseReady, onClose }: { supabaseReady: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError(''); setMessage('');
    const supabase = getSupabase();
    if (!supabase) { setError('Accounts are not configured yet. Add your Supabase URL and anon key to the Vercel environment variables.'); return; }
    setBusy(true);
    try {
      const result = mode === 'signup'
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (mode === 'signup' && !result.data.session) setMessage('Check your email to confirm your new account, then come back to sign in.');
      else onClose();
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.'); }
    finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section className="modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button><div className="modal-icon"><UserRound size={22} /></div><div className="eyebrow"><span className="eyebrow-line" /> YOUR H/P ACCOUNT</div><h2 id="auth-title">{mode === 'signup' ? 'Join the playroom.' : 'Welcome back.'}</h2><p className="modal-sub">{mode === 'signup' ? 'Create a free account to unlock all eight games.' : 'Sign in to pick up where you left off.'}</p>{!supabaseReady && <div className="setup-note"><Bolt size={16} /> Account sign-in needs Supabase environment variables configured by the site owner.</div>}<form onSubmit={submit}><label>Email address<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Password<input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label>{error && <p className="form-error">{error}</p>}{message && <p className="form-success"><Check size={16} /> {message}</p>}<button className="button button-dark auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create free account' : 'Sign in'} <ArrowRight size={16} /></button></form><p className="auth-switch">{mode === 'signup' ? 'Already have an account?' : 'New to H/P News?'} <button onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); setMessage(''); }}>{mode === 'signup' ? 'Sign in' : 'Create one'}</button></p></section></div>;
}

function GameModal({ game, onClose }: { game: Game; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section className="modal game-modal" role="dialog" aria-modal="true" aria-label={game.name}><button className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button><div className="game-modal-head"><span>{game.emoji}</span><div><div className="game-category">{game.category} • H/P PLAYROOM</div><h2>{game.name}</h2></div></div><GamePlay key={game.id} id={game.id} /></section></div>;
}

function GamePlay({ id }: { id: string }) {
  switch (id) {
    case 'snake': return <SnakeGame />;
    case 'memory': return <MemoryGame />;
    case 'tic': return <TicGame />;
    case 'reaction': return <ReactionGame />;
    case 'trivia': return <TriviaGame />;
    case 'scramble': return <ScrambleGame />;
    case 'guess': return <GuessGame />;
    default: return <ClickerGame />;
  }
}

function SnakeGame() {
  const initial = [{ x: 3, y: 3 }, { x: 2, y: 3 }, { x: 1, y: 3 }];
  const [snake, setSnake] = useState(initial);
  const [food, setFood] = useState({ x: 6, y: 4 });
  const [direction, setDirection] = useState({ x: 1, y: 0 });
  const [running, setRunning] = useState(false);
  const [over, setOver] = useState(false);
  const [score, setScore] = useState(0);
  const step = useCallback((dir = direction) => {
    setSnake((current) => {
      const head = { x: current[0].x + dir.x, y: current[0].y + dir.y };
      if (head.x < 0 || head.x > 7 || head.y < 0 || head.y > 7 || current.some((p) => p.x === head.x && p.y === head.y)) { setRunning(false); setOver(true); return current; }
      const ate = head.x === food.x && head.y === food.y;
      if (ate) { setScore((s) => s + 1); setFood({ x: Math.floor(Math.random() * 8), y: Math.floor(Math.random() * 8) }); }
      return [head, ...current.slice(0, ate ? undefined : -1)];
    });
  }, [direction, food]);
  useEffect(() => { if (!running) return; const timer = window.setInterval(() => step(), 260); return () => window.clearInterval(timer); }, [running, step]);
  const turn = (x: number, y: number) => { if (x + direction.x === 0 && y + direction.y === 0) return; setDirection({ x, y }); if (!over) setRunning(true); };
  const reset = () => { setSnake(initial); setFood({ x: 6, y: 4 }); setDirection({ x: 1, y: 0 }); setScore(0); setOver(false); setRunning(false); };
  return <div className="game-content"><div className="game-score">SCORE <b>{score}</b></div><div className="snake-board">{Array.from({ length: 64 }, (_, i) => { const x = i % 8, y = Math.floor(i / 8); const isSnake = snake.some((p) => p.x === x && p.y === y); return <span key={i} className={isSnake ? 'snake-cell snake-body' : food.x === x && food.y === y ? 'snake-cell snake-food' : 'snake-cell'}>{food.x === x && food.y === y ? '●' : ''}</span>; })}</div><p className="game-hint">Use the arrows to guide your snake. Don’t hit the edge!</p><div className="snake-controls"><button onClick={() => turn(0, -1)} aria-label="Up"><ArrowUp /></button><div><button onClick={() => turn(-1, 0)} aria-label="Left"><ArrowLeft /></button><button onClick={() => turn(0, 1)} aria-label="Down"><ArrowDown /></button><button onClick={() => turn(1, 0)} aria-label="Right"><ArrowRight /></button></div></div>{over ? <p className="game-result">Game over! You scored {score}.</p> : null}<button className="button button-dark game-action" onClick={over ? reset : () => setRunning(!running)}>{over ? 'Play again' : running ? 'Pause' : 'Start game'}</button></div>;
}

function MemoryGame() {
  const symbols = ['🌟', '🌍', '📰', '⚡', '🌟', '🌍', '📰', '⚡'];
  const [cards, setCards] = useState(() => [...symbols].sort(() => Math.random() - .5));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  function flip(index: number) {
    if (busy || flipped.includes(index) || matched.includes(index)) return;
    const next = [...flipped, index]; setFlipped(next);
    if (next.length === 2) { setMoves((n) => n + 1); setBusy(true); if (cards[next[0]] === cards[next[1]]) { setMatched((m) => [...m, ...next]); setFlipped([]); setBusy(false); } else window.setTimeout(() => { setFlipped([]); setBusy(false); }, 750); }
  }
  function reset() { setCards([...symbols].sort(() => Math.random() - .5)); setFlipped([]); setMatched([]); setMoves(0); }
  return <div className="game-content"><div className="game-score">MOVES <b>{moves}</b></div><div className="memory-grid">{cards.map((card, i) => <button className={`memory-card ${flipped.includes(i) || matched.includes(i) ? 'revealed' : ''}`} key={i} onClick={() => flip(i)}>{flipped.includes(i) || matched.includes(i) ? card : '?'}</button>)}</div><p className="game-hint">Flip two cards and find every matching pair.</p>{matched.length === cards.length && <p className="game-result">Perfect match! Finished in {moves} moves.</p>}<button className="button button-dark game-action" onClick={reset}>Shuffle &amp; play again</button></div>;
}

function TicGame() {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const winner = wins.find((line) => board[line[0]] && board[line[0]] === board[line[1]] && board[line[1]] === board[line[2]])?.map((i) => board[i])[0];
  const done = !!winner || board.every(Boolean);
  function play(index: number) {
    if (board[index] || done) return;
    const next = [...board]; next[index] = 'X';
    if (!wins.some((line) => line.every((i) => next[i] === 'X')) && next.some((v) => !v)) { const options = next.map((v, i) => v ? -1 : i).filter((i) => i >= 0); const move = options.includes(4) ? 4 : options[Math.floor(Math.random() * options.length)]; next[move] = 'O'; }
    setBoard(next); setTurn('X');
  }
  return <div className="game-content"><p className="game-hint">You’re <b className="mark-x">X</b>. The computer is <b className="mark-o">O</b>.</p><div className="tic-grid">{board.map((v, i) => <button key={i} className={`tic-cell ${v === 'X' ? 'mark-x' : 'mark-o'}`} onClick={() => play(i)}>{v}</button>)}</div><p className="game-result">{winner ? `${winner === 'X' ? 'You win!' : 'The computer wins!'}` : done ? 'It’s a draw!' : 'Your turn — make a move.'}</p><button className="button button-dark game-action" onClick={() => { setBoard(Array(9).fill(null)); setTurn('X'); }}>New round</button></div>;
}

function ReactionGame() {
  const [state, setState] = useState<'idle' | 'wait' | 'go' | 'done' | 'early'>('idle');
  const [start, setStart] = useState(0); const [score, setScore] = useState(0);
  function begin() { setState('wait'); window.setTimeout(() => { setStart(Date.now()); setState((s) => s === 'wait' ? 'go' : s); }, 1300 + Math.random() * 2200); }
  function tap() { if (state === 'wait') setState('early'); else if (state === 'go') { setScore(Date.now() - start); setState('done'); } }
  return <div className="game-content"><button className={`reaction-pad reaction-${state}`} onClick={state === 'idle' || state === 'done' || state === 'early' ? begin : tap}>{state === 'idle' ? 'Tap to start' : state === 'wait' ? 'Wait for green…' : state === 'go' ? 'TAP NOW!' : state === 'early' ? 'Too soon! Tap to try again' : `${score} ms — Play again`}</button><p className="game-hint">{state === 'done' ? score < 250 ? 'Lightning fast!' : 'Nice reflexes. Can you beat that?' : 'Wait for the green screen, then tap as fast as you can.'}</p></div>;
}

const trivia = [{ q: 'Which ocean is the largest on Earth?', a: 'Pacific Ocean', options: ['Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean'] }, { q: 'What is the capital of Japan?', a: 'Tokyo', options: ['Seoul', 'Tokyo', 'Beijing'] }, { q: 'Which planet is known as the Red Planet?', a: 'Mars', options: ['Venus', 'Jupiter', 'Mars'] }];
function TriviaGame() {
  const [round, setRound] = useState(0); const [answer, setAnswer] = useState('');
  const question = trivia[round % trivia.length];
  return <div className="game-content trivia-content"><div className="game-score">QUESTION <b>{round + 1}</b></div><h3 className="question-text">{question.q}</h3><div className="answer-list">{question.options.map((option) => <button key={option} disabled={!!answer} className={`answer-option ${answer === option ? (option === question.a ? 'correct' : 'wrong') : answer && option === question.a ? 'correct' : ''}`} onClick={() => setAnswer(option)}>{option}{answer === option && (option === question.a ? <Check size={17} /> : <X size={17} />)}</button>)}</div>{answer && <p className="game-result">{answer === question.a ? 'That’s right!' : `Not quite — it was ${question.a}.`}</p>}<button className="button button-dark game-action" disabled={!answer} onClick={() => { setRound(round + 1); setAnswer(''); }}>Next question <ArrowRight size={15} /></button></div>;
}

const words = ['PLANET', 'REPORT', 'GLOBAL', 'READER', 'BRIGHT'];
function ScrambleGame() {
  const [round, setRound] = useState(0); const [guess, setGuess] = useState(''); const [result, setResult] = useState('');
  const answer = words[round % words.length];
  const scrambled = answer.split('').sort((a, b) => a.localeCompare(b)).join('');
  function check(e: React.FormEvent) { e.preventDefault(); setResult(guess.trim().toUpperCase() === answer ? 'You got it!' : `Not quite — the word was ${answer}.`); }
  return <div className="game-content"><p className="game-hint">Unscramble the letters to find the word.</p><div className="scramble-letters">{scrambled.split('').map((letter, i) => <span key={i}>{letter}</span>)}</div><form className="guess-form" onSubmit={check}><input aria-label="Your answer" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Type your answer" autoComplete="off" /><button className="button button-dark" type="submit">Check</button></form>{result && <p className="game-result">{result}</p>}<button className="button button-light game-action" onClick={() => { setRound(round + 1); setGuess(''); setResult(''); }}>New word <ArrowRight size={15} /></button></div>;
}

function GuessGame() {
  const [secret, setSecret] = useState(() => Math.floor(Math.random() * 50) + 1); const [value, setValue] = useState(''); const [tries, setTries] = useState(0); const [hint, setHint] = useState(''); const won = hint.startsWith('You found');
  function submit(e: React.FormEvent) { e.preventDefault(); const num = Number(value); if (!num || num < 1 || num > 50) { setHint('Pick a number from 1 to 50.'); return; } setTries((n) => n + 1); setHint(num === secret ? `You found it in ${tries + 1} ${tries === 0 ? 'try' : 'tries'}!` : num < secret ? 'A little higher ↑' : 'A little lower ↓'); setValue(''); }
  return <div className="game-content"><div className="game-score">TRIES <b>{tries}/7</b></div><p className="game-hint">I’m thinking of a number between 1 and 50.</p><form className="guess-form" onSubmit={submit}><input type="number" min="1" max="50" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Your guess" aria-label="Your number guess" /><button className="button button-dark">Guess</button></form><p className="game-result">{hint || 'You have 7 tries. Make them count!'}</p>{(won || tries >= 7) && <button className="button button-light game-action" onClick={() => { setSecret(Math.floor(Math.random() * 50) + 1); setTries(0); setHint(''); }}>Play again</button>}</div>;
}

function ClickerGame() {
  const [active, setActive] = useState(false); const [count, setCount] = useState(0); const [seconds, setSeconds] = useState(10); const [round, setRound] = useState(false);
  useEffect(() => { if (!active) return; const timer = window.setInterval(() => setSeconds((s) => { if (s <= 1) { window.clearInterval(timer); setActive(false); setRound(true); return 0; } return s - 1; }), 1000); return () => window.clearInterval(timer); }, [active]);
  function start() { setCount(0); setSeconds(10); setRound(false); setActive(true); }
  return <div className="game-content clicker-content"><div className="clicker-stats"><div><b>{count}</b><span>CLICKS</span></div><div><b>{seconds}s</b><span>TIME LEFT</span></div></div>{active ? <button className="clicker-button" onClick={() => setCount((n) => n + 1)}>CLICK!</button> : <button className="button button-dark game-action" onClick={start}>{round ? 'Play again' : 'Start 10-second round'}</button>}{round && <p className="game-result">{count} clicks! {count >= 40 ? 'Incredible speed!' : 'Can you beat your score?'}</p>}</div>;
}
