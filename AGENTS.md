# Architecture rules

- Email handlers use the shared email diagnostic helper with static event labels only; addresses, unsubscribe tokens and raw error objects must never enter server diagnostics.
- Public contact notifications derive content from a stored submission and use a fixed owner recipient; visitor confirmations require a verified user and fixed copy, preventing third-party email abuse.