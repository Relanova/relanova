import { Award, Linkedin, Quote, Handshake } from "lucide-react";
import heroBg from "@/assets/hero-bg-pattern.jpg";

const items = [
  { icon: Award, label: "20+ jaar professionele ervaring" },
  { icon: Linkedin, label: "Aanbevolen op LinkedIn" },
  { icon: Quote, label: "40+ LinkedIn-aanbevelingen" },
  { icon: Handshake, label: "Strategisch en operationeel inzetbaar" },
];

const StatsSection = () => {
  return (
    <section className="relative overflow-hidden py-12 md:py-16">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-hero-gradient" />
        <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay" aria-hidden="true" />
      </div>
      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-4">
          {items.map((item, i) => (
            <div key={i} className="text-center">
              <div className="w-12 h-12 rounded-xl bg-primary-foreground/10 flex items-center justify-center mx-auto mb-3">
                <item.icon className="w-5 h-5 text-secondary" />
              </div>
              <p className="text-primary-foreground font-serif font-semibold text-base md:text-lg leading-snug">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
