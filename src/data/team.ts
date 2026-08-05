// Team roster + individual profiles. Content (roles, credentials, bios, mottos)
// and the portraits are drawn from the live meseligetalapitvany.hu member pages;
// obvious typos were lightly corrected while keeping each person's own voice.
// The Layout nav and the Csapatunk pages both read from this single source.
import lendekReka from '../assets/team/lendek-reka.jpg'
import hegedusJulianna from '../assets/team/hegedus-julianna.jpg'
import csizmaziaKatalin from '../assets/team/csizmazia-katalin.jpg'
import busPipiczDorottya from '../assets/team/bus-pipicz-dorottya.jpg'
import kisBalint from '../assets/team/kis-balint.jpg'
import mucskaViktoria from '../assets/team/mucska-viktoria.jpg'

// A professional material (usually a YouTube video/podcast). `href` may be
// absent when something is announced but not yet published ("hamarosan").
export type MediaLink = { label: string; href?: string }

export type Member = {
  slug: string
  name: string
  role: string // short role, shown on the card and profile subtitle
  credentials?: string // the qualifications line
  bio: string[]
  motto?: string
  photo: string
  videos?: MediaLink[] // "Szakmai anyagok" on the profile
}

export const TEAM: Member[] = [
  {
    slug: 'lendek-reka',
    name: 'Lendek Réka',
    role: 'Kuratórium elnöke, szakmai vezető',
    credentials:
      'Matek–fizika–informatika nemzetközi tanár, személyközpontú tréner és mediátor',
    bio: [
      'Legfontosabbnak a gyermekek egészséges fejlődését és lelki egyensúlyát tartom, amelyet odafigyeléssel és szeretettel tudok a legjobban segíteni. Fő célom a gyermekek egész lényére való fókuszálás.',
      'Matematika-fizika egyetem és matematika mesteri diploma megszerzése után nemzetközi iskolákban szereztem tapasztalatot hagyományos, alternatív és nemzetközi programok alkalmazásában. Tanítottam matematikát, fizikát, természettudományokat és informatikát általános és középiskolásoknak egyaránt, magyarul és angolul, ha kellett, románul is. Nagyon értékes számomra az Égigérő Fa tanulócsoport vezetésének tapasztalata, amelyben személyközpontú, resztoratív és holisztikus szemlélettel inkluzív együtt-tanulást valósítottunk meg.',
      'Munkámban a kreativitást ötvözöm a pedagógiával, és folyton új dolgokat tanulok: drámapedagógia és játékpedagógia, resztoratív facilitátor képzés, terápiás kertészet és permakultúra — mindezt azért, hogy megújuló szemlélettel a gyerekeket még jobban megértsem, és úgy segíthessek, ahogy nekik és a családjuknak a legjobb.',
      'A Meseliget Alapítvány elnökeként és projektvezetőjeként olyan programok létrehozásában veszek részt, amelyekkel családoknak, gyerekeknek és pedagógusoknak nyújtunk segítséget a minőségibb kapcsolatok kialakításában és az együtt-tanulásban. Fontos fókusz a természetes léthez való visszatalálás és a közösségi gondolkodás.',
    ],
    motto: 'Semmi sem állandó, csak a változás.',
    photo: lendekReka,
    videos: [
      { label: 'Hatékony kommunikáció (videó)', href: 'https://www.youtube.com/watch?v=2MoHWwL9YvI' },
    ],
  },
  {
    slug: 'hegedus-julianna',
    name: 'Hegedűs Julianna',
    role: 'Kuratórium elnökhelyettese',
    credentials:
      'Mentálhigiénés közösség- és kapcsolatépítő szakember, történelem szakos tanár, life coach, ADHD mentor',
    bio: [
      'Hosszú és kanyargós út vezetett idáig, míg megtaláltam a helyem. A saját utam inspirált arra, hogy tudásomat átadva segítsek a szülőknek és pedagógusoknak reziliensebbé, elfogadóbbá válni. Hiszem, hogy a család egysége a legnagyobb erőforrásunk.',
      'Történelem szakos tanárként és mentálhigiénés szakemberként vallom, hogy minden gyermek és minden család egy egyedi történet. ADHD-s gyermek szülőjeként pontosan tudom, milyen embert próbáló fejezetekből áll ez a történet. Célom, hogy segítsek az ADHD-s családoknak megtalálni a belső egyensúlyt, és hogy ne csak túléljék a mindennapokat, hanem tudatos megküzdési stratégiákkal támogassák gyermeküket és önmagukat is.',
      'Hiszek a holisztikus szemléletben, amelyben nemcsak a gyermeket, hanem a családi egységet is fontosnak tartom. A Meseliget Alapítványban együttműködésünk célja egy élhetőbb, megértőbb családi légkör és egy összetartó közösség kialakítása.',
    ],
    motto: 'Nem az az erős, aki nem esik el, hanem az, aki mindig fel tud állni. (Machiavelli)',
    photo: hegedusJulianna,
  },
  {
    slug: 'csizmazia-katalin',
    name: 'Csizmazia Katalin',
    role: 'Kuratóriumi tag, az Érdi Jurtasuli alapítója',
    credentials: 'Személyközpontú pedagógus, pályázatíró',
    bio: [
      '1984 óta a személyközpontú pedagógia bűvkörében élek. Carl Rogers műveit olvasva megtanultam, hogy a személyközpontú megközelítés nem csupán módszer, hanem szemléletmód. A Rogers Iskolában és hagyományos gimnáziumban párhuzamosan tanítva megtanultam elfogadni a diák autonómiáját, gondolat- és érzésvilágát, bízni benne, és segíteni, hogy képes legyen meghozni saját döntéseit és alkotó módon részt venni a tanulási folyamatban.',
      '1994-ben a Rogers Iskola felső tagozatának és középiskolájának megszervezője lettem. 2005-ben alapítványt hoztam létre, majd 2013-ban megalapítottam a Rogers Akadémiát, egy középiskolás tanulócsoportot. 2022 őszén született meg a gondolat, hogy létrehozzam a Rogers Jurtasulit Érden, egy békén hagyott kertben, a családi telkünkön álló jurtában. 2024-ben jelent meg „Értékek és életutak” címmel a középiskolásokkal folytatott interjúkötetem.',
      'A Meseligetben a személyközpontú pedagógiai megközelítés szakmai képviseletéért és minőségéért felelek, emellett pályázatírással és forrásteremtéssel biztosítom a programok működési feltételeit. Fontosnak tartom, hogy a kisgyerekek biztonságos, elfogadó közegben tanulhassanak, ahol önmaguk lehetnek, és saját tempójukban fejlődhetnek.',
    ],
    photo: csizmaziaKatalin,
  },
  {
    slug: 'bus-pipicz-dorottya',
    name: 'Bús-Pipicz Dorottya',
    role: 'Kuratóriumi tag',
    credentials: 'Angoltanár, mediátor, ADHD mentor',
    bio: [
      'Fiatal koromban arról álmodoztam, hogy egyszer hozzátehetek valamit az oktatáshoz — hogy minden gyerek kibontakoztathassa a tehetségét, és senkinek ne kelljen alkalmatlannak éreznie magát. Vágytam arra is, hogy egy inspiráló, szakértő csapatban dolgozhassak, amely emberileg is közel áll hozzám. Itt mindkettőt megtaláltam.',
      'Egy olyan családban nőttem fel, ahol az lehettem, aki lenni akartam. Elfogadtak hiperaktívnak, zajosnak, rendetlennek, ügyetlennek és impulzívnak — ezért lett belőlem aktív, rendszerező, érzelmeit irányítani képes felnőtt. Megjárva ezt az utat, szerettem volna mindenki számára lehetővé tenni ugyanezt.',
      'Egy ponton megértettem, hogy az ADHD-val kapcsolatban szerzett tudásom másokén is segíthet, és azóta azon dolgozom, hogy ezt a tudást a lehető legtöbb emberrel megosszam.',
    ],
    motto:
      'Miért legyek én tisztességes? Kiterítenek úgyis. Miért ne legyek tisztességes? Kiterítenek úgyis. (József Attila)',
    photo: busPipiczDorottya,
    videos: [{ label: 'ADHD podcast — hamarosan' }],
  },
  {
    slug: 'kis-balint',
    name: 'Kis Bálint',
    role: 'Kuratóriumi tag, az Érdi Jurtasuli tanítója',
    credentials: 'Tanító, egyházzenész',
    bio: [
      'Másfél évtizede dolgozom egyházzenészként a magyar történelmi egyházaknál; a Magyar Evangélikus Egyház önkénteseként táboroztatok itthon és külföldi testvérgyülekezeteinknél.',
      'Van munkatapasztalatom műszaki rajzolóként, tervező építészként, kertészként, bébiszitterként és magántanárként (közismereti tárgyak, felvételi-előkészítés, készség- és képességfejlesztés, hegedű, műszaki rajz). Négy évig dolgoztam a közoktatásban tanítóként, tartottam szakköröket és szerveztem iskolai táborokat.',
      'A Meseliget Alapítvány kuratóriumi tagjaként és a fenntartott Jurtasuli tanítói köréhez tartozva azt kutatjuk, mi a legideálisabb tanulási környezet, forma és módszer a gyermekek számára — hogyan őrizhetik meg a világ iránti kíváncsiságukat, mi motiválja őket a tanulásra.',
    ],
    motto:
      'Álmom, hogy a gyermekek olyan felnőttekké váljanak, akik — bár máshogy látják a világot — egymás értékeire építve képesek együtt élni és közösen gondolkodni.',
    photo: kisBalint,
  },
  {
    slug: 'mucska-viktoria',
    name: 'Mucska Viktória',
    role: 'Aktív tag — nemzetközi kapcsolatok, permakultúra',
    bio: [
      'Az elmúlt évtizedekben különféle közösségi, nemzetközi és fenntarthatósági kezdeményezésben vettem részt, és megtapasztaltam, milyen eredményeket lehet elérni lelkes emberek összefogásával.',
      'Több mint 30 évig Törökországban éltem, ahol három gyermekem nevelése mellett aktívan hozzájárultam a magyar diaszpóra közösségének megerősítéséhez: részt vettem egy magyar iskola alapításában, valamint mozgásfejlesztő és úszásoktató programok szervezésében. Tavaly Budapesten egy kiállítást hoztam létre, amely a török diaszpórában élő magyarokat kapcsolta össze az anyaországgal.',
      'A nemzetközi kapcsolatok mindig fontos szerepet játszottak az életemben; a különböző kultúrák megismerése során megtanultam hidakat építeni eltérő hátterű emberek között. Közösségi kerttervezési projektekben is részt veszek, amelyek erősítik a természetközeli szemléletet — ezzel a szenvedéllyel járulok hozzá a Meseliget fenntartható szemléletű oktatási programjaihoz.',
    ],
    photo: mucskaViktoria,
  },
]

export function memberBySlug(slug: string): Member | undefined {
  return TEAM.find((m) => m.slug === slug)
}
