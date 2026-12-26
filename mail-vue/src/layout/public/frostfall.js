// The public layout marks <html> while it is mounted so the Frostfall tokens and the Element Plus bridge
// (layout/public/frostfall.css) also reach teleported UI. Pure, so it can be tested without a browser.
export const FROST_CLASS = 'pub-frost'

export function enableFrost(root) {
    root?.classList?.add(FROST_CLASS)
}

export function disableFrost(root) {
    root?.classList?.remove(FROST_CLASS)
}
