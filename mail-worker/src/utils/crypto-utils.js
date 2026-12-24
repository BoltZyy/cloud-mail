const encoder = new TextEncoder();

// Stored password formats:
//   legacy: <base64 sha256(salt + password)>                 (no '$'; read-only since Tahap B)
//   new:    pbkdf2-sha256$<iterations>$<base64 hash>          (salt is still the user.salt column)
// Tahap B: every new hash is written in the new format, and a legacy hash is upgraded on a successful login.
const saltHashUtils = {

	PBKDF2_PREFIX: 'pbkdf2-sha256$',
	PBKDF2_MAX_ITERATIONS: 100000,
	// Written for every new hash. Keep <= PBKDF2_MAX_ITERATIONS. Lower it later if the CPU budget needs it:
	// the iteration count is stored in each hash, so old hashes keep verifying.
	PBKDF2_WRITE_ITERATIONS: 100000,
	PBKDF2_KEY_BYTES: 32,

	generateSalt(length = 16) {
		const array = new Uint8Array(length);
		crypto.getRandomValues(array);
		return btoa(String.fromCharCode(...array));
	},

	async hashPassword(password) {
		const salt = this.generateSalt();
		const hash = await this.derivePbkdf2(password, salt, this.PBKDF2_WRITE_ITERATIONS);
		return { salt, hash: `${this.PBKDF2_PREFIX}${this.PBKDF2_WRITE_ITERATIONS}$${hash}` };
	},

	async genHashPassword(password, salt) {
		const data = encoder.encode(salt + password);
		const hashBuffer = await crypto.subtle.digest('SHA-256', data);
		const hashArray = Array.from(new Uint8Array(hashBuffer));
		return btoa(String.fromCharCode(...hashArray));
	},

	async derivePbkdf2(password, salt, iterations) {
		const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
		const bits = await crypto.subtle.deriveBits(
			{ name: 'PBKDF2', salt: encoder.encode(salt), iterations, hash: 'SHA-256' },
			key,
			this.PBKDF2_KEY_BYTES * 8
		);
		return btoa(String.fromCharCode(...new Uint8Array(bits)));
	},

	// Compares every character (no early exit at the first difference). Pure JS, so it runs the same everywhere.
	safeEqual(a, b) {
		if (typeof a !== 'string' || typeof b !== 'string') return false;
		let diff = a.length ^ b.length;
		const n = Math.max(a.length, b.length);
		for (let i = 0; i < n; i++) {
			diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
		}
		return diff === 0;
	},

	isLegacyHash(stored) {
		return typeof stored === 'string' && stored !== '' && !stored.startsWith(this.PBKDF2_PREFIX);
	},

	async verifyPassword(inputPassword, salt, storedHash) {
		if (typeof storedHash !== 'string' || !storedHash) return false;

		if (storedHash.startsWith(this.PBKDF2_PREFIX)) {
			const rest = storedHash.slice(this.PBKDF2_PREFIX.length);
			const sep = rest.indexOf('$');
			if (sep < 1) return false;
			const iterText = rest.slice(0, sep);
			const expected = rest.slice(sep + 1);
			if (!/^[1-9]\d*$/.test(iterText) || !expected) return false;
			const iterations = Number(iterText);
			if (iterations > this.PBKDF2_MAX_ITERATIONS) return false;
			const hash = await this.derivePbkdf2(inputPassword, salt, iterations);
			return this.safeEqual(hash, expected);
		}

		const hash = await this.genHashPassword(inputPassword, salt);
		return this.safeEqual(hash, storedHash);
	},

	// Called after a successful login. Replaces a legacy hash with a new one, but only if the row still holds
	// the exact hash that was verified (compare-and-set). Never throws: a failed upgrade must not fail the login.
	async upgradeLegacyPassword(c, userRow, password) {
		try {
			if (!this.isLegacyHash(userRow.password)) return false;
			const { salt, hash } = await this.hashPassword(password);
			const res = await c.env.db
				.prepare(`UPDATE user SET password = ?, salt = ? WHERE user_id = ? AND password = ?`)
				.bind(hash, salt, userRow.userId, userRow.password)
				.run();
			return !!res?.meta?.changes;
		} catch (e) {
			return false;
		}
	},

	// Uses crypto.getRandomValues, and redraws any byte at or above 248 (the largest multiple of 62 below 256),
	// so every character is equally likely. Synchronous, as its callers expect.
	genRandomPwd(length = 8) {
		const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
		const limit = 256 - (256 % chars.length);
		let result = '';
		while (result.length < length) {
			const buf = new Uint8Array(length * 2);
			crypto.getRandomValues(buf);
			for (const b of buf) {
				if (b < limit && result.length < length) {
					result += chars[b % chars.length];
				}
			}
		}
		return result;
	}
};

export default saltHashUtils;
