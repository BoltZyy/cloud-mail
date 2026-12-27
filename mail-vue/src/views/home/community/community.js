// COMMUNITY: the only file you edit to change the Community section.
//
// status    'building' (we are still setting things up) or 'open' (the community is open for people to join)
// rules     short plain sentences; a string or { en, zh }
// channels  links to discussion places. Only https:// and mailto: links are shown; anything else is skipped
//           (the console says why in dev builds). Leave the list empty to show a plain "channels will appear here" note.
//           Example (uncomment and replace; these are NOT real links):
//           { id: 'chat', label: {en: 'Chat', zh: '聊天'}, description: {en: 'Say hi', zh: '打个招呼'}, href: 'https://example.com/chat' },
export const community = {
    status: 'building',
    rules: [
        {en: 'Be kind. Assume the best until shown otherwise.', zh: '友善待人，在没有证据之前先往好处想。'},
        {en: 'No personal details about other people.', zh: '不要公开他人的个人信息。'},
        {en: 'Anonymous notes stay anonymous. Do not try to find out who wrote them.', zh: '匿名的内容保持匿名，不要试图找出作者。'},
        {en: 'If something feels wrong, tell the person running this space.', zh: '如果觉得哪里不对，请告诉这个空间的管理者。'},
    ],
    channels: [],
}
