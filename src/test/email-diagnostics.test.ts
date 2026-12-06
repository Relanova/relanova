import { afterEach, describe, expect, it, vi } from 'vitest';
import { emailDiagnostic } from '../../supabase/functions/_shared/email-diagnostics';

afterEach(() => vi.restoreAllMocks());

describe('email diagnostic privacy', () => {
  it('never logs recipient addresses or tokens passed as extra context', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    Reflect.apply(emailDiagnostic, null, ['error', 'Failed to enqueue email', {
      email: 'visitor@example.test', token: 'private-unsubscribe-token',
      error: { message: 'visitor@example.test private-unsubscribe-token' },
    }]);
    expect(log).toHaveBeenCalledExactlyOnceWith('Failed to enqueue email');
  });

  it('rejects an email address in the diagnostic label', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    emailDiagnostic('log', 'Recipient visitor@example.test');
    expect(log).toHaveBeenCalledExactlyOnceWith('Email diagnostic event');
  });
});