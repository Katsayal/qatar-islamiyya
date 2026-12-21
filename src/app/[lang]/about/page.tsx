import type { Metadata } from "next";
import Image from "next/image";
import { CtaBand } from "@/components/cta-band";
import { PageHeader } from "@/components/page-header";
import { about } from "@/content/about";
import { ui } from "@/content/ui";
import { toLang } from "@/lib/lang";
import { pageMeta } from "@/lib/page-meta";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = toLang((await params).lang);
  return pageMeta(lang, "/about", ui[lang].meta.about);
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = toLang((await params).lang);
  const t = ui[lang].about;
  const c = about[lang];
  return (
    <>
      <PageHeader label={t.label} title={t.title} text={c.intro} />

      <div className="mx-auto max-w-5xl space-y-4 px-4 pt-8 pb-2">
        <section className="rounded-xl border border-t-4 border-t-gold bg-card p-5 shadow-sm">
          <h2 className="text-xl font-semibold">{c.history.title}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {c.history.items.map((item) => (
              <article key={item.title} className="rounded-lg border p-4">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="mt-2 text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          {c.sections.map((s) => (
            <section key={s.title} className="rounded-xl border border-t-4 border-t-gold bg-card p-5 shadow-sm">
              <h2 className="text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-muted-foreground">{s.text}</p>
            </section>
          ))}
        </div>

        <section className="rounded-xl border border-t-4 border-t-gold bg-card p-5 shadow-sm">
          <h2 className="text-xl font-semibold">{c.leadership.title}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {c.leadership.members.map((member) => (
              <article key={member.name} className="rounded-lg border p-4 text-center">
                <div className="relative mx-auto aspect-square w-full max-w-64 overflow-hidden rounded-full border-4 border-gold bg-muted shadow-sm md:max-w-72">
                  <Image
                    src={member.image}
                    alt={member.alt}
                    fill
                    sizes="(min-width: 768px) 18rem, 16rem"
                    className="scale-125 object-cover object-[center_18%]"
                  />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{member.name}</h3>
                <p className="mt-1 text-muted-foreground">{member.role}</p>
              </article>
            ))}
          </div>
        </section>
      </div>

      <CtaBand lang={lang} />
    </>
  );
}
