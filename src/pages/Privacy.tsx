import LegalPage, { LegalSection } from "@/components/LegalPage";

const Privacy = () => (
  <LegalPage
    title="Privacybeleid"
    updated="Laatst bijgewerkt: 10 december 2026"
    seoTitle="Relanova | Privacybeleid, strategisch advies en partnerships"
    seoDescription="Lees hoe Relanova (MBT Consult CommV) omgaat met je persoonsgegevens: welke gegevens we verzamelen, waarom, hoe lang en welke rechten je hebt."
    path="/privacy"
  >
    <LegalSection title="1. Wie is verantwoordelijk voor je gegevens?">
      <p>
        Deze website wordt beheerd door MBT Consult CommV, handelend onder de naam Relanova.
        <br />
        Adres: Vijvedreef 67, 8710 Sint-Baafs-Vijve, België
        <br />
        Ondernemingsnummer: BE 1004.202.297
        <br />
        E-mail: <a href="mailto:monia@relanova.be">monia@relanova.be</a>
        <br />
        Telefoon: <a href="tel:+32488285886">+32 488 285 886</a>
      </p>
      <p>
        MBT Consult CommV is de verwerkingsverantwoordelijke voor de persoonsgegevens die via deze website worden verzameld.
      </p>
    </LegalSection>

    <LegalSection title="2. Welke gegevens verzamelen we?">
      <p>
        Wanneer je het contactformulier invult: je naam, e-mailadres, telefoonnummer (optioneel), bedrijfsnaam (optioneel), de dienst waarin je interesse hebt en je bericht.
      </p>
      <p>Wanneer je ons contacteert via e-mail, telefoon of WhatsApp: de gegevens die je zelf meedeelt.</p>
      <p>
        Wanneer je klant wordt: de gegevens die nodig zijn om de opdracht uit te voeren en te factureren, zoals contactgegevens, bedrijfsgegevens en btw-nummer.
      </p>
    </LegalSection>

    <LegalSection title="3. Waarom gebruiken we je gegevens en op welke grond?">
      <ul>
        <li>
          Om je vraag te beantwoorden en een kennismaking of strategiesessie in te plannen. Grondslag: je toestemming en het nemen van stappen op jouw verzoek voor het sluiten van een overeenkomst.
        </li>
        <li>Om een opdracht uit te voeren. Grondslag: de uitvoering van de overeenkomst.</li>
        <li>
          Om te voldoen aan wettelijke verplichtingen, zoals boekhouding en facturatie. Grondslag: wettelijke verplichting.
        </li>
      </ul>
      <p>
        We gebruiken je gegevens niet voor nieuwsbrieven of marketing zonder je uitdrukkelijke toestemming. We verkopen je gegevens nooit aan derden.
      </p>
    </LegalSection>

    <LegalSection title="4. Hoe lang bewaren we je gegevens?">
      <ul>
        <li>Contactaanvragen die niet tot een samenwerking leiden: maximaal 2 jaar na het laatste contact.</li>
        <li>
          Klantgegevens: zolang de samenwerking loopt, en daarna zolang de wettelijke bewaartermijn voor boekhoudkundige documenten dat vereist.
        </li>
      </ul>
    </LegalSection>

    <LegalSection title="5. Met wie delen we je gegevens?">
      <p>
        Alleen met partijen die nodig zijn om deze website en onze diensten te laten werken, zoals de hostingprovider van de website, de e-maildienst en onze boekhouder. Met deze partijen worden de nodige afspraken gemaakt om je gegevens te beschermen. Als gegevens buiten de Europese Economische Ruimte worden verwerkt, gebeurt dat alleen met passende waarborgen, zoals de standaardcontractbepalingen van de Europese Commissie.
      </p>
    </LegalSection>

    <LegalSection title="6. Cookies">
      <p>
        Deze website gebruikt alleen cookies die strikt noodzakelijk zijn voor de werking van de site. Als we in de toekomst analytische of marketingcookies gebruiken, vragen we eerst je toestemming.
      </p>
    </LegalSection>

    <LegalSection title="7. Jouw rechten">
      <p>Je hebt het recht om:</p>
      <ul>
        <li>je gegevens in te kijken;</li>
        <li>onjuiste gegevens te laten verbeteren;</li>
        <li>je gegevens te laten verwijderen;</li>
        <li>de verwerking te laten beperken;</li>
        <li>bezwaar te maken tegen de verwerking;</li>
        <li>je gegevens over te dragen;</li>
        <li>je toestemming op elk moment in te trekken.</li>
      </ul>
      <p>
        Stuur hiervoor een e-mail naar <a href="mailto:monia@relanova.be">monia@relanova.be</a>. We antwoorden binnen één maand.
      </p>
    </LegalSection>

    <LegalSection title="8. Klacht indienen">
      <p>
        Ben je niet tevreden over hoe we met je gegevens omgaan? Laat het ons eerst weten. Je kunt ook een klacht indienen bij de Gegevensbeschermingsautoriteit, Drukpersstraat 35, 1000 Brussel,{" "}
        <a href="mailto:contact@apd-gba.be">contact@apd-gba.be</a>,{" "}
        <a href="https://www.gegevensbeschermingsautoriteit.be" target="_blank" rel="noopener noreferrer">
          www.gegevensbeschermingsautoriteit.be
        </a>
        .
      </p>
    </LegalSection>

    <LegalSection title="9. Wijzigingen">
      <p>
        We kunnen dit privacybeleid aanpassen. De datum bovenaan toont wanneer het voor het laatst werd bijgewerkt.
      </p>
    </LegalSection>
  </LegalPage>
);

export default Privacy;
