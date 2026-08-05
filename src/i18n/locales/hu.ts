// Shared UI chrome (navigation, footer, contact details, common labels). The
// site is Hungarian-only for now, but we keep the same i18next stack as the ECA
// site so adding English/other languages later is a drop-in. Long-form page prose
// lives co-located in each page component; this file holds only the shared bits.
export default {
  brand: {
    name: 'Meseliget Alapítvány',
    full: 'Meseliget Edukációs és Személyiségfejlesztő Alapítvány',
    tagline: 'Családi · Gyerekközpontú · Közösségi',
  },
  nav: {
    home: 'Fő oldal',
    about: 'Rólunk',
    team: 'Csapatunk',
    activities: 'Foglalkozások',
    projects: 'Projektek',
    publications: 'Kiadványok',
    partners: 'Társközösségek',
    contact: 'Kapcsolat',
  },
  common: {
    readMore: 'Tovább',
    backHome: 'Vissza a főoldalra',
    firstStep: 'Itt kezdheted az első lépést',
  },
  contact: {
    org: 'Meseliget Edukációs és Személyiségfejlesztő Alapítvány',
    address: '1149 Budapest, Angol u. 83.',
    email: 'meseligetalapitvany@gmail.com',
    phone: '+36 30 623 2646',
    phoneHref: '+36306232646',
    facebook: 'https://www.facebook.com/meseligetalapitvany',
    youtube: 'https://www.youtube.com/@meseligetalapitvany421',
    taxId: '19233882-1-42',
    bank: '10402283-50526854-77851016',
    founded: '2020',
  },
  footer: {
    aboutTitle: 'Rólunk',
    aboutText:
      'A Meseliget Edukációs és Személyiségfejlesztő Alapítvány 2020-ban kezdte meg tevékenységét. Az alapítvány alapítói és kuratórium tagjai korábban külön-külön is gyerekek és családok segítésével foglalkoztak.',
    contactTitle: 'Kapcsolat',
    infoTitle: 'Egyéb infó',
    followTitle: 'Kövess minket',
    privacy: 'Adatkezelési tájékoztató',
    rights: 'Minden jog fenntartva.',
  },
} as const
