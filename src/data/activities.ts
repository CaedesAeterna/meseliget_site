// Activities (Foglalkozások) + individual activity profiles. Content is drawn
// from the live meseligetalapitvany.hu activity pages (lightly edited for typos).
// The Layout nav dropdown, the Foglalkozások list and the detail pages all read
// from here, so the menu deep-links straight to each activity — as on the original.
import csaladiImg from '../assets/activities/csaladi-programok.jpg'

export type ActivityLink = { label: string; href: string }

export type Activity = {
  slug: string
  title: string
  summary: string // one-liner for the card
  body: string[]
  image?: string
  meta?: string // price / logistics note
  links?: ActivityLink[]
}

export const ACTIVITIES: Activity[] = [
  {
    slug: 'kreativ-kamasz-kalaka',
    title: 'Kreatív Kamasz Kaláka',
    summary:
      'Közös kézműves alkotás kamaszoknak — otthon is használható, fejlesztő eszközök természetes alapanyagokból.',
    body: [
      'A Kreatív Kaláka keretén belül a Kreatív Kézműves Kaláka olyan lehetőség, ahol együtt alkotunk — olyan eszközöket és játékokat, amelyeket otthon is használhattok, vagy barátokkal újra elkészíthettek.',
      'Az eszközök természetes, újrahasznosítható, könnyen átdolgozható alapanyagokból készülnek, és — nem titok — fejlesztő céljaik is vannak. Ezeket a ti visszajelzéseitek alapján tervezzük meg: ki mire vágyik, kinek mire van szüksége.',
    ],
    links: [
      { label: 'Jelentkezés', href: 'https://forms.gle/HPxXPtySGmovMvX28' },
      { label: 'Események', href: 'https://www.facebook.com/meseligetalapitvany/events' },
    ],
  },
  {
    slug: 'pedagogus-programok',
    title: 'Pedagógus programok — képzések',
    summary:
      'Akkreditált, személyközpontú és resztoratív pedagógus-továbbképzés — kommunikáció, konfliktuskezelés, inklúzió.',
    body: [
      'Iskoláknak, teljes tanári karnak kidolgozott programunk személyközpontú, resztoratív szemléletben valósul meg: a mindennapokban alkalmazható kommunikációs alapokat, konfliktus-megelőzési technikákat és helyreállítási lehetőségeket ad. A képzéseket (Rogers) személyközpontú trénerek tartják, akik a resztoratív technikákat a saját munkájukban is hitelesen képviselik.',
      'Akkreditált képzésünk: „Sajátos nevelési igényű (SNI), valamint beilleszkedési, tanulási és magatartási nehézséggel küzdő (BTMN) tanulók beilleszkedésének támogatása — kreativitás- és képzeletfejlesztés az indulat- és stresszkezelés érdekében, resztoratív szemléletben.” 30 órás akkreditált pedagógus-továbbképzés.',
      'Azoknak a szakembereknek és gyerekekkel foglalkozóknak ajánljuk, akik inklúziót szeretnének megvalósítani a közösségükben, jobban meg szeretnék érteni az SNI és BTMN gyerekeket, kreativitás- és képzeletfejlesztést alkalmaznának az indulat- és stresszkezelésben, és resztoratív konfliktuskezelési alapokat sajátítanának el.',
    ],
    links: [{ label: 'Betekintés (videó)', href: 'https://youtu.be/QEd0KC4lIuI' }],
  },
  {
    slug: 'csaladi-programok',
    title: 'Családi programok',
    summary:
      'Kikapcsolódás, élménynapok és beszélgetéssorozatok családoknak — köztük a Jurtasuli családi napok Érden.',
    image: csaladiImg,
    body: [
      'Családoknak tervezünk és szervezünk programokat, és meghívásokat is elfogadunk. Programjaink többsége kikapcsolódás jellegű: ismeretterjesztő workshopok és képzések formájában valósulnak meg.',
      '2026-ban is rendszeresen szervezünk családi Jurtasuli napokat Érden. Korábban Kreatív Kézműves Kaláka szülőknek országszerte (2023–2024), természetközeli kirándulások SNI gyereket nevelő családoknak, valamint online webináriumsorozat (2021–2022) is megvalósult.',
      'A „Hogyan mondjam?” beszélgetéssorozat szülőknek: asszertív kommunikáció a családban, énüzenetek és őszinteség, a nemet mondás művészete, az érzelmek kifejezése és elfogadása, valamint a resztoratív szemlélet — büntetés helyett jóvátétel.',
    ],
    links: [
      {
        label: 'Jurtasuli családi napok',
        href: 'https://www.facebook.com/profile.php?id=61559784878970&sk=events',
      },
    ],
  },
  {
    slug: 'csoportos-gyerekfoglalkozasok',
    title: 'Csoportos gyerekfoglalkozások',
    summary:
      'Délelőtti felfedező csoportok — Természet és Tudományok, matek-logika, írás-olvasás — projektben, saját tempóban.',
    body: [
      'Csoportos gyerekfoglalkozásaink projektben, demokratikus szemléletben, saját tempóban valósulnak meg. A gyerekek az érdeklődésükhöz kapcsolódó témákat dolgoznak ki, és a végén létrehoznak egy produktumot — egy értékelhető, kézzelfogható munkát.',
      'Délelőttönként (9:00–12:00) lehet csatlakozni: Természet és Tudományok (magyarul és angolul); Számolás, logika, matek — együtt gondolkodás; Írás-olvasás, szerkesztés — együtt tervezés és megvalósítás.',
      'Projektfoglalkozásainkba egyéni képességű, sajátos nevelési igényű gyerekek is csatlakozhatnak; a családokat szakmai megsegítéssel, iránymutatással és közösséggel támogatjuk. A részvétel feltétele egy személyes találkozás és beszélgetés.',
    ],
    meta: 'Csoportos foglalkozás: 5 000 Ft / gyerek / óra.',
  },
  {
    slug: 'egyeni-foglalkozasok',
    title: 'Egyéni foglalkozások',
    summary:
      'Délutáni egyéni felzárkóztatás és fejlesztés — alsó és felső tagozat, magyarul vagy angolul.',
    body: [
      'Az egyéni foglalkozások délutáni időpontokban igényelhetők. Sajátos nevelési igényű gyerekekkel is van tapasztalatunk — személyes beszélgetés után vállaljuk.',
      'Alsó tagozat: matematika, természetismeret, írás-olvasás, angol — és angolul bármely témában (olyan gyerekeknek, akiknek nem magyar az anyanyelvük, külföldön tanultak, vagy felzárkóztatásra van szükségük).',
      'Felső tagozat: matematika, természetismeret, fizika, kémia, biológia, magyar nyelv, angol — és angolul bármely témában.',
    ],
    meta: 'Egyéni foglalkozás: 12 000 Ft / óra. Jelentkezés telefonon a megadott elérhetőségeken.',
  },
]

export function activityBySlug(slug: string): Activity | undefined {
  return ACTIVITIES.find((a) => a.slug === slug)
}
