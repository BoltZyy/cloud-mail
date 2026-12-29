// Confession wall strings. Kept out of i18n/en.js and id.js on purpose: en and id are checked for key parity,
// and this feature keeps its own small dictionary with English as the fallback.
const en = {
    title: 'Confession Wall', lead: 'Write what you have been holding in. No name, no account.',
    writeLabel: 'Your note', placeholder: 'Write something you have been holding…', tagLegend: 'Optional: pick a feel',
    send: 'Post anonymously', posting: 'Posting…', posted: 'Posted.',
    all: 'All', search: 'Search notes', searchBtn: 'Search', clearSearch: 'Clear search',
    loadMore: 'Load more', loading: 'Loading…', empty: 'Nothing here yet.', loadError: 'Could not load notes. Try again.',
    report: 'Report', reportLegend: 'Why are you reporting this?', reportSend: 'Send report', reportDone: 'Thank you. The report was sent.',
    reasonMissing: 'Choose a reason first.',
    cancel: 'Cancel', charCount: '{count}/500',
    verify: 'Verify you are human before posting.', verifyMissing: 'Complete the check first.',
    verifyUnavailable: 'Anonymous posts are not available right now.',
    errEmpty: 'Write something first.', errLong: 'Up to 500 characters.', errLinks: 'Too many links.',
    errSession: 'Your session ended. Sign in again to continue.', errForbidden: 'You do not have permission for this.',
    errDuplicate: 'This was already posted today.', errLimit: 'Daily limit reached. Try again tomorrow.',
    errGeneric: 'Something went wrong. Try again.',
    tags: {feeling: 'Feeling', wish: 'Wish', confession: 'Confession', thought: 'Thought'},
    reasons: {abuse: 'Abuse or threats', spam: 'Spam', personal: 'Personal information', other: 'Other'},
    adminTitle: 'Moderation', adminLead: 'Only you can see this panel. Hidden notes stay in the database but are not shown.',
    adminEmpty: 'No notes to review.', reports: 'Reports: {count}', hidden: 'Hidden', visible: 'Visible',
    hide: 'Hide', restore: 'Restore', remove: 'Delete', removeAsk: 'Delete this note for good?', removeYes: 'Yes, delete',
    adminRefresh: 'Refresh', adminDone: 'Done.', adminFailed: 'The action did not work. Refresh and try again.',
}

const id = {
    title: 'Dinding Pengakuan', lead: 'Tulis yang selama ini kamu pendam. Tanpa nama, tanpa akun.',
    writeLabel: 'Catatanmu', placeholder: 'Tulis sesuatu yang selama ini kamu pendam…', tagLegend: 'Opsional: pilih rasanya',
    send: 'Kirim anonim', posting: 'Mengirim…', posted: 'Terkirim.',
    all: 'Semua', search: 'Cari catatan', searchBtn: 'Cari', clearSearch: 'Hapus pencarian',
    loadMore: 'Muat lagi', loading: 'Memuat…', empty: 'Belum ada catatan.', loadError: 'Catatan gagal dimuat. Coba lagi.',
    report: 'Laporkan', reportLegend: 'Kenapa kamu melaporkan ini?', reportSend: 'Kirim laporan', reportDone: 'Terima kasih. Laporanmu sudah terkirim.',
    reasonMissing: 'Pilih alasan dulu.',
    cancel: 'Batal', charCount: '{count}/500',
    verify: 'Buktikan dulu bahwa kamu manusia sebelum mengirim.', verifyMissing: 'Selesaikan verifikasi dulu.',
    verifyUnavailable: 'Kiriman anonim belum tersedia saat ini.',
    errEmpty: 'Tulis sesuatu dulu.', errLong: 'Maksimal 500 karakter.', errLinks: 'Link terlalu banyak.',
    errSession: 'Sesimu sudah berakhir. Masuk lagi untuk melanjutkan.', errForbidden: 'Kamu tidak punya izin untuk ini.',
    errDuplicate: 'Catatan ini sudah dikirim hari ini.', errLimit: 'Batas harian sudah tercapai. Coba lagi besok.',
    errGeneric: 'Terjadi kesalahan. Coba lagi.',
    tags: {feeling: 'Perasaan', wish: 'Harapan', confession: 'Pengakuan', thought: 'Pikiran'},
    reasons: {abuse: 'Pelecehan atau ancaman', spam: 'Spam', personal: 'Data pribadi', other: 'Lainnya'},
    adminTitle: 'Moderasi', adminLead: 'Hanya kamu yang bisa melihat panel ini. Catatan tersembunyi tetap ada di database, tetapi tidak ditampilkan.',
    adminEmpty: 'Tidak ada catatan untuk ditinjau.', reports: 'Laporan: {count}', hidden: 'Tersembunyi', visible: 'Tampil',
    hide: 'Sembunyikan', restore: 'Pulihkan', remove: 'Hapus', removeAsk: 'Hapus catatan ini selamanya?', removeYes: 'Ya, hapus',
    adminRefresh: 'Segarkan', adminDone: 'Selesai.', adminFailed: 'Tindakan gagal. Segarkan lalu coba lagi.',
    // Terjemahan ini belum ditinjau pengguna.
}

const dictionaries = {en, id}

// Looks up a key for the active language, falls back to English, and fills {placeholders}.
export function confessionText(key, lang, params = {}) {
    const dict = dictionaries[lang === 'id' ? 'id' : 'en']
    const value = key.split('.').reduce((node, part) => (node ? node[part] : undefined), dict)
        ?? key.split('.').reduce((node, part) => (node ? node[part] : undefined), en)
    if (typeof value !== 'string') return key
    return value.replace(/\{(\w+)\}/g, (_, name) => (name in params ? String(params[name]) : `{${name}}`))
}
