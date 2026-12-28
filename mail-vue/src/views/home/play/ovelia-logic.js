// Pure matching for Ask the Ovelia (no Vue, no DOM, no network, no storage).
export const MAX_QUESTION = 160

const words = (text) => ` ${String(text ?? '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `

export function matchTopic(question, topics) {
    const hay = words(question)
    return topics.find((t) => t.keywords.some((k) => hay.includes(words(k)))) ?? null
}

// returns {reply, topic} or {error: 'empty'}; `previous` avoids the same line twice in a row
export function ask(question, lang, data, rng, previous = '') {
    if (!words(question).trim()) return {error: 'empty'}
    const topic = matchTopic(question, data.topics)
    const lines = (topic ?? data.fallback)[lang === 'id' ? 'id' : 'en']
    const pool = lines.length > 1 ? lines.filter((l) => l !== previous) : lines
    return {reply: pool[Math.floor(rng() * pool.length)], topic: topic ? topic.name : 'fallback'}
}
