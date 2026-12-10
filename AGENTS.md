# Architecture rules

- Email handlers use the shared email diagnostic helper with static event labels only; addresses, unsubscribe tokens and raw error objects must never enter server diagnostics.
- Public contact notifications derive content from a stored submission and use a fixed owner recipient; visitor confirmations require a verified user and fixed copy, preventing third-party email abuse.
- The email send endpoint returns the same success body whether or not the recipient is suppressed; suppression status is never exposed to callers.
- The app exposes no MCP server or other agent endpoint; the owner had it removed as unneeded for the public site.
- A contact enquiry triggers its owner notification once: the send endpoint claims the stored submission atomically and only shortly after submission; replayed submission IDs send nothing.
- `has_role` only answers for the calling user (`_user_id = auth.uid()`); never use it to look up another account's role.
