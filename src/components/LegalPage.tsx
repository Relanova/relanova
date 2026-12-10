import { ReactNode } from "react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";

interface LegalPageProps {
  title: string;
  updated: string;
  seoTitle: string;
  seoDescription: string;
  path: string;
  children: ReactNode;
}

export const LegalSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-10">
    <h2 className="text-xl md:text-2xl font-serif font-bold text-foreground mb-4">{title}</h2>
    <div className="space-y-4 text-muted-foreground font-sans leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-secondary">
      {children}
    </div>
  </section>
);

const LegalPage = ({ title, updated, seoTitle, seoDescription, path, children }: LegalPageProps) => (
  <Layout>
    <SEO title={seoTitle} description={seoDescription} path={path} />
    <article className="section-padding bg-background">
      <div className="container mx-auto">
        <div className="max-w-[760px] mx-auto">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-serif font-bold text-foreground mb-4 break-words">{title}</h1>
          <p className="text-sm text-muted-foreground font-sans">{updated}</p>
          {children}
        </div>
      </div>
    </article>
  </Layout>
);

export default LegalPage;
