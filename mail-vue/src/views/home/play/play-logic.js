// Pure logic for the Playground mini-games and tools (no Vue, no DOM, no storage: tested in plain Node).
// Every random source is passed in (rng: () => [0, 1)), so the tests can replay any game exactly.
export const KEY_MEMORY_BEST = 'fh-play-memory-best'
export const KEY_REACTION_BEST = 'fh-play-reaction-best'
export const KEY_FOCUS_MIN = 'fh-play-focus-min'
export const KEY_IDEAS = 'fh-play-ideas'
export const KEY_VOTED = 'fh-play-voted'

export const DAY_MS = 86400000
export const MAX_IDEAS = 50
export const MAX_IDEA_LEN = 140
export const MAX_VOTED = 200
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/
const isInt = (v) => typeof v === 'number' && Number.isInteger(v)
const clampInt = (v, lo, hi) => Math.min(hi, Math.max(lo, isInt(v) ? v : lo))
export const shuffle = (list, rng) => {
    const a = [...list]
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
}

// ---------- memory match
export const MEMORY_SYMBOLS = ['◆', '●', '▲', '■', '★', '✦']
export function newMemory(rng) {
    const values = shuffle([...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS], rng)
    return {cards: values.map((value, i) => ({id: i, value, open: false, matched: false})), picks: [], moves: 0, locked: false}
}

// Opens one card. When two cards are open the move is counted: a match stays open, a mismatch locks the board
// until hideMemory() closes them (the UI does that after a short pause).
export function flipMemory(state, index) {
    const card = state.cards[index]
    if (!card || state.locked || card.open || card.matched) return state
    const cards = state.cards.map((c, i) => (i === index ? {...c, open: true} : c))
    const picks = [...state.picks, index]
    if (picks.length < 2) return {...state, cards, picks}
    const [a, b] = picks
    const moves = state.moves + 1
    if (cards[a].value === cards[b].value) {
        return {...state, cards: cards.map((c, i) => (i === a || i === b ? {...c, matched: true} : c)), picks: [], moves}
    }
    return {...state, cards, picks, moves, locked: true}
}

export function hideMemory(state) {
    if (!state.locked) return state
    return {...state, cards: state.cards.map((c) => (c.matched ? c : {...c, open: false})), picks: [], locked: false}
}

export const memoryDone = (state) => state.cards.length > 0 && state.cards.every((c) => c.matched)

// best = fewest moves to clear the board; only a number in a sane range is trusted
export const parseBest = (v, lo, hi) => (isInt(v) && v >= lo && v <= hi ? v : null)
export const parseMemoryBest = (v) => parseBest(v, 6, 200)
export const betterBest = (best, value) => (best === null || value < best ? value : best)

// ---------- reaction time
export const reactionIdle = () => ({phase: 'idle'})
export const reactionDelay = (rng) => 1500 + Math.floor(rng() * 2500)
export const reactionMs = (ms) => Math.max(0, Math.round(ms))
export const parseReactionBest = (v) => parseBest(v, 60, 5000)

// one tap on the big button; returns the next state, a delay to schedule, and a finished result when there is one
export function reactionTap(state, now, rng) {
    if (state.phase === 'waiting') return {state: {phase: 'early'}, cancel: true}
    if (state.phase === 'ready') {
        const ms = reactionMs(now - state.readyAt)
        return {state: {phase: 'result', ms}, result: ms}
    }
    return {state: {phase: 'waiting'}, schedule: reactionDelay(rng)}
}
export const reactionReady = (state, now) => (state.phase === 'waiting' ? {phase: 'ready', readyAt: now} : state)

