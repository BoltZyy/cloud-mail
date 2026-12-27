// Secret Box, pure logic (no Vue, no DOM, no network). Notes live only in this browser (see fh-storage.js).
export const KEY_SECRET_NOTES = 'fh-secret-notes'
export const MAX_NOTES = 30
export const MAX_NOTE_LEN = 500
export const TAGS = ['feeling', 'wish', 'confession', 'thought']
export const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/

const clampTag = (tag) => (TAGS.includes(tag) ? tag : null)
const isInt = (v) => typeof v === 'number' && Number.isInteger(v)

// keeps line breaks (a note can be a few lines), trims the ends, drops blank lines at the edges
export const cleanText = (raw) => String(raw ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim()

// returns {list} (newest first) or {error: 'empty' | 'long'}
export function addNote(list, rawText, tag, now) {
    const text = cleanText(rawText)
    if (!text) return {error: 'empty'}
    if (text.length > MAX_NOTE_LEN) return {error: 'long'}
    const id = `s${now.toString(36)}-${list.length}`
    const note = {id, text, tag: clampTag(tag), created: now}
    return {list: [note, ...list].slice(0, MAX_NOTES), id}
}

export const removeNote = (list, id) => list.filter((n) => n.id !== id)

// repairs what is stored: junk, empty or too long texts, duplicate or invalid ids are dropped
export function parseNotes(raw) {
    if (!Array.isArray(raw)) return []
    const seen = new Set(), out = []
    for (const r of raw) {
        if (!r || typeof r !== 'object') continue
        const text = cleanText(r.text)
        if (!ID_PATTERN.test(r.id) || seen.has(r.id) || !text || text.length > MAX_NOTE_LEN) continue
        seen.add(r.id)
        out.push({id: r.id, text, tag: clampTag(r.tag), created: isInt(r.created) ? r.created : 0})
    }
    return out.sort((a, b) => b.created - a.created).slice(0, MAX_NOTES)
}

// what the copy button puts on the clipboard: the note and a footer, never a date or any device detail
export const formatForCopy = (note, footer) => `${note.text}\n\n${footer}`

// the sealed view shows a short preview only in the list header; the full text needs a tap
export const preview = (text, max = 60) => {
    const one = String(text || '').replace(/\s+/g, ' ').trim()
    return one.length > max ? one.slice(0, max - 1) + '…' : one
}
