import { readFile } from 'node:fs/promises';
import { URL } from 'node:url';

// Facts for search and answer engines, built from the data the page itself renders.
const site = 'https://litwa.dev';
const readData = async (name) =>
  JSON.parse(await readFile(new URL(`../src/data/${name}.json`, import.meta.url), 'utf8'));

export const engineering = await readData('engineering');
const products = await readData('products');
const certifications = await readData('certifications');
export const translations = await readData('translations');
export const pages = { en: `${site}/`, pl: `${site}/pl/` };

const [company] = products;
const family = products.slice(1).filter((product) => !product.independent);
const independent = products.filter((product) => product.independent);

const person = { '@id': `${site}/#bartosz-litwa` };
const organization = { '@id': `${site}/#doifynow` };
const website = { '@id': `${site}/#portfolio` };
const image = `${site}/social-preview-seven-apps.jpg`;

export function structuredData(language, dateModified) {
  const { meta, about } = translations[language];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${pages[language]}#page`,
        url: pages[language],
        name: meta.title,
        description: meta.description,
        inLanguage: language,
        // Google wants a time and zone here; the sitemap keeps the plain date.
        dateModified: `${dateModified}T00:00:00Z`,
        isPartOf: website,
        primaryImageOfPage: image,
        mainEntity: person
      },
      {
        '@type': 'Person',
        ...person,
        name: 'Bartosz Litwa',
        jobTitle: ['Founder of DoifyNow', 'Full Stack .NET Engineer'],
        description: about.items[0].answer,
        url: pages.en,
        image,
        sameAs: ['https://www.linkedin.com/in/bartoszlitwa/', 'https://github.com/BartoszLitwa'],
        address: { '@type': 'PostalAddress', addressLocality: 'Warsaw', addressCountry: 'PL' },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: 'Polish-Japanese Academy of Information Technology'
        },
        worksFor: [{ '@type': 'Organization', name: 'KPMG' }, organization],
        hasCredential: certifications
          .filter(({ status }) => status === 'completed')
          .map(({ name, code, provider }) => ({
            '@type': 'EducationalOccupationalCredential',
            name: `${name} (${code})`,
            credentialCategory: 'certification',
            recognizedBy: { '@type': 'Organization', name: provider }
          })),
        knowsAbout: [
          '.NET',
          'C#',
          'Angular',
          'TypeScript',
          'Azure',
          'Azure DevOps',
          'Software product development',
          'Cloud infrastructure',
          'AI-native company building'
        ]
      },
      {
        '@type': 'Organization',
        ...organization,
        name: company.name,
        description: company.description[language],
        url: company.url,
        logo: `${site}${company.icon}`,
        sameAs: ['https://github.com/doifynow'],
        founder: person
      },
      {
        '@type': 'WebSite',
        ...website,
        name: 'Bartosz Litwa',
        url: pages.en,
        inLanguage: Object.keys(pages),
        author: person,
        about: [organization, ...independent.map(({ id }) => ({ '@id': `${site}/#${id}` }))]
      },
      {
        '@type': 'ItemList',
        '@id': `${site}/#product-family`,
        name: translations[language].ecosystem.productsLabel,
        numberOfItems: family.length,
        itemListElement: family.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Thing',
            name: product.name,
            description: product.role[language],
            url: language === 'pl' && product.plUrl ? product.plUrl : product.url
          }
        }))
      },
      ...independent.map((product) => ({
        '@type': 'CreativeWork',
        '@id': `${site}/#${product.id}`,
        name: product.name,
        description: product.role[language],
        url: product.url,
        creator: person
      }))
    ]
  };
}

const productLine = ({ name, url, role, availability }) =>
  `- [${name}](${url}): ${role.en}${availability ? ` ${availability.en}` : ''}`;

export function llmsText() {
  const { about, ecosystem } = translations.en;
  return `# Bartosz Litwa

> ${about.items[0].answer}

## DoifyNow

${[company, ...family].map(productLine).join('\n')}

## ${ecosystem.independentLabel}

${independent.map(productLine).join('\n')}

## Questions

${about.items.map(({ question, answer }) => `### ${question}\n\n${answer}`).join('\n\n')}

## Developer tools and project notes

${Object.entries(engineering)
  .map(
    ([path, page]) =>
      `- [${page.en.title}](${pages.en}${path}/) · [${page.pl.title}](${pages.pl}${path}/)`
  )
  .join('\n')}

## Pages

- [Portfolio in English](${pages.en})
- [Portfolio in Polish](${pages.pl})
- [CV (PDF)](${site}/Bartosz_Litwa_CV.pdf)
- [LinkedIn](https://www.linkedin.com/in/bartoszlitwa/)
- [GitHub](https://github.com/BartoszLitwa)
`;
}
