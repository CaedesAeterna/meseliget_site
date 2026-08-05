// Projects + individual project profiles. Summaries and detail bodies are drawn
// from the live meseligetalapitvany.hu project pages (lightly edited for typos).
// The Layout nav, the Projektek list and the detail pages all read from here.
import ecaImg from '../assets/projects/erasmus-eca.jpg'
import kreativKalakaImg from '../assets/projects/kreativ-kalaka.jpg'
import jurtasuliImg from '../assets/content/jurtasuli.jpg'

export type Project = {
  slug: string
  title: string
  period?: string
  summary: string // one-liner for the card
  body: string[] // detail paragraphs
  quote?: string
  image?: string
  href?: string
  hrefLabel?: string
  youtube?: boolean // show the YouTube channel link on the detail page
  video?: string // a specific YouTube video for this project
  meta?: string // extra note (locations, funding, …)
}

export const PROJECTS: Project[] = [
  {
    slug: 'erasmus-eca',
    title: 'Erasmus+ ECA projekt',
    period: '2025–2026',
    summary:
      'Emóció · Kogníció · Akció — nemzetközi Erasmus+ program a szívvel, fejjel és cselekvéssel megélt tanulásért.',
    image: ecaImg,
    href: 'https://ecaproject.eu/',
    hrefLabel: 'ecaproject.eu',
    body: [
      'A Meseliget Alapítvány a Rogers Jurtasulival közösen valósítja meg az Erasmus+ program által támogatott ECA — Emóció, Kogníció, Akció — projektet. A kezdeményezés célja, hogy a gyerekek tanulása érzelmi kapcsolódáson, tudatos megértésen és aktív tapasztaláson egyaránt alapuljon.',
      'Az ECA segíti, hogy a gyerekek ne csak tudják, hanem át is érezzék, mit jelent tanulni — szívvel, fejjel, cselekvéssel. A projekt fő célcsoportja az 1–3. évfolyamon tanító pedagógusok; a középpontban a NAT-tananyag elsajátítása mellett az érzelmi intelligencia fejlesztése és a cselekvéses tanulás áll.',
      'A nemzetközi együttműködésben lengyel partnerünk, a Gedania 1922 sport- és oktatási egyesület a cselekvésen keresztüli tanulás módszereit hozza, míg mi az érzelmi és személyközpontú nevelést képviseljük. A program eredményeként háromnyelvű (magyar, angol, lengyel) tanári kézikönyv, e-tananyag és új tanári képzési anyag születik; a tanárképző program kipróbálása a lengyelországi Gdańskban zajlik.',
      'Olyan iskolai kultúrát építünk, ahol a gyerekek nem passzív befogadók, hanem felfedezők — hogy a tanulás újra örömforrás legyen.',
    ],
  },
  {
    slug: 'rogers-jurtasuli',
    title: 'Rogers Jurtasuli',
    period: '2025–',
    summary:
      'Permakultúrás kertben álló jurta ad teret a nyugodt, saját tempójú, közösségben zajló tanulásnak Érden.',
    image: jurtasuliImg,
    href: 'https://jurtasulierd.hu/',
    hrefLabel: 'jurtasulierd.hu',
    quote: 'Békén hagyott kertben békén hagyott lélek!',
    body: [
      'Egy permakultúrás kertben álló jurta ad teret a nyugodt, saját tempójú, közösségben zajló tanulásnak Rogers Jurtasuli néven, Érden. Jelenleg a készülődés zajlik, hogy mihamarabb elindulhassunk a teljes programunkkal.',
      'A Jurtasuli projektben, amelyet a Meseliget fenntartóként támogat, olyan közeget és közösséget szeretnénk létrehozni, ahol jó élni és tanulni. Tanulócsoportként működünk, hogy a diákok maguk hozhassák meg saját tanulásuk legfontosabb döntéseit. Elsősorban nyugalmat szeretnénk biztosítani a 6–12 éves gyerekeknek — egy olyan közeget, ahová jó megérkezni, és ahonnan a jól végzett munka örömével távozhatnak minden nap.',
      'Alkotni szeretnénk, együtt, partnerségben; foglalkozni a szociális ismeretekkel és az ökológiával. Kis emberekkel dolgozva munkánk java az alapkészségek fejlesztésére koncentrál — hisszük, hogy mindez felépíthető az egyéni érdeklődés mentén, ha a diákok megtanulnak dönteni és a döntésekért felelősséget vállalni.',
    ],
  },
  {
    slug: 'szulo2025',
    title: 'Szülő2025',
    period: '2025',
    summary:
      'Segítő videók és podcast ADHD témában — hiteles, magyar nyelvű tudás a szülőknek.',
    youtube: true,
    video: 'https://www.youtube.com/watch?v=WKemZ15b_ZA',
    body: [
      'Az ADHD-val kapcsolatos tudás világszinten is gyerekcipőben jár, Magyarországon pedig ebből következően nagyon kevés anyag érhető el. A szülők gyakran elkeseredettek, mert keveset tudnak az ADHD-ról, és a megoldásokat sem ismerik, mégis nekik kell nap mint nap megküzdeniük a helyzettel.',
      'Hisszük, hogy ha az ADHD-s gyermeket nevelő szülők megértik ennek az állapotnak a mibenlétét, az elfogadást is generál bennük, ami segíti a családokat a megfelelő megküzdési stratégiák kialakításában. Célunk, hogy a családokat tudással, rálátással és jó gyakorlatokkal ruházzuk fel a gyermeknevelés és a saját életvezetésük terén — így reziliensebbé válhatnak a kihívásokkal szemben.',
      'Segítő videókat és podcastot hozunk létre, hogy az ismeretanyag minél több emberhez eljusson. Ezt a formát azért választottuk, mert a XXI. század embere szívesebben szerzi tudását az online térben — videókból, podcastokból —, és ilyen témájú, magyar nyelvű anyagból nagyon kevés található.',
    ],
  },
  {
    slug: 'kreativ-kalaka',
    title: 'Kreatív Kaláka',
    period: '2023–2024',
    summary:
      '„Modern kaláka” SNI gyerekek szüleinek — közös beszélgetés és alkotás, kapcsolódás.',
    image: kreativKalakaImg,
    meta: 'Helyszínek: Budapest, Szeged, Szentendre, Cegléd.',
    body: [
      'A Kreatív Szülő Kaláka sajátos nevelési igényű gyerekek szüleinek, nevelőszüleinek és nagyszüleinek szólt: több alkalmas beszélgetések, amelyeket kreatív foglalkozások követtek, együtt elkészíthető eszközökkel és játékokkal.',
      'Régen a kaláka lehetőséget adott arra, hogy miközben „jár a kezünk” és készül egy kézműves termék, a résztvevők kapcsolódjanak és beszélgessenek. Egy modern kalákát valósítottunk meg, ahol a szülők megismerkedtek egymással, körüljártak egy-egy SNI-témát, és olyan kiegészítő „mankókat” alkottak, amelyek illeszkednek gyerekeik sajátos nevelési igényeihez.',
      'A foglalkozás elsődleges célja a kapcsolódás — más szülőkkel —, valamint segítség ahhoz, hogyan készítsen a szülő otthon egyedi eszközöket, és hogyan vonja be a gyereket a közös alkotásba. Olyan eszközök készültek, amelyeket a szülők otthon a gyerekeikkel újra elkészíthetnek, továbbfejleszthetnek vagy együtt használhatnak.',
    ],
  },
  {
    slug: 'szulok-a-termeszetben',
    title: 'Szülők a természetben & közösségben',
    period: '2021–2022',
    summary:
      'Természetközeli kirándulások és webináriumok SNI gyereket nevelő családoknak.',
    meta: 'Támogatók: Emberi Erőforrások Minisztériuma · Slachta Margit Nemzeti Szociálpolitikai Intézet',
    body: [
      'Természetközeli kirándulásokat szervezünk sajátos nevelési igényű gyereket nevelő családoknak: a szülőknek túravezetést tervezünk a helyi természeti és kulturális értékek felfedezésével és kikapcsolódással, a gyerekeknek pedig — a szülők túrázása idejére — felügyeletet és játékos, szabadtéri természetfoglalkozásokat, állatok és a természeti környezet megismerésével.',
      'A programot online webináriumsorozat (6 alkalom) egészíti ki. A Szülő2021 program az Emberi Erőforrások Minisztériuma és a Slachta Margit Nemzeti Szociálpolitikai Intézet támogatásával valósult meg (2021. 06. 01. – 2022. 05. 31.).',
    ],
  },
  {
    slug: 'komplex-edukacios-terv',
    title: 'Komplex edukációs terv Családoknak',
    period: '2020–2021',
    summary: 'Az alapítvány első átfogó, családoknak szóló edukációs programja.',
    meta: 'Támogatók: Emberi Erőforrások Minisztériuma · Nemzeti Fogyatékosságügyi- és Szociálpolitikai Központ',
    body: [
      'Az alapítvány első átfogó, családoknak szóló edukációs programja (FOF2020), amely a fogyatékos személyek helyi, regionális és országos szervezeteinek szakmai programjait támogató kiírás keretében valósult meg.',
      'A program az Emberi Erőforrások Minisztériuma és a Nemzeti Fogyatékosságügyi- és Szociálpolitikai Központ Közhasznú Nonprofit Kft. támogatásával jött létre (2020. 09. 01. – 2021. 08. 31.).',
    ],
  },
]

export function projectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug)
}
