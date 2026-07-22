import { getTranslations } from 'next-intl/server';
import { Download, Palette, Sparkles } from 'lucide-react';

export async function HowItWorks() {
  const t = await getTranslations('gallery');

  const steps = [
    {
      icon: Download,
      title: t('how_it_works.step1_title'),
      desc: t('how_it_works.step1_desc'),
    },
    {
      icon: Palette,
      title: t('how_it_works.step2_title'),
      desc: t('how_it_works.step2_desc'),
    },
    {
      icon: Sparkles,
      title: t('how_it_works.step3_title'),
      desc: t('how_it_works.step3_desc'),
    },
  ];

  return (
    <section className="border-t border-border bg-muted/30 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
          {t('how_it_works.title')}
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step, i) => (
            <div key={i} className="flex flex-col items-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                <step.icon className="h-6 w-6 text-primary" />
              </div>
              <span className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Step {i + 1}
              </span>
              <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
