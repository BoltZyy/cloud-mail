// Pure helpers for sessions (no imports, so they can be tested in plain Node).
const sessionUtils = {
	// LEGACY (KV list of session uuids): the list without `token` (exact match), or null when there is nothing to remove.
	withoutToken(tokens, token) {
		if (!Array.isArray(tokens) || !token || !tokens.includes(token)) return null;
		return tokens.filter(item => item !== token);
	},

	// SHA-256 (hex) of the session uuid. Only this hash is stored in D1, never the uuid itself.
	async hashToken(token) {
		const data = new TextEncoder().encode(String(token));
		const digest = await crypto.subtle.digest('SHA-256', data);
		return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
	},

	// A raw `u.*` row from the user table (plus the s_* session columns) -> the same object the ORM returns for
	// the user entity: snake_case columns become camelCase properties; session columns are not part of the user.
	userFromRow(row) {
		const user = {};
		for (const [key, value] of Object.entries(row)) {
			if (key.startsWith('s_') || key === 'session_epoch') continue;
			user[key.replace(/_([a-z])/g, (_, ch) => ch.toUpperCase())] = value;
		}
		return user;
	}
};

export default sessionUtils;
