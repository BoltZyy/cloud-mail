const encoder = new TextEncoder();

// Stored password formats (stage 6-pw, Tahap A):
//   legacy: <base64 sha256(salt + password)>                 (no '$')
//   new:    pbkdf2-sha256$<iterations>$<base64 hash>          (salt is still the user.salt column)
// Tahap A only READS the new format. Writes stay legacy until Tahap B switches hashPassword over.
const saltHashUtils = {

	PBKDF2_PREFIX: 'pbkdf2-sha256$',
	PBKDF2_MAX_ITERATIONS: 100000,
	PBKDF2_KEY_BYTES: 32,

	generateSalt(length = 16) {
		const array = new Uint8Array(length);
		crypto.getRandomValues(array);
		return btoa(String.fromCharCode(...array));
	},


	async hashPassword(password) {
		const salt = this.generateSalt();
		const hash = await this.genHashPassword(password, salt);
		return { salt, hash };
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

	genRandomPwd(length = 8) {
		const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
		let result = '';
		for (let i = 0; i < length; i++) {
			result += chars.charAt(Math.floor(Math.random() * chars.length));
		}
		return result;
	}
};

export default saltHashUtils;
