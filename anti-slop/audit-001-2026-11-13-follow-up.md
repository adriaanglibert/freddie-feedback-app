# Follow-up copy-audit Freddie Feedback

Alle vier bevindingen uit `audit-001-2026-11-13.md` zijn verwerkt in `src/messages/nl.json`.

1. **[LOW] Starttekst concreter gemaakt.** De tekst legt nu uit dat Freddie bedoeld is om terugkerende feedback op Canvas-opdrachten te bundelen in een presentatie voor de klas. De demo-melding zegt dat dit nog niet werkt.
2. **[LOW] Demoroute verduidelijkt.** De cursus- en opdrachtpagina's spreken over voorbeeldcursussen en voorbeeldopdrachten die de docent kan bekijken, niet over een beschikbare feedbackwerkruimte.
3. **[LOW] Beoordelingstaal verwijderd.** De status beschrijft alleen het ophalen en samenvatten van feedback en het maken van een presentatie.
4. **[MEDIUM] Opslagmelding begrensd.** De tekst zegt nu expliciet dat in deze demo geen gegevens worden opgeslagen. Dit presenteert die status niet als een blijvende productbelofte.

Ook de lijst met beoogde functies op het inlogscherm is gelabeld als onderdeel van de uiteindelijke versie, zodat die niet als beschikbare demo-acties leest.

## Verificatie

- `get_errors` op `src/messages/nl.json`: geen fouten.
- `npm run lint`: geen fouten; één waarschuwing in `.agents/skills/shadcn-ui/examples/data-table.tsx` over `useReactTable`, buiten deze wijziging.
- Geen browser- of runtimecontrole uitgevoerd. Deze wijziging bevat alleen copy.
