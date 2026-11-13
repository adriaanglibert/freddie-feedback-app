Projectsamenvatting: Feedback Generation Tool (feedback.arteveldehs.be)

# 1. Doel

Een interne webapplicatie voor Artevelde University of Applied Sciences die docenten helpt om verspreide, herhaalde feedback die ze al gaven op Canvas-opdrachten om te zetten in een duidelijke, gestructureerde PowerPoint voor in de klas. Docenten geven vaak gelijkaardige feedback over meerdere inzendingen heen; deze tool vat patronen samen, belicht sterke en zwakke voorbeelden, en genereert een presentatie-klare deck — wat voorbereidingstijd bespaart en feedback een zichtbaarder, gestructureerder onderdeel van het leerproces maakt.

**Eigenaar/bouwer:** solo project, één ontwikkelaar.

**Status:** planningsfase, nog geen goedkeuring. Doel is een kleine pilot met vrijwillige docenten vóór een bredere uitrol.

# 2. Gebruikersflow

1. Docent navigeert naar freddie.arteveldehs.be.
2. Meldt zich aan via **Canvas OAuth2** bij de Canvas-omgeving van Artevelde en geeft de app toestemming voor de benodigde API-toegang. De backend ontvangt de Canvas-identiteit en een persoonlijk API-token en maakt een eigen sessie aan.
3. Docent ziet de Canvas-cursussen waarvoor de backend een toegelaten docentenrol en de nodige rechten vaststelt (opgehaald via de Canvas API en tijdelijk gecachet) en selecteert er één.
4. Docent ziet de opdrachten (assignments) voor die cursus, selecteert er één, en klikt op **"Generate feedback and improvements."**
5. De backend haalt alle inzendingen (submissions) voor die opdracht in bulk op (algemene opmerkingen + rubric-niveau opmerkingen/scores), en haalt ook de cursusrooster (roster) op (gebruikt zowel voor de pseudonimiseringsmapping als om later echte namen terug te koppelen).
6. Feedback wordt gepseudonimiseerd (onder meer via roster-gebaseerde vervanging) vooraleer ze naar de agent wordt gestuurd.
7. De backend stuurt de gepseudonimiseerde feedback met de server-side API-key naar één specifieke Artelligence-agent, die het volgende teruggeeft:

- Veelvoorkomende thema's / terugkerende fouten
- Aandachtspunten voor studenten — gebaseerd op zowel rubric-criteria-patronen als andere terugkerende algemene opmerkingen, zowel positieve als negatieve feedback
- Voor elk thema, welke gepseudonimiseerde studenten "excellent" versus "needs work" presteren, op basis van rubric-criterium-scoredrempels (standaard een vast percentage, aanpasbaar per generatie), met een limiet op de lijstlengte zodat een thema waar bijna iedereen in uitblonk niet de hele klas oplijst

9. Docent bekijkt de samenvatting in een bewerkbare UI — kan tekst handmatig aanpassen, of de agent vragen om specifieke secties uit te breiden/te herstructureren. Ook bij vervolgverzoeken wordt tekst eerst gepseudonimiseerd.
10. Plaatshouders kunnen binnen de app worden teruggekoppeld naar echte studentennamen met de reeds opgehaalde roster; die mapping wordt niet naar de agent gestuurd.
11. Docent klikt op **"Generate PowerPoint"** — opgebouwd vanuit een vaste template (v1). De deck omvat **alle** geïdentificeerde thema's/patronen in één presentatie, logisch gestructureerd (bv. gegroepeerd per rubric-criterium, of gerangschikt van meest naar minst voorkomend), met per thema een slide die toont:

- Het thema/patroon
- Lijsten van sterke/zwakke voorbeeldstudenten (met limiet, drempel-gebaseerd)
- Een handmatige plaatshouder ("Insert example submission from \[Name\]") waar de docent een effectief fragment kan inplakken

