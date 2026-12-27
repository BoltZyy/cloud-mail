import {computed, ref} from 'vue'
import {fhStorage} from '@/utils/fh-storage.js'
import {announcements as source} from '@/data/announcements.js'
import {
    addReadId, isNew, newCount, normalizeAnnouncements, parseReadIds, pruneReadIds, publishedOnly, sortAnnouncements,
} from '@/views/announcements/announcements-logic.js'

// localStorage keys (browser-wide, not per account; see utils/fh-storage.js)
export const KEY_READ = 'fh-announce-read'
export const KEY_FILTER = 'fh-announce-filter'

// Shared by the bell, the page and the homepage summary, so reading something updates all three at once.
const {items: all, errors} = normalizeAnnouncements(source)
if (errors.length && import.meta.env.DEV) console.warn('[announcements] skipped entries:\n' + errors.join('\n'))

const now = ref(Date.now())
const readIds = ref([])
let started = false

function start() {
    if (started) return
    started = true
    readIds.value = parseReadIds(fhStorage.get(KEY_READ, []))
    const kept = pruneReadIds(readIds.value, all.map((it) => it.id))
    if (kept.length !== readIds.value.length) {
        readIds.value = kept
        fhStorage.set(KEY_READ, kept)
    }
    if (typeof window === 'undefined') return
    // another tab read something: follow it
    window.addEventListener('storage', (e) => {
        if (e.key === KEY_READ || e.key === null) readIds.value = parseReadIds(fhStorage.get(KEY_READ, []))
    })
    // a tab left open overnight: re-evaluate what counts as published / new
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) now.value = Date.now()
    })
}

export function useAnnouncements() {
    start()
    const published = computed(() => sortAnnouncements(publishedOnly(all, now.value)))
    const readSet = computed(() => new Set(readIds.value))
    const newTotal = computed(() => newCount(published.value, readSet.value, now.value))
    const isNewItem = (item) => isNew(item, readSet.value, now.value)

    function save(next) {
        if (next === readIds.value) return
        readIds.value = next
        fhStorage.set(KEY_READ, next)
    }

    function markRead(id) {
        save(addReadId(readIds.value, id))
    }

    function markAllRead() {
        let next = readIds.value
        for (const it of published.value) next = addReadId(next, it.id)
        save(next)
    }

    return {published, newTotal, isNewItem, markRead, markAllRead}
}
