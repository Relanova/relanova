# Architecture rules

- Email handlers use the shared email diagnostic helper with static event labels only; addresses, unsubscribe tokens and raw error objects must never enter server diagnostics.