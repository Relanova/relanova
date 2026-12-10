import { Link } from "react-router-dom";
import LegalPage, { LegalSection } from "@/components/LegalPage";

const Terms = () => (
  <LegalPage
    title="Gebruiksvoorwaarden"
    updated="Laatst bijgewerkt: 10 december 2026"
    seoTitle="Relanova | Gebruiksvoorwaarden, strategisch advies en partnerships"
    seoDescription="De gebruiksvoorwaarden van www.relanova.be, beheerd door MBT Consult CommV: informatie op de website, intellectuele eigendom, aansprakelijkheid en toepasselijk recht."
    path="/terms"
  >
    <LegalSection title="1. Over deze website">
      <p>
        De website www.relanova.be wordt beheerd door MBT Consult CommV, handelend onder de naam Relanova, Vijvedreef 67, 8710 Sint-Baafs-Vijve, België, ondernemingsnummer BE 1004.202.297,{" "}
        <a href="mailto:monia@relanova.be">monia@relanova.be</a>.
      </p>
      <p>Door deze website te gebruiken, ga je akkoord met deze gebruiksvoorwaarden.</p>
    </LegalSection>

    <LegalSection title="2. Informatie op de website">
      <p>
        De informatie op deze website is algemeen en bedoeld ter kennismaking. Ze vormt geen persoonlijk advies. We doen ons best om de inhoud correct en actueel te houden, maar kunnen niet garanderen dat alle informatie op elk moment volledig en foutloos is.
      </p>
    </LegalSection>

    <LegalSection title="3. Diensten en samenwerking">
      <p>
        De diensten op deze website worden beschreven ter informatie. Elke samenwerking wordt vastgelegd in een afzonderlijke offerte of overeenkomst. De voorwaarden in die offerte of overeenkomst hebben voorrang op deze gebruiksvoorwaarden.
      </p>
    </LegalSection>

    <LegalSection title="4. Intellectuele eigendom">
      <p>
        Alle teksten, de BRIDGE-methode, het logo, de huisstijl en andere inhoud van deze website zijn eigendom van MBT Consult CommV of worden gebruikt met toestemming. Je mag deze inhoud niet kopiëren, verspreiden of commercieel gebruiken zonder voorafgaande schriftelijke toestemming.
      </p>
    </LegalSection>

    <LegalSection title="5. Aanbevelingen">
      <p>
        De aanbevelingen op deze website zijn publieke aanbevelingen afkomstig van LinkedIn. Ze geven de persoonlijke mening van de auteurs weer.
      </p>
    </LegalSection>

    <LegalSection title="6. Links naar andere websites">
      <p>
        Deze website kan links bevatten naar websites van derden. We zijn niet verantwoordelijk voor de inhoud of het privacybeleid van die websites.
      </p>
    </LegalSection>

    <LegalSection title="7. Aansprakelijkheid">
      <p>
        MBT Consult CommV is niet aansprakelijk voor schade die voortvloeit uit het gebruik van deze website of uit het tijdelijk niet beschikbaar zijn ervan, behalve bij opzet of grove fout.
      </p>
    </LegalSection>

    <LegalSection title="8. Privacy">
      <p>
        Hoe we met je persoonsgegevens omgaan, lees je in ons <Link to="/privacy">privacybeleid</Link>.
      </p>
    </LegalSection>

    <LegalSection title="9. Toepasselijk recht">
      <p>
        Op deze gebruiksvoorwaarden is het Belgisch recht van toepassing. Bij geschillen zijn de rechtbanken van het gerechtelijk arrondissement West-Vlaanderen bevoegd.
      </p>
    </LegalSection>

    <LegalSection title="10. Contact">
      <p>
        Vragen over deze voorwaarden? Mail naar <a href="mailto:monia@relanova.be">monia@relanova.be</a>.
      </p>
    </LegalSection>
  </LegalPage>
);

export default Terms;
