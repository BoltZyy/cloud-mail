// Pure guards for user administration (no imports, so they can be unit-tested in plain Node).
// The super admin is whichever account's email equals the Worker's `admin` var; that match alone grants every permission.
const norm = (v) => String(v ?? '').trim().toLowerCase();

const userGuardUtils = {
	// Why `actorId` must not ban `target` ({userId, email}): 'self' | 'admin' | null.
	// Banning yourself wipes every session at once and login then refuses you; banning the admin locks the whole site's root out.
	banBlockReason({ actorId, target, adminEmail }) {
		if (!target) return null;
		if (actorId !== undefined && actorId !== null && Number(actorId) === Number(target.userId)) return 'self';
		if (adminEmail && norm(target.email) === norm(adminEmail)) return 'admin';
		return null;
	},

	// The admin account is created by initAdmin() (needs the `password` secret), never by public sign-up:
	// otherwise whoever registers the admin email first becomes super admin.
	isReservedAdminEmail({ email, adminEmail }) {
		return !!adminEmail && norm(email) === norm(adminEmail);
	}
};

export default userGuardUtils;
