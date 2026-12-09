# Selected security fixes

## Homepage en contactformulier
- [x] Verwijder uitsluitend de subtitel bij de homepage-aanbevelingen en vervang de dienstkeuzes; gecontroleerd op desktop en mobiel.

## Resultaten
- [x] Verplaats bestaande cijfers onder de titel, verwijder de zichtbare subtitel en herorden de eerste zes aanbevelingen zonder citaten of stijl te wijzigen; gecontroleerd op desktop en mobiel.

- [x] Remove personal addresses and secret tokens from the three selected email handlers; 15 tests passed and handlers deployed.
- [ ] Restrict arbitrary transactional email sending - awaiting approval for changes to contact confirmation behavior.
- [ ] Protect the MCP server with OAuth - awaiting approval to require sign-in for existing external clients.