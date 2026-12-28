// ANNOUNCEMENTS: the only file you edit to publish something.
//
// Add an object to the array below (newest anywhere: the page sorts them, pinned first, then by date).
//   id        unique, lowercase letters/digits/dashes, e.g. 'maintenance-jan-12' (it is also the link: /announcements#maintenance-jan-12)
//   date      'YYYY-MM-DD'. A future date hides the post until that day, so you can schedule one.
//   category  'release' | 'update' | 'maintenance' | 'notice'
//   pinned    true keeps it at the top (optional)
//   title / summary / content
//             a plain string, or { en: '...', id: '...' } (a missing language falls back to English).
//             content: separate paragraphs with a blank line. It is shown as plain text, never as HTML.
//
// "New" = not opened yet and published less than 30 days ago. An entry with a typo is skipped (the console says why in dev builds).
//
// These three are SAMPLES: replace them before you publish.
export const announcements = [
    {
        id: 'frostfall-look',
        date: '2026-12-26',
        category: 'release',
        pinned: true,
        title: {en: 'A new look: Frostfall', id: 'Tampilan baru: Frostfall'},
        summary: {
            en: 'The homepage has a cooler, calmer palette in both light and dark mode.',
            id: 'Beranda memakai palet yang lebih sejuk dan tenang, di mode terang maupun gelap.',
        },
        content: {
            en: 'Dark mode is now a deep, near-black night with frost-blue accents. Light mode is a snow-day white with slate ink.\n\nYou can still tune the glass effect in Settings, or from the sliders button in the bar.',
            id: 'Mode gelap kini malam nyaris hitam dengan aksen biru es. Mode terang berupa putih salju dengan tinta abu batu.\n\nEfek kaca tetap bisa diatur di Pengaturan, atau lewat tombol geser di bar atas.',
        },
    },
    {
        id: 'announcements-page',
        date: '2026-12-26',
        category: 'update',
        title: {en: 'Announcements are here', id: 'Pengumuman sudah hadir'},
        summary: {
            en: 'Releases, maintenance and notices now live on one page. The bell in the top bar shows when something is new.',
            id: 'Rilis, pemeliharaan, dan pemberitahuan kini ada di satu halaman. Lonceng di bar atas memberi tahu bila ada yang baru.',
        },
        content: {
            en: 'Use the search box or the category buttons to find something. Pinned posts stay at the top.\n\nWhat you have read is remembered in this browser only.',
            id: 'Gunakan kotak pencarian atau tombol kategori untuk mencari. Pengumuman yang disematkan selalu di atas.\n\nYang sudah Anda baca hanya disimpan di browser ini.',
        },
    },
    {
        id: 'welcome',
        date: '2026-12-20',
        category: 'notice',
        title: {en: 'Welcome to this little corner', id: 'Selamat datang di sudut kecil ini'},
        summary: {
            en: 'A personal mail space with a few small things to play with. Take a look around.',
            id: 'Ruang surat pribadi, plus beberapa hal kecil untuk dimainkan. Silakan lihat-lihat.',
        },
        content: {
            en: 'Mail is the core. Playground, Secret Box and Community are small extras that are opening up one by one.',
            id: 'Email adalah fitur utamanya. Playground, Kotak Rahasia, dan Komunitas adalah fitur kecil yang dibuka bertahap.',
        },
    },
]
