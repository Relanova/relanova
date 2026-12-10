# Selected security fixes

## Homepage en contactformulier
- [x] Verwijder uitsluitend de subtitel bij de homepage-aanbevelingen en vervang de dienstkeuzes; gecontroleerd op desktop en mobiel.

## Resultaten
- [x] Verplaats bestaande cijfers onder de titel, verwijder de zichtbare subtitel en herorden de eerste zes aanbevelingen zonder citaten of stijl te wijzigen; gecontroleerd op desktop en mobiel.

- [x] Remove personal addresses and secret tokens from the three selected email handlers; 15 tests passed and handlers deployed.
- [x] Twee kritieke meldingen over e-mailmisbruik verholpen en gemarkeerd; 24 tests geslaagd, live misbruikpogingen geweigerd en testmelding verstuurd; openbare formulier behouden.
- [x] MCP server removed entirely on the owner's request (not needed for the public website).
- [x] Remaining email functions and the contact form log static labels only; send function no longer reveals suppression status.