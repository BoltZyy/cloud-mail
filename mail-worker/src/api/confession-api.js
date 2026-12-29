import app from '../hono/hono';
import result from '../model/result';
import confessionService from '../service/confession-service';

// Public (exact paths, listed in security.js publicExact): anonymous read, Turnstile-protected writes.
app.get('/confession/list', async (c) => c.json(result.ok(await confessionService.list(c, c.req.query()))));

app.post('/confession/add', async (c) => {
	await confessionService.add(c, await c.req.json());
	return c.json(result.ok());
});

app.post('/confession/report', async (c) => {
	await confessionService.report(c, await c.req.json());
	return c.json(result.ok());
});

// Moderation: requirePerms + premKey 'confession:moderate' in security.js.
app.get('/confession/admin/list', async (c) => c.json(result.ok(await confessionService.adminList(c))));

app.post('/confession/admin/hide', async (c) => {
	await confessionService.setStatus(c, await c.req.json(), 'hidden');
	return c.json(result.ok());
});

app.post('/confession/admin/restore', async (c) => {
	await confessionService.setStatus(c, await c.req.json(), 'visible');
	return c.json(result.ok());
});

app.post('/confession/admin/delete', async (c) => {
	await confessionService.remove(c, await c.req.json());
	return c.json(result.ok());
});
