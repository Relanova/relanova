import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { webcrypto } from 'node:crypto';
import ts from 'typescript';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emailDiagnostic } from '../../supabase/functions/_shared/email-diagnostics';
import { z } from 'zod';

const address = 'privacy-test@example.test';
const token = 'private-unsubscribe-token';
const privateError = { message: `${address} ${token}`, code: 'TEST' };
afterEach(() => vi.restoreAllMocks());

function handler(name: string, results: Array<unknown>, rpcError: unknown = null) {
  const source = readFileSync(`supabase/functions/${name}/index.ts`, 'utf8');
  const parsed = ts.createSourceFile('handler.ts', source, ts.ScriptTarget.Latest, true);
  const withoutImports = parsed.statements.filter(s => !ts.isImportDeclaration(s))
    .map(s => s.getText(parsed)).join('\n');
  const chain: Record<string, unknown> = {};
  for (const method of ['select', 'eq', 'is', 'update']) chain[method] = () => chain;
  chain.maybeSingle = async () => results.shift();
  chain.insert = async () => ({ error: null });
  chain.upsert = async () => results.shift() ?? { error: null };
  const rpc = vi.fn(async () => ({ error: rpcError }));
  let serve: ((req: Request) => Promise<Response>) | undefined;
  const context = {
    Deno: { env: { get: () => 'test-only' }, serve: (fn: typeof serve) => { serve = fn; } },
    createClient: () => ({ from: () => chain, rpc, auth: { getUser: async () => ({
      data: { user: { id: 'verified-user', email: address, email_confirmed_at: '2026-01-01' } }, error: null,
    }) } }),
    z,
    emailDiagnostic, Response, Request, URL, URLSearchParams, Uint8Array,
    crypto: webcrypto,
    React: { createElement: () => ({}) }, renderAsync: async () => 'rendered-email',
    TEMPLATES: { 'contact-confirmation': { component: () => null, subject: 'Contact' } },
    SignupEmail: () => null, InviteEmail: () => null, MagicLinkEmail: () => null,
    RecoveryEmail: () => null, EmailChangeEmail: () => null, ReauthenticationEmail: () => null,
    parseEmailWebhookPayload: () => null, WebhookError: class extends Error {},
    verifyWebhookRequest: async () => ({ payload: {
      version: '1', run_id: 'test-run', data: { action_type: 'signup', email: address, token },
    } }),
  };
  runInNewContext(ts.transpileModule(withoutImports, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText, context);
  if (!serve) throw new Error('Handler was not registered');
  return { serve, rpc };
}

describe('real email handler diagnostic paths', () => {
  const record = { token, email: address, used_at: null };
  const ok = (data: unknown = null) => ({ data, error: null });
  const fail = { data: null, error: privateError };
  const cases: Array<[string, string, unknown[], unknown, number]> = [
    ['suppression lookup failure', 'send-transactional-email', [fail], null, 500],
    ['suppressed recipient', 'send-transactional-email', [ok({ id: 'test' })], null, 200],
    ['token lookup failure', 'send-transactional-email', [ok(), fail], null, 500],
    ['token creation failure', 'send-transactional-email', [ok(), ok(), fail], null, 500],
    ['token reread failure', 'send-transactional-email', [ok(), ok(), ok(), fail], null, 500],
    ['used token', 'send-transactional-email', [ok(), ok({ ...record, used_at: 'used' })], null, 200],
    ['enqueue failure', 'send-transactional-email', [ok(), ok(record)], privateError, 500],
    ['successful enqueue', 'send-transactional-email', [ok(), ok(record)], null, 200],
    ['unsubscribe update failure', 'handle-email-unsubscribe', [ok(record), fail], null, 500],
    ['unsubscribe suppression failure', 'handle-email-unsubscribe', [ok(record), ok(record), fail], null, 500],
    ['successful unsubscribe', 'handle-email-unsubscribe', [ok(record), ok(record), ok()], null, 200],
    ['auth enqueue failure', 'auth-email-hook', [], privateError, 500],
    ['successful auth enqueue', 'auth-email-hook', [], null, 200],
  ];

  it.each(cases)('%s keeps private values out of diagnostics', async (_, name, results, rpcError, status) => {
    const spies = ['log', 'warn', 'error'].map(level => vi.spyOn(console, level as 'log')
      .mockImplementation(() => {}));
    const { serve } = handler(name, [...results], rpcError);
    const response = await serve(new Request('https://app.test/email', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-session' },
      body: JSON.stringify({ templateName: 'contact-confirmation', recipientEmail: address, token }),
    }));
    expect(response.status).toBe(status);
    const calls = spies.flatMap(spy => spy.mock.calls);
    expect(calls.length).toBeGreaterThan(0);
    expect(JSON.stringify(calls)).not.toContain(address);
    expect(JSON.stringify(calls)).not.toContain(token);
    expect(calls.every(args => args.length === 1)).toBe(true);
  });
  it('answers the same whether or not the recipient is suppressed', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const send = async (results: unknown[]) => {
      const { serve } = handler('send-transactional-email', results);
      const response = await serve(new Request('https://app.test/email', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer test-session' },
        body: JSON.stringify({ templateName: 'contact-confirmation' }),
      }));
      return { status: response.status, body: await response.text() };
    };
    const sent = await send([ok(), ok(record)]);
    expect(sent).toEqual({ status: 200, body: JSON.stringify({ success: true }) });
    expect(await send([ok({ id: 'test' })])).toEqual(sent);
    expect(await send([ok(), ok({ ...record, used_at: 'used' })])).toEqual(sent);
  });

  it('keeps data out of diagnostics in every email function and the contact form', () => {
    for (const name of ['process-email-queue', 'handle-email-suppression', 'preview-transactional-email',
      'send-transactional-email', 'auth-email-hook', 'handle-email-unsubscribe']) {
      expect(readFileSync(`supabase/functions/${name}/index.ts`, 'utf8')).not.toMatch(/console\./);
    }
    expect(readFileSync('src/pages/Contact.tsx', 'utf8')).not.toMatch(/console\.\w+\([^)]*,/);
  });
});