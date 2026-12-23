// ===================================================================================================
// TEMPORARY — PBKDF2 CPU PROBE (Tahap B preparation). DELETE THIS FILE AFTER MEASURING.
// Remove: this file, its import line in hono/webs.js, and nothing else. It writes nothing to D1/KV.
// Super admin only (the account whose email equals the `admin` var). Computes one PBKDF2 hash through
// the same saltHashUtils.derivePbkdf2 used by the stored-password format, then returns.
// ===================================================================================================
import app from '../hono/hono';
import result from '../model/result';
import BizError from '../error/biz-error';
import saltHashUtils from '../utils/crypto-utils';
import userContext from '../security/user-context';
import userService from '../service/user-service';
import userGuardUtils from '../utils/user-guard-utils';

const MAX_ITER = 100000;

app.get('/zz-temp-pbkdf2-bench', async (c) => {

	const me = await userService.selectById(c, userContext.getUserId(c));

	if (!me || !userGuardUtils.isReservedAdminEmail({ email: me.email, adminEmail: c.env.admin })) {
		throw new BizError('Forbidden', 403);
	}

	const raw = c.req.query('iter');

	if (!/^[1-9]\d*$/.test(raw || '')) {
		throw new BizError('iter must be a positive integer', 400);
	}

	const iterations = Number(raw);

	if (iterations > MAX_ITER) {
		throw new BizError('iter above the 100000 cap', 400);
	}

	const start = Date.now();
	const hash = await saltHashUtils.derivePbkdf2('bench-password', 'bench-salt', iterations);
	const ms = Date.now() - start;

	// Workers freeze Date.now() during CPU-only code, so ms may read 0. The reliable signal is pass / fail
	// (a CPU-limit error) plus the wall time curl reports for the request.
	return c.json(result.ok({ iterations, derivedBytes: atob(hash).length, ms }));
});
