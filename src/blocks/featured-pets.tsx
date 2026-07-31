import { getAllPets, getPetCategories } from '@/data/catalog';
import { getLocale, getTranslations } from 'next-intl/server';

import { Link } from '@/core/i18n/navigation';
import { cn } from '@/lib/utils';
import { PetCard } from '@/components/pet-card';
import { buttonVariants } from '@/components/ui/button';

export async function FeaturedPets() {
  const t = await getTranslations('pets');
  const locale = await getLocale();
  const categories = getPetCategories();
  const pets = getAllPets().slice(0, 8);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            {t('featured_title')}
          </h2>
          <p className="text-muted-foreground mt-2">{t('featured_desc')}</p>
        </div>
        <Link
          href="/pets"
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'hidden sm:inline-flex'
          )}
        >
          {t('title')} &rarr;
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {pets.map((pet) => (
          <PetCard
            key={pet.slug}
            slug={pet.slug}
            name={pet.localizedNames[locale] || pet.name}
            author={pet.author}
            category={
              categories.find(
                (c) =>
                  c.slug === pet.category.toLowerCase().replace(/\s+/g, '-')
              )?.label[locale] || pet.category
            }
            spriteVersion={pet.spriteVersionNumber}
            preview={pet.preview}
          />
        ))}
      </div>
      <div className="mt-8 text-center sm:hidden">
        <Link
          href="/pets"
          className={cn(buttonVariants({ variant: 'outline' }))}
        >
          {t('title')} &rarr;
        </Link>
      </div>
    </section>
  );
}
