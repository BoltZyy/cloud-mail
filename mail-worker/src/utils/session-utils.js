// Pure helpers for the per-user session token list kept in KV (no imports, so they can be tested in plain Node).
const sessionUtils = {
	// The list without `token` (exact match), or null when there is nothing to remove, so the caller can skip the KV write.
	withoutToken(tokens, token) {
		if (!Array.isArray(tokens) || !token || !tokens.includes(token)) return null;
		return tokens.filter(item => item !== token);
	}
};

export default sessionUtils;
