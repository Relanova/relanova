// Never pass request data, addresses, tokens or raw errors to diagnostics.
export function emailDiagnostic(level: 'log' | 'warn' | 'error', event: string): void {
  // Only static diagnostic labels are accepted, including at runtime.
  if (!/^[A-Za-z][A-Za-z -]{0,100}$/.test(event)) {
    console[level]('Email diagnostic event')
    return
  }
  console[level](event)
}