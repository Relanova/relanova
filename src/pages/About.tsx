import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Link2, Compass, ShieldCheck, Zap, Heart } from "lucide-react";
import heroPortrait from "@/assets/hero-portrait.jpg";
import signatuur from "@/assets/monia-signatuur.png.asset.json";
import { HeroCTABlock } from "@/components/HeroSection";

const values = [
  { icon: Link2, title: "Verbindend", desc: "Ik breng de juiste mensen bij elkaar." },
  { icon: Compass, title: "Strategisch", desc: "Ik zorg voor een heldere koers en scherpe keuzes." },
  { icon: ShieldCheck, title: "Betrouwbaar", desc: "Afspraken zijn afspraken, altijd." },
  { icon: Zap, title: "Daadkrachtig", desc: "Van plan naar actie, zonder omwegen." },
  { icon: Heart, title: "Mensgericht", desc: "Achter elke samenwerking staat een mens." },
];

const bridgeLayers = [
  { letter: "B", title: "Business Focus", detail: "We bepalen samen waar je naartoe wil." },
  { letter: "R", title: "Relevantie & Realiteit", detail: "We kijken eerlijk naar je markt en je positie vandaag." },
  { letter: "I", title: "Identiteit & Inzicht", detail: "We maken scherp wie je bent en waar je voor staat." },
  { letter: "D", title: "Design & Richting", detail: "We kiezen de prioriteiten die er echt toe doen." },
  { letter: "G", title: "Groei & Partnerships", detail: "We bouwen samenwerkingen die je verder brengen." },
  { letter: "E", title: "Expansie & Evaluatie", detail: "We voeren uit, meten en sturen bij." },
];

const kortOverMij = [
  "20+ jaar professionele ervaring in strategie, marketing en partnerships",
  "Werkte voor Nationale Loterij, BASE, Telenet, Nestlé, Vandemoortele e.a.",
  "Met Relanova o.a. Orange, Unilin, Herta, BNXT League",
  "Van strategie en positionering tot sponsoring, activatie en events",
  "Board member van de Belgian Sponsorship Association",
];


