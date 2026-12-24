// Pure helpers for the OAuth "bind an email" step (no imports, so they can be tested in plain Node).
// After an OAuth login that has no email yet, the server hands the browser a short-lived signed ticket.
// bindUser accepts only that ticket: a bare oauthUserId proves nothing, because it is a public number.
const oauthBindUtils = {
	TICKET_TYPE: 'oauth-bind',
	TICKET_TTL_SECONDS: 600,

	// platform stored on the oauth row -> key of its on/off switch in the settings
	SWITCH_KEYS: { linuxdo: 'linuxdoSwitch', github: 'githubSwitch', google: 'googleSwitch' },

	switchKeyOf(platform) {
		return Object.prototype.hasOwnProperty.call(this.SWITCH_KEYS, platform) ? this.SWITCH_KEYS[platform] : null;
	},

	ticketPayload(oauthId) {
		return { typ: this.TICKET_TYPE, oid: oauthId };
	},

	// oauth_id from a verified JWT payload, or null. Session tokens (they carry userId/gen) are never accepted.
	oauthIdFromPayload(payload) {
		if (!payload || payload.typ !== this.TICKET_TYPE) return null;
		if ('gen' in payload || 'userId' in payload) return null;
		return Number.isInteger(payload.oid) && payload.oid > 0 ? payload.oid : null;
	}
};

export default oauthBindUtils;
