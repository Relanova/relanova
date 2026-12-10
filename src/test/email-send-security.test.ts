import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { webcrypto } from 'node:crypto';
import ts from 'typescript';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

const submissionId = '4ec98262-af52-4c0d-83d2-dd10d9ed15b6';
const submission = {
  name: 'Testpersoon', email: 'visitor@example.test', phone: null, company: null,
  service: 'Strategiesessie', message: 'Dit is een geldig contactbericht voor de beveiligingstest van het formulier.',
};
const verifiedUser = { id: 'verified-user', email: 'verified@example.test', email_confirmed_at: '2026-01-01' };

const fresh = () => ({ ...submission, created_at: new Date().toISOString(), notified_at: null });

function setup(user: typeof verifiedUser | null = null, stored: unknown = fresh(), claimable = true) {
  const source = readFileSync('supabase/functions/send-transactional-email/index.ts', 'utf8');
  const parsed = ts.createSourceFile('handler.ts', source, ts.ScriptTarget.Latest, true);
  const body = parsed.statements.filter(s => !ts.isImportDeclaration(s)).map(s => s.getText(parsed)).join('\n');
  const ownerTemplate = readFileSync('supabase/functions/_shared/transactional-email-templates/contact-notification.tsx', 'utf8');
  const to = ownerTemplate.match(/to: '([^']+)'/)?.[1];
  const queries = vi.fn();
  const chain: Record<string, unknown> = {};
  let claiming = false;
  for (const method of ['select', 'eq', 'is']) chain[method] = () => chain;
  chain.update = () => { claiming = true; return chain; };
  let table = '';
  chain.maybeSingle = async () => ({ data: table === 'contact_submissions' ? (claiming ? (claimable ? { id: submissionId } : null) : stored)
    : table === 'email_unsubscribe_tokens' ? { token: 'test-token', used_at: null } : null, error: null });
  chain.insert = async () => ({ error: null });
  const rpc = vi.fn(async (_name: string, _args: { payload: { to: string; idempotency_key: string } }) => ({ error: null }));
  const renderedProps: unknown[] = [];
  const getUser = vi.fn(async () => ({ data: { user }, error: null }));
  let serve: ((req: Request) => Promise<Response>) | undefined;
  runInNewContext(ts.transpileModule(body, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText, {
    Deno: { env: { get: () => 'test-only' }, serve: (fn: typeof serve) => { serve = fn; } },
    createClient: () => ({ from: (name: string) => { table = name; queries(name); return chain; }, rpc, auth: { getUser } }),
    z, Response, Request, URL, Uint8Array, crypto: webcrypto, emailDiagnostic: () => {},
    React: { createElement: (_component: unknown, props: unknown) => { renderedProps.push(props); return {}; } },
    renderAsync: async () => 'rendered-email',
    TEMPLATES: {
      'contact-notification': { to, component: () => null, subject: 'Contact notification' },
      'contact-confirmation': { component: () => null, subject: 'Contact confirmation' },
    },
  });
  if (!serve) throw new Error('Handler was not registered');
  const handle = serve;
  return { rpc, queries, renderedProps, getUser,
    request: (payload: unknown, token?: string) => handle(new Request('https://app.test/email', {
      method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(payload),
    })),
  };
}

describe('contact email abuse prevention', () => {
  it('rejects an unsigned visitor confirmation before querying or sending', async () => {
    const h = setup();
    expect((await h.request({ templateName: 'contact-confirmation', recipientEmail: 'victim@example.test' })).status).toBe(401);
    expect(h.queries).not.toHaveBeenCalled();
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('rejects an anonymous project key as recipient verification', async () => {
    const h = setup();
    expect((await h.request({ templateName: 'contact-confirmation' }, 'anonymous-project-key')).status).toBe(401);
    expect(h.getUser).toHaveBeenCalledWith('anonymous-project-key');
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('rejects unconfirmed user addresses', async () => {
    const h = setup({ ...verifiedUser, email_confirmed_at: '' });
    expect((await h.request({ templateName: 'contact-confirmation' }, 'session')).status).toBe(403);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('sends confirmation only to the verified account, ignoring both recipient aliases', async () => {
    const h = setup(verifiedUser);
    const result = await h.request({ templateName: 'contact-confirmation',
      recipientEmail: 'victim@example.test', recipient_email: 'other-victim@example.test' }, 'session');
    expect(result.status).toBe(200);
    expect(h.rpc.mock.calls[0]?.[1]?.payload.to).toBe('verified@example.test');
  });
  it('never renders attacker-supplied confirmation text', async () => {
    const h = setup(verifiedUser);
    await h.request({ templateName: 'contact-confirmation', templateData: { name: 'malicious-name', message: 'malicious-message' } }, 'session');
    expect(h.renderedProps).toEqual([{}, {}]);
    expect(h.rpc).toHaveBeenCalledTimes(1);
  });
  it('sends a public notification exclusively to the existing fixed owner', async () => {
    const h = setup();
    expect((await h.request({ templateName: 'contact-notification', submissionId,
      recipientEmail: 'victim@example.test', templateData: { name: 'injected', message: 'injected' } })).status).toBe(200);
    expect(h.rpc.mock.calls[0]?.[1]?.payload.to).toBe('monia@relanova.be');
    expect(h.renderedProps).toEqual([submission, submission]);
    expect(h.rpc.mock.calls[0]?.[1]?.payload.idempotency_key).toBe(`contact-notify-${submissionId}`);
  });
  it('rejects notifications without a stored submission', async () => {
    const h = setup(null, null);
    expect((await h.request({ templateName: 'contact-notification', submissionId })).status).toBe(400);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('refuses to send the notification again for an enquiry that was already notified', async () => {
    const h = setup(null, { ...fresh(), notified_at: new Date().toISOString() });
    expect((await h.request({ templateName: 'contact-notification', submissionId })).status).toBe(400);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('refuses a notification when a concurrent request already claimed the enquiry', async () => {
    const h = setup(null, fresh(), false);
    expect((await h.request({ templateName: 'contact-notification', submissionId })).status).toBe(400);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('refuses a notification for an enquiry older than 15 minutes', async () => {
    const h = setup(null, { ...fresh(), created_at: new Date(Date.now() - 16 * 60 * 1000).toISOString() });
    expect((await h.request({ templateName: 'contact-notification', submissionId })).status).toBe(400);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('rejects a forged notification without a valid submission identifier', async () => {
    const h = setup();
    expect((await h.request({ templateName: 'contact-notification', templateData: submission })).status).toBe(400);
    expect(h.rpc).not.toHaveBeenCalled();
  });
  it('keeps the currently published form compatible while enforcing fixed recipient and stored content', async () => {
    const h = setup();
    expect((await h.request({ templateName: 'contact-notification', idempotencyKey: `contact-notify-${submissionId}`,
      recipientEmail: 'victim@example.test', templateData: { message: 'injected' } })).status).toBe(200);
    expect(h.rpc.mock.calls[0]?.[1]?.payload.to).toBe('monia@relanova.be');
    expect(h.renderedProps).toEqual([submission, submission]);
  });
});