12. Standaard is de geëxporteerde PowerPoint **gepseudonimiseerd** — echte namen worden getoond als "Student A/B/C" — aangezien deze slides mogelijk live in de klas getoond worden. Docent kan **"show real names"** aanzetten indien hij/zij specifiek namen zichtbaar wil maken (bv. voor privé voorbereiding). Pseudoniemen voorkomen niet noodzakelijk herkenning door klasgenoten.
13. PowerPoint wordt gedownload.
14. Gegenereerde samenvattingen en decks worden bewaard volgens een vastgelegd data retention policy, en kunnen op aanvraag verwijderd worden.

# 3. Tech Stack

| **Laag**          | **Keuze**                                                     | **Notities**                                                                                                          |
| ----------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Framework         | **Next.js** (full-stack, TypeScript)                          | Solo ontwikkelaar, één taal — frontend + API routes in dezelfde codebase                                              |
| Auth              | **Canvas OAuth2** + applicatiesessie                          | Canvas-identiteit en persoonlijk API-token; server-side controle van rol en rechten per cursus                        |
| Database          | **Postgres** (Azure Database for PostgreSQL) + **Prisma** ORM | Slaat course/assignment cache, generation history, gegenereerde decks op                                              |
| AI-agent          | **Artelligence** (nebulaONE), één specifieke agent            | Server-side API-key via API Access Project; toegang tot enkel die agent is een te bevestigen werkhypothese            |
| PPTX generatie    | **pptxgenjs**                                                 | Houdt alles in JS/TS; minder matuur dan Python's python-pptx, maar voldoende voor template-gebaseerde slide-generatie |
| Canvas integratie | **Canvas REST API**, OAuth2 (Developer Key van Canvas admin)  | Bulk submissions endpoint, niet per-student calls                                                                     |
| Canvas-cache      | **Postgres**, server-side                                     | Kortlevende cursus- en opdrachtlijsten per gebruiker; geen Redis nodig voor de pilot                                  |
| Hosting           | **Azure App Service** of **Azure Static Web Apps**            | Zelfde tenant als de rest — eenvoudiger gesprek met IT                                                                |
| Background jobs   | Initieel geen — synchrone request + loading state             | Later te herbekijken indien generatietijd een UX-probleem wordt                                                       |

# 4. Belangrijke Technische Details

## Authenticatie en toegangscontrole

Canvas OAuth2 gebruikt de Canvas-omgeving van Artevelde voor de login en de API-autorisatie. De backend koppelt de Canvas-gebruikersidentiteit aan een eigen sessie. Een aparte Entra-login is niet voorzien, tenzij IT die verplicht stelt. De Canvas `userinfo`-modus alleen volstaat niet: die geeft geen Canvas API-token.

De backend controleert server-side per cursus de toegelaten docentenrol en de nodige Canvas-permissies, inclusief eventuele sectiebeperkingen en aangepaste rollen. Gevoelige acties controleren opnieuw de actuele toegang. Een rol in één cursus geeft geen toegang tot alle cursussen.

Bewaar Canvas access- en refresh-tokens versleuteld op de server; gebruik minimale benodigde API-scopes, valideer OAuth `state` en vernieuw verlopen tokens. Er is geen gedeeld Canvas-adminaccount nodig.

## Bulk feedback retrieval

Gebruik GET /api/v1/courses/:course_id/students/submissions?student_ids\[\]=all&assignment_ids\[\]=X&include\[\]=submission_comments&include\[\]=rubric_assessment — gepagineerd via de Link header. Dit vermijdt één API call per student.