// ---------- focus timer (end time based, so a backgrounded tab still finishes on time)
export const FOCUS_PRESETS = [15, 25, 45]
export const normalizeFocusMinutes = (v) => (FOCUS_PRESETS.includes(v) ? v : 25)
export const focusIdle = (minutes) => ({minutes: normalizeFocusMinutes(minutes), running: false, endAt: null, leftMs: null})
export function focusRemaining(s, now) {
    if (s.running) return Math.max(0, s.endAt - now)
    return s.leftMs !== null ? Math.max(0, s.leftMs) : s.minutes * 60000
}
export const focusStart = (s, now) => ({...s, running: true, endAt: now + focusRemaining(s, now), leftMs: null})
export const focusPause = (s, now) => (s.running ? {...s, running: false, endAt: null, leftMs: focusRemaining(s, now)} : s)
export const focusResume = (s, now) => (s.running ? s : focusStart(s, now))
export const focusDone = (s, now) => focusRemaining(s, now) === 0
export function formatClock(ms) {
    const total = Math.ceil(Math.max(0, ms) / 1000)
    const m = Math.floor(total / 60), sec = total % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

// ---------- breathing (4-4-6, four cycles; text only, no endless motion)
export const BREATH_PATTERN = [['inhale', 4000], ['hold', 4000], ['exhale', 6000]]
export const BREATH_CYCLES = 4
export const BREATH_TOTAL_MS = BREATH_PATTERN.reduce((a, [, ms]) => a + ms, 0) * BREATH_CYCLES
export function breathPhase(elapsedMs) {
    if (!(elapsedMs >= 0)) return {name: 'inhale', left: 4, done: false}
    if (elapsedMs >= BREATH_TOTAL_MS) return {name: 'done', left: 0, done: true}
    const cycleMs = BREATH_PATTERN.reduce((a, [, ms]) => a + ms, 0)
    let within = elapsedMs % cycleMs
    for (const [name, ms] of BREATH_PATTERN) {
        if (within < ms) return {name, left: Math.ceil((ms - within) / 1000), done: false}
        within -= ms
    }
    return {name: 'inhale', left: 4, done: false}
}

// ---------- fun box
export const coinFlip = (rng) => (rng() < 0.5 ? 'heads' : 'tails')
export const rollDice = (rng, count) => Array.from({length: clampInt(count, 1, 3)}, () => Math.floor(rng() * 6) + 1)
export const utcDayIndex = (now) => Math.floor(now / DAY_MS)
export const promptIndex = (dayIndex, count) => (count > 0 ? ((dayIndex % count) + count) % count : 0)

// ---------- idea board (local, per browser)
export function parseIdeas(raw) {
    if (!Array.isArray(raw)) return []
    const seen = new Set(), out = []
    for (const r of raw) {
        if (!r || typeof r !== 'object') continue
        const text = typeof r.text === 'string' ? r.text.trim() : ''
        if (!ID_PATTERN.test(r.id) || seen.has(r.id) || !text || text.length > MAX_IDEA_LEN) continue
        seen.add(r.id)
        out.push({id: r.id, text, votes: clampInt(r.votes, 0, 100000), created: isInt(r.created) ? r.created : 0})
    }
    return out.slice(-MAX_IDEAS)
}
export function parseVoted(raw, validIds) {
    if (!Array.isArray(raw)) return []
    const ok = new Set(validIds)
    return [...new Set(raw)].filter((id) => typeof id === 'string' && ok.has(id)).slice(-MAX_VOTED)
}

// returns {list} or {error: 'empty' | 'long' | 'duplicate'}
export function addIdea(list, rawText, now) {
    const text = String(rawText ?? '').replace(/\s+/g, ' ').trim()
    if (!text) return {error: 'empty'}
    if (text.length > MAX_IDEA_LEN) return {error: 'long'}
    if (list.some((it) => it.text.toLowerCase() === text.toLowerCase())) return {error: 'duplicate'}
    const id = `i${now.toString(36)}-${list.length}`
    const next = [...list, {id, text, votes: 0, created: now}]
    return {list: next.slice(-MAX_IDEAS), id}
}

// a vote is a toggle per browser: voting again takes it back
export function toggleVote(list, voted, id) {
    const target = list.find((it) => it.id === id)
    if (!target) return {list, voted}
    if (voted.includes(id)) {
        return {list: list.map((it) => (it.id === id ? {...it, votes: Math.max(0, it.votes - 1)} : it)), voted: voted.filter((x) => x !== id)}
    }
    return {list: list.map((it) => (it.id === id ? {...it, votes: it.votes + 1} : it)), voted: [...voted, id].slice(-MAX_VOTED)}
}

export const sortIdeas = (list) => [...list].sort((a, b) => (b.votes - a.votes) || (b.created - a.created) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
