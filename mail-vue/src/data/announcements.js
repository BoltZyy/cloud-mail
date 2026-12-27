// ANNOUNCEMENTS: the only file you edit to publish something.
//
// Add an object to the array below (newest anywhere: the page sorts them, pinned first, then by date).
//   id        unique, lowercase letters/digits/dashes, e.g. 'maintenance-jan-12' (it is also the link: /announcements#maintenance-jan-12)
//   date      'YYYY-MM-DD'. A future date hides the post until that day, so you can schedule one.
//   category  'release' | 'update' | 'maintenance' | 'notice'
//   pinned    true keeps it at the top (optional)
//   title / summary / content
//             a plain string, or { en: '...', zh: '...' } (a missing language falls back to English).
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
        title: {en: 'A new look: Frostfall', zh: '全新外观：Frostfall'},
        summary: {
            en: 'The homepage has a cooler, calmer palette in both light and dark mode.',
            zh: '主页在浅色和深色模式下都换上了更清爽、更安静的配色。',
        },
        content: {
            en: 'Dark mode is now a deep, near-black night with frost-blue accents. Light mode is a snow-day white with slate ink.\n\nYou can still tune the glass effect in Settings, or from the sliders button in the bar.',
            zh: '深色模式现在是近乎纯黑的夜色，搭配冰蓝色点缀；浅色模式则是雪后的白色与石板灰墨色。\n\n你仍然可以在设置中，或通过顶部栏的滑块按钮调整玻璃效果。',
        },
    },
    {
        id: 'announcements-page',
        date: '2026-12-26',
        category: 'update',
        title: {en: 'Announcements are here', zh: '公告页面上线了'},
        summary: {
            en: 'Releases, maintenance and notices now live on one page. The bell in the top bar shows when something is new.',
            zh: '版本发布、维护和通知现在集中在一个页面。顶部栏的铃铛会提示有新内容。',
        },
        content: {
            en: 'Use the search box or the category buttons to find something. Pinned posts stay at the top.\n\nWhat you have read is remembered in this browser only.',
            zh: '可以用搜索框或类别按钮查找内容，置顶的公告会一直显示在最上面。\n\n你已读的内容只保存在当前浏览器中。',
        },
    },
    {
        id: 'welcome',
        date: '2026-12-20',
        category: 'notice',
        title: {en: 'Welcome to this little corner', zh: '欢迎来到这个小角落'},
        summary: {
            en: 'A personal mail space with a few small things to play with. Take a look around.',
            zh: '一个私人的邮件空间，还有一些可以随手玩玩的小东西。随便看看吧。',
        },
        content: {
            en: 'Mail is the core. Playground, Secret Box and Community are small extras that are opening up one by one.',
            zh: '邮件是核心功能。游乐场、秘密盒子和社区是陆续开放的小功能。',
        },
    },
]
