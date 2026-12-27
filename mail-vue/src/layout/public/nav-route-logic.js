// The tabs describe sections of the homepage. On any other public page (e.g. /announcements) they have to take you
// back to the homepage first, and none of them is the "current" one. Pure, so it is tested without a browser.
export const HOME_ROUTE = 'home'

export const isHomeRoute = (name) => name === HOME_ROUTE

// What a tab click does: scroll when the homepage is already shown, otherwise go there and scroll once it is rendered.
export function planTabClick(routeName, id) {
    return isHomeRoute(routeName) ? {type: 'scroll', id} : {type: 'navigate-then-scroll', id}
}

// the highlighted tab: the tracked section on the homepage, nothing elsewhere
export const activeTabFor = (routeName, active) => (isHomeRoute(routeName) ? active : '')
