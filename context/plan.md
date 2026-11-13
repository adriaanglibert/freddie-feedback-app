## Plan: Freddie Feedback App-pilot

Een bouwplan voor een pilot met 3–5 docenten. De aangevraagde Canvas- en Artelligence-toegang loopt parallel; tot die beschikbaar is, gebruiken we uitsluitend synthetische testgegevens en mocks.

**1. Toegang en goedkeuring**

- Vraag bij de Canvas-beheerder de Developer Key, testomgeving, scopes en toegestane docentenrollen op.
- Bevestig met het Artelligence-team het endpoint, de API-key en of die toegang tot uitsluitend de gekozen agent kan afdwingen.
- Leg de datastromen, bewaartermijn, verwijdering, logging en klasslides voor aan IT en de DPO.
- Ontwikkeling met testgegevens kan parallel starten. **Echte studentgegevens en de pilot zijn geblokkeerd tot de goedkeuringen rond zijn.**

**2. Projectbasis**

- Zet Next.js, TypeScript, PostgreSQL en Prisma op in de bestaande werkruimte, zonder de briefing te overschrijven.
- Voorzie lokale configuratie zonder secrets, databasemigraties, tests en een basis-CI voor lint, tests en build.
- Maak afzonderlijke server-side adapters voor Canvas en Artelligence, elk met een mock voor lokale ontwikkeling.

**3. Canvas en beveiliging**

- Implementeer Canvas OAuth met een persoonlijke token per docent en een beveiligde applicatiesessie.
- Controleer bij gevoelige acties de actuele cursusrol en rechten, inclusief sectiebeperkingen. Test ook ingetrokken toegang en verlopen tokens.
- Haal opdrachten, rubrics, submissions en roster gepagineerd op. Test ontbrekende rubrics, scores, opmerkingen en verschillende soorten inzendingen.
- Cache cursuslijsten en opdrachten kort per docent. Beperk gelijktijdige verzoeken en voorzie retries bij throttling. Ruwe feedback en roosters blijven alleen tijdelijk in het geheugen.

**4. Analyse en agent**

- Pseudonimiseer feedback vóór elk agentverzoek, ook na handmatige bewerkingen. Test naamvarianten en andere herkenbare gegevens.
- Definieer een gestructureerd antwoordformaat voor thema’s en rubriccriteria. Bereken scorepercentages, drempels en voorbeeldlijsten lokaal op basis van Canvas-data.
- Koppel de adapter pas aan de echte agent zodra het API-contract en de rechten bevestigd zijn. Behandel ongeldige antwoorden, grote hoeveelheden feedback en time-outs.

**5. Review, presentatie en bewaring**

- Bouw de docentflow voor cursus- en opdrachtselectie, drempelinstellingen en het bewerken van de samenvatting.
- Genereer één PowerPoint met alle thema’s, begrensde voorbeeldlijsten en handmatige placeholders. Gebruik standaard pseudoniemen; toets de optie voor echte namen aan het instellingsbeleid.
- Bewaar gegenereerde samenvattingen en decks in de pilot, met toegangscontrole, verwijdering en automatische opruiming volgens de door IT en de DPO goedgekeurde bewaartermijn. Stel bewaartermijn en verwijderingssemantiek vast voordat echte studentgegevens worden verwerkt. Test ook wat gebeurt wanneer een docent later cursusrechten verliest.

**6. Validatie en pilot**

- Test OAuth, autorisatie, cache-isolatie, pseudonimisering, rubricdrempels, agentantwoorden en verwijdering automatisch.
- Doorloop de volledige flow met synthetische data en controleer de PowerPoint op volledigheid en naamlekken.
- Test daarna de echte integraties met goedgekeurde testdata. Meet doorlooptijd en Canvas-verzoeken voor representatieve opdrachten.
- Richt hosting, secrets, monitoring en herstel in met IT. Start de pilot na een expliciete privacy- en security-go/no-go.

**Scope**

Een zelfstandige app met Canvas-login en één Artelligence-agent. Een LTI-knop in Canvas, extra presentatietemplates en een automatische Azure OpenAI-fallback vallen buiten de pilot.

Het volledige plan staat voorlopig in het plangeheugen. In deze planmodus kan ik nog geen apart werkruimtebestand aanmaken; de beoogde locatie is `context/implementatieplan.md`. Na goedkeuring kan het plan daar via de uitvoeringsstap worden vastgelegd.
