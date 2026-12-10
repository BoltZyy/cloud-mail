// Primary navigation shown in the floating top bar (desktop) and the bottom bar (mobile).
// 'home' scrolls to the top; the others are section ids on the homepage.
// (nav-links.js is still used by the footer and is intentionally left as is.)
export const navItems = [
    {
        id: 'home',
        label: 'Home',
        icon: ['M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
    },
    {
        id: 'playground',
        label: 'Playground',
        icon: [
            'M7 6h10a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4c-1.5 0-2.2-.8-3-2h-4c-.8 1.2-1.5 2-3 2a4 4 0 0 1-4-4v-4a4 4 0 0 1 4-4z',
            'M7.5 10v4M5.5 12h4',
            'M15.5 11.5h.01M18 13h.01',
        ],
    },
    {
        id: 'secret-box',
        label: 'Secret Box',
        icon: [
            'M7 11V8a5 5 0 0 1 10 0v3',
            'M6 11h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z',
        ],
    },
    {
        id: 'community',
        label: 'Community',
        icon: [
            'M10 11a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5z',
            'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20',
            'M15.5 4.7a3.25 3.25 0 0 1 0 6.1',
            'M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35',
        ],
    },
]

// Homepage sections after the hero, in page order. Everything above the first one counts as 'home'.
export const sectionIds = ['playground', 'secret-box', 'community']