**Auth:** requests worden geauthenticeerd via [Canvas OAuth2](https://developerdocs.instructure.com/services/canvas/oauth2/file.oauth), met een per-teacher access token die beperkt is tot de eigen Canvas-permissies van die docent — geen gedeelde admin- of personal access token. Vereist een Developer Key uitgegeven door de Canvas admin (zie Sectie 8).

**Opmerking:** Canvas' CSV gradebook export bevat **geen** commentaartekst — enkel scores/ratings. Niet bruikbaar voor dit doel.

## Canvas API-caching en belasting

- Cache cursuslijsten en opdrachtlijsten server-side in Postgres, met als startwaarde respectievelijk 5 en 2 minuten TTL. Stem deze indicatieve waarden af op de pilot en de gewenste actualiteit.
- Scheid cache-items minimaal per Canvas-omgeving, gebruiker, endpoint en relevante queryparameters, waaronder cursus en paginering. Deel geen resultaten tussen docenten: hun cursus- en sectierechten kunnen verschillen.
- Controleer vóór gebruik van gecachete gegevens de actuele toegang voor de gevraagde cursus of actie; een cache-hit of eerder verkregen rol is geen bewijs van huidige autorisatie. Bij geweigerde of niet verifieerbare toegang: geen gecachete gevoelige gegevens tonen.
- Haal voor elke generatie de actuele submissions en roster op. Sla ruwe feedback en roosters niet persistent op als cache; hergebruik ze enkel binnen dezelfde generatie zolang nodig en verwijder ze daarna uit het tijdelijke geheugen. Herhaalde afzonderlijke generaties kunnen dus opnieuw Canvas-verzoeken vereisen.
- Toon wanneer een lijst voor het laatst is opgehaald en bied een vernieuwknop die de cache omzeilt. Beperk herhaald vernieuwen per gebruiker om pieken te vermijden.
- Bundel gelijktijdige identieke cache-misses per gebruiker en beperk het aantal gelijktijdige Canvas-verzoeken. Volg paginering en behandel throttling met begrensde retries en backoff volgens Canvas-responses; behandel een gewone toegangsweigering niet als een tijdelijke fout.
- Verwijder verlopen items en wis gebruikersspecifieke cache bij ontkoppeling of relevante rechtenwijzigingen. Log cache-hits, misses en throttling zonder tokens, feedback of studentgegevens. Bij meerdere app-instanties moeten gelijktijdigheidsbeperkingen en cacheverversing over instanties heen worden afgestemd.

## Pseudonimisering

1. Haal de cursusrooster op (GET /courses/:course_id/users?enrollment_type\[\]=student).
2. Bouw een naam/alias-lijst per student.
3. Vervang echte namen door consistente plaatshouders ("Student A," "Student B"...) vooraleer tekst naar de LLM gestuurd wordt.
4. Regex-sweep voor e-mailadressen, studentennummerpatronen, telefoonnummers.
5. De mapping blijft binnen de app en wordt alleen gebruikt om, waar nodig, na het antwoord echte namen te tonen.

Deze maatregelen garanderen geen volledige anonimisering: feedback kan via context, gemiste namen of andere gegevens nog personen identificeren. Verwerk ook handmatig gewijzigde tekst opnieuw vóór een vervolgverzoek aan de agent. Test de maatregelen en laat de DPO het resterende risico beoordelen.

## Selectie van beste/slechtste voorbeelden

- Gebruik **rubric-criterium-niveau scores**, niet het totaalcijfer, om het voorbeeld te matchen met het specifieke thema dat belicht wordt.
- Drempels: een vast percentage van de maximumscore is de eenvoudigste, verdedigbare methode (bv. ≥90% = excellent, ≤50% = very bad); aanpasbaar per generatie.
- Sluit unsubmitted en excused inzendingen uit.
- Limiteer lijstlengte per categorie (bv. max 5 namen + "+N more") zodat slides bruikbaar blijven.
- Behandel het geval van een lege groep (laat die helft van de slide gewoon weg in plaats van niets zinvols te tonen).

## PPTX-voorbeeldslides

Omdat inzendingen PDF's, Word-documenten, afbeeldingen, code of quizzes kunnen zijn, is er geen betrouwbare manier om submission-inhoud automatisch in te voegen. De tool genereert in plaats daarvan automatisch een **shortlist van relevante studentennamen per thema** en een plaatshouder; de docent plakt zelf het effectieve fragment in dat hij/zij wil tonen. Zo blijft er een mens betrokken bij wat er uiteindelijk aan een klas getoond wordt.

# 5. LLM / AI Platform

**Primaire optie: één specifieke agent in [Artelligence](https://artelligence.arteveldehogeschool.be/)**, het nebulaONE-platform van Artevelde. Artelligence vermeldt API Access Projects voor externe integraties: een API Access Profile bepaalt onder meer beschikbare modellen, token- en rate limits en gebruikersrechten.

De backend roept de agent aan met een API-key van een goedgekeurd project. De key blijft uitsluitend server-side, bij voorkeur in Azure Key Vault, en wordt niet naar de browser of Canvas verstuurd. De app controleert zelf de Canvas-identiteit, cursusrechten en eventuele aanvullende toegangsvoorwaarden vóór elk verzoek; de gedeelde API-key identificeert de app, niet de individuele docent. Houd auditinformatie bij zonder tokens, prompts of studentgegevens te loggen.

**Werkhypothese:** de API-key kan beperkt worden tot die ene agent. Dit moet nog worden bevestigd: de zichtbare beschrijving van API Access Projects bewijst op zichzelf geen agent-specifieke autorisatie. Bevestig ook het endpoint, de rechten van het toegangsprofiel en of toegang namens de app volstaat of persoonlijke Artelligence-autorisatie vereist is. Als agentbeperking of applicatietoegang niet ondersteund wordt, herbekijk de architectuur met IT vóór de pilot.

De effectieve hosting, modellen, datalocaties, logging, bewaartermijnen en contractuele afspraken van de Artevelde-installatie moeten met IT en de DPO worden bevestigd.

**Mogelijk alternatief:** Azure OpenAI Service rechtstreeks, ingezet in een geschikte EU-regio. Dit is geen automatische fallback: het gebruikt niet dezelfde Artelligence-agent en vereist een aparte beslissing over functionaliteit, toegang en privacygoedkeuring.

**Uitgesloten: in-browser/lokale AI** (WebLLM, Transformers.js) — hardware op docent-laptops is inconsistent, kleine lokale modellen presteren minder goed op multi-step summarization taken, en het vermindert de compliance-last niet aangezien pseudonimisering sowieso server-side gebeurt, ongeacht waar de inference plaatsvindt.

**Niet hetzelfde:** Microsoft 365 Copilot (zelfs met Enterprise Data Protection) is een apart product van Azure OpenAI/nebulaONE — EDP op Copilot dekt niet automatisch een custom-gebouwde API-integratie, al is het wel een goed signaal dat de instelling vertrouwd is met dit type Microsoft-gehoste AI.

# 6. Privacy & Compliance

- **GDPR is de voornaamste beperking**, niet de technologie — dit vereist DPO-betrokkenheid vóór/tijdens het bouwen, niet achteraf.
- Feedbacktekst wordt gepseudonimiseerd vóór elk verzoek aan de agent, ook bij uitbreiden of herstructureren. Pseudonimisering garandeert geen anonimisering; DPO-goedkeuring blijft nodig, ook binnen institutionele infrastructuur.
- Geef de voorkeur aan een LLM-optie die al gedekt is onder een bestaande Microsoft/institutionele DPA (nebulaONE of Azure OpenAI) boven het aan boord halen van een volledig nieuwe vendor.
- Decks worden **live in de klas** getoond; ook pseudoniemen kunnen herkenbaar zijn. Namen blijven standaard verborgen, met een expliciete opt-in toggle voor privévoorbereiding. Laat het tonen van individuele sterke of zwakke voorbeelden aan een klas beoordelen door de DPO en de docent.
- Data retention en deletion policy nodig voor opgeslagen samenvattingen/decks en kortlevende Canvas-cache; ook tijdelijke verwerking van roster en feedback valt onder de privacybeoordeling.
- Audit logging aanbevolen gezien de gevoeligheid van de data.

# 7. Kosten (ruwe schattingen)

| **Item**                         | **Schatting**                                                               |
| -------------------------------- | --------------------------------------------------------------------------- |
| LLM-gebruik                      | €20–50/maand bij gematigd pilotgebruik (centen per generatie)               |
| Hosting (App Service + Postgres) | €30–80/maand, waarschijnlijk deels gedekt door bestaande Azure-overeenkomst |
| Domein/SSL                       | Gratis — subdomein van bestaand institutioneel domein                       |
| Licenties                        | Geen — enkel pay-as-you-go infrastructuur                                   |

Voornaamste kost is ontwikkeltijd, niet infrastructuur.

# 8. Nodige Goedkeuringen / Afhankelijkheden

- **IT / Artelligence-beheerder:** goedgekeurd API Access Project en profiel voor de specifieke agent; bevestiging van agent-specifieke keyrechten, API-endpoint en toegangsbeleid; veilige opslag van secrets; provisioning van een kleine App Service + Postgres instance. Een Entra app registration is alleen nodig als IT of de gekozen integratie die vereist.
- **Canvas admin:** Developer Key voor OAuth2 API-toegang (doorgaans de traagste goedkeuring — vroeg aanvragen).
- **DPO/juridisch:** Goedkeuring voor gepseudonimiseerde feedback → agentverwerking; beoordeling van heridentificatierisico, datalocatie en logging; data retention policy en bevestiging van de toepasselijke overeenkomsten.

# 9. Actieplan

1. Pitch/informele goedkeuring van IT, DPO, en Canvas admin voor een kleine pilot.
2. Toegang aanvragen: Canvas Developer Key en Artelligence API Access Project voor de specifieke agent; verifieer de toegangsvoorwaarden en keyrechten.
3. Next.js app opzetten, Canvas OAuth2-login met applicatiesessie en Postgres + Prisma schema.
4. Canvas-integratie bouwen: course/assignment listing met cache, bulk submissions + roster fetch, throttling en begrensde gelijktijdigheid.
5. Canvas-rol- en permissiecontroles per cursus en bij gevoelige acties implementeren.
6. Pseudonimiseringslaag bouwen en testen, inclusief vervolgverzoeken.
7. Server-side agentintegratie bouwen met veilig beheerde API-key, theme extraction, example selection logic en threshold config.
8. Review/edit UI bouwen, inclusief optionele LLM expand/restructure pass.
9. PPTX generatie bouwen (pptxgenjs, vaste template, example placeholders, standaard gepseudonimiseerde export met een "show real names" toggle).
10. Pilot met 3–5 vrijwillige docenten; feedback verzamelen.
11. Pilotvereiste: sla gegenereerde samenvattingen en decks op volgens de door IT en de DPO goedgekeurde bewaartermijn, en implementeer en test verwijdering. De exacte bewaartermijn en verwijderingssemantiek moeten vóór verwerking van echte studentgegevens zijn vastgesteld.

v2 backlog: template picker in settings, audit logging.

# 10. Openstaande Vragen

- Kan de API-key daadwerkelijk beperkt worden tot één specifieke agent, en wat is het gedocumenteerde endpoint voor die agent?
- Volstaat toegang voor de applicatie, of moet elke docent individueel toegang hebben tot Artelligence? Wat regelen de gebruikersrechten in het API Access Profile precies?
- Welke modellen, datalocaties, logging, bewaartermijnen en kosten gelden voor de gekozen agent bij Artevelde?
- Wat is het bestaande beleid van Artevelde rond het tonen van individuele studentennamen in klasgericht materiaal?
- Is er een bestaande data retention policy die deze tool moet overnemen, of moet er één specifiek voor dit project gedefinieerd worden?
