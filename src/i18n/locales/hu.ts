// Fixed interface texts of the menu and the footer. Everything an editor may want
// to change (page texts, contact details, lists) is content and comes from the
// CMS: see src/lib/content.ts. The site is Hungarian-only for now, but keeps the
// same i18next stack as the ECA site, so another language can be added later.
export default {
  brand: {
    name: 'Meseliget Alapítvány',
  },
  nav: {
    home: 'Fő oldal',
    about: 'Rólunk',
    team: 'Csapatunk',
    activities: 'Foglalkozások',
    projects: 'Projektek',
    events: 'Események',
    publications: 'Kiadványok',
    partners: 'Társközösségek',
    contact: 'Kapcsolat',
  },
  common: {
    readMore: 'Tovább',
  },
  footer: {
    aboutTitle: 'Rólunk',
    contactTitle: 'Kapcsolat',
    infoTitle: 'Egyéb infó',
    followTitle: 'Kövess minket',
    rights: 'Minden jog fenntartva.',
  },
} as const