const About = () => {
  return (
    <Layout>
      <SEO
        title="Relanova | Over Monia Ben Tahar, strategisch advies en partnerships"
        description="Maak kennis met Monia Ben Tahar, oprichter van Relanova. Strategie, mensen en relaties samenbrengen zodat er groei ontstaat."
        path="/about"
      />
      {/* Hero */}
      <section className="pt-[90px] pb-[60px] bg-muted/30">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_420px] gap-10 md:gap-[70px] items-center">
            <div className="max-w-[520px]">
              <p className="text-xs uppercase tracking-widest text-secondary font-semibold font-sans mb-3">
                Strategic Advisor &amp; Growth Connector
              </p>
              <h1 className="font-serif font-bold text-foreground text-4xl sm:text-5xl lg:text-[56px] leading-[1.05] mb-4">
                Monia Ben Tahar
              </h1>
              <p className="text-lg text-muted-foreground font-sans mb-6">
                Strategie. Relaties. Resultaat.
              </p>
              <Link to="/contact">
                <Button variant="navy" size="lg" className="gap-2">
                  Boek een strategiesessie <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="flex justify-center md:justify-start md:-mt-6 lg:-mt-7">
              <img
                src={heroPortrait}
                alt="Monia Ben Tahar, Strategic Advisor & Growth Connector"
                className="rounded-2xl shadow-lg w-full max-w-[420px] object-cover aspect-[3/4]"
                loading="eager"
                width={768}
                height={960}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Verhaal */}
      <section className="section-padding bg-background">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10 lg:gap-[60px] items-start">
            <div className="max-w-[680px] space-y-5">
              <p className="text-muted-foreground leading-relaxed font-sans text-base md:text-[17px]">
                Ik ben Monia. Met 20+ jaar professionele ervaring help ik bedrijven groeien met strategie, de juiste
                mensen en sterke partnerships. Ik werkte voor merken als de Nationale Loterij, BASE,
                Telenet, Nestlé, Vandemoortele e.a., van strategie en positionering tot sponsoring,
                activatie en events. Met Relanova help ik vandaag onder meer bedrijven zoals Orange,
                Unilin, Herta en de BNXT League verder.
              </p>
              <p className="text-muted-foreground leading-relaxed font-sans text-base md:text-[17px]">
                In al die jaren heb ik één ding geleerd. Een goede strategie is maar het begin. Het
                verschil maak je door de juiste mensen samen te brengen en ervoor te zorgen dat plannen
                ook echt gebeuren. Ik verbind, ik open deuren en ik blijf tot het resultaat er staat.
                Niet vanop de zijlijn maar mee aan tafel.
              </p>
              <p className="text-muted-foreground leading-relaxed font-sans text-base md:text-[17px]">
                Ik beweeg al jaren in de wereld van sport, sponsoring en business. Niet alleen als
                partner maar ook aan de bestuurstafel: ik was bestuurslid bij Filou BC Oostende,
                richtte de Business Ladies van SV Zulte-Waregem op en zetel in het provinciaal bestuur
                van Cycling Vlaanderen. Die plekken leerden me hoe beslissingen vallen en hoe je
                mensen en organisaties samenbrengt die elkaar nodig hebben.
              </p>
            </div>
            <aside
              className="bg-card border border-border rounded-xl p-6 lg:sticky lg:top-28"
              aria-label="Kort over mij"
            >
              <h2 className="font-serif font-bold text-foreground text-lg mb-4">Kort over mij</h2>
              <ul className="space-y-3">
                {kortOverMij.map((item, i) => (
                  <li
                    key={i}
                    className="flex gap-2.5 text-sm text-muted-foreground font-sans leading-relaxed"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0 mt-[7px]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* Waar Relanova voor staat */}
      <section className="pb-16 bg-background">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-[680px] border-l-2 border-secondary/30 pl-6">
            <h2 className="font-serif font-bold text-foreground text-xl md:text-2xl mb-3">
              Waar Relanova voor staat
            </h2>
            <p className="text-muted-foreground leading-relaxed font-sans text-base md:text-[17px]">
              De naam zegt het al: <span className="italic text-secondary">Rela</span> staat voor
              relaties, <span className="italic text-secondary">nova</span> voor nieuw. Relanova staat
              voor een vernieuwde manier van denken waarin echte waarde ontstaat door relaties,
              verbinding en vertrouwen.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section-padding bg-background">
        <div className="container mx-auto max-w-4xl">
          <div className="grid md:grid-cols-2 gap-10">
            <div className="bg-card rounded-xl p-8 border border-border">
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Missie</h2>
              <p className="text-muted-foreground leading-relaxed font-sans">
                Strategie, mensen en relaties samenbrengen zodat er groei ontstaat. Ik geef organisaties
                helderheid, richting en daadkracht - zodat plannen niet in documenten blijven hangen,
                maar zichtbaar worden in de markt.
              </p>
            </div>
            <div className="bg-card rounded-xl p-8 border border-border">
              <h2 className="text-2xl font-serif font-bold text-foreground mb-4">Visie</h2>
              <p className="text-muted-foreground leading-relaxed font-sans">
                Groei ontstaat tussen mensen. Bedrijven die weten wie ze zijn, relevant blijven en
                samenwerken met de juiste partners geraken verder dan bedrijven die het alleen proberen.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-sm font-semibold text-secondary uppercase tracking-widest font-sans">Kernwaarden</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-3">
              Waar ik voor sta
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5 max-w-5xl mx-auto">
            {values.map((v, i) => (
              <div key={i} className="bg-card rounded-xl p-5 border border-border text-center">
                <div className="w-11 h-11 rounded-xl bg-secondary/10 flex items-center justify-center mx-auto mb-3">
                  <v.icon className="w-5 h-5 text-secondary" />
                </div>
                <h3 className="font-serif font-semibold text-foreground mb-1">{v.title}</h3>
                <p className="text-xs text-muted-foreground font-sans leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BRIDGE-methode */}
      <section id="bridge-methode" className="py-12 bg-background scroll-mt-24">
        <div className="container mx-auto max-w-3xl">
          <div className="text-center mb-6">
            <span className="text-xs font-semibold text-secondary uppercase tracking-widest font-sans">Het raamwerk</span>
            <h2 className="text-xl md:text-2xl font-serif font-semibold text-foreground mt-2 mb-2">
              De BRIDGE-methode
            </h2>
            <p className="text-sm text-muted-foreground font-sans">
              Zes stappen die structuur geven van strategie tot resultaat.
            </p>
            <p className="text-xs text-muted-foreground/80 font-sans mt-2 tracking-wide">
              Strategie <span className="text-secondary">→</span> BRIDGE <span className="text-secondary">→</span> Resultaat
            </p>
          </div>

          {/* Layers - rustige lijst */}
          <ul className="divide-y divide-border border-y border-border">
            {bridgeLayers.map((l, i) => (
              <li key={i} className="flex items-baseline gap-3 py-2.5">
                <span className="w-5 shrink-0 font-serif font-bold text-secondary text-sm">{l.letter}</span>
                <span className="text-sm font-sans text-foreground font-medium">{l.title}</span>
                <span className="text-xs font-sans text-muted-foreground">{l.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>


      {/* Signatuur */}
      <section className="pb-16 bg-background">
        <div className="container mx-auto max-w-4xl flex justify-center">
          <img
            src={signatuur.url}
            alt="Handtekening Monia - Creating connections that create growth"
            className="w-full max-w-[260px] h-auto"
            loading="lazy"
          />
        </div>
      </section>

      <HeroCTABlock />
    </Layout>
  );
};

export default About;
