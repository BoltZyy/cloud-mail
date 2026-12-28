// COMMUNITY: the only file you edit to change the Community section.
//
// status    'building' (we are still setting things up) or 'open' (the community is open for people to join)
// rules     short plain sentences; a string or { en, id }
// channels  links to discussion places. Only https:// and mailto: links are shown; anything else is skipped
//           (the console says why in dev builds). Leave the list empty to show a plain "channels will appear here" note.
//           Example (uncomment and replace; these are NOT real links):
//           { id: 'chat', label: {en: 'Chat', id: 'Obrolan'}, description: {en: 'Say hi', id: 'Sapa kami'}, href: 'https://example.com/chat' },
export const community = {
    status: 'building',
    rules: [
        {en: 'Be kind. Assume the best until shown otherwise.', id: 'Bersikap baik. Berprasangka baik dulu sampai terbukti sebaliknya.'},
        {en: 'No personal details about other people.', id: 'Jangan bagikan data pribadi orang lain.'},
        {en: 'Anonymous notes stay anonymous. Do not try to find out who wrote them.', id: 'Catatan anonim tetap anonim. Jangan mencari tahu penulisnya.'},
        {en: 'If something feels wrong, tell the person running this space.', id: 'Kalau ada yang terasa salah, beri tahu pengelola ruang ini.'},
    ],
    channels: [],
}
