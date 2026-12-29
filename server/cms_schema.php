<?php
// What the CMS can edit. The menu and every form are drawn from these tables,
// and saving stores exactly what they describe. To make something new editable:
// add it here, give it a first value in seed/content.json, and read it on the
// site (src/lib/content.ts).
//
// A field is [type, label, options]:
//   line      one line of text           check     a tick box
//   text      a few lines of plain text  date      a day
//   blocks    long text with markers     color     #rrggbb; empty = the built-in colour
//   cards     rows of title + text       image     one picture
//   links     rows of label + address    pictures  several pictures, each with a description
//                                        files     PDF documents
// Options: hint, required, group (starts a titled part of the form), is
// ('link' or 'email': what a line must contain), max (longest side of a picture
// in pixels), dir (folder for new files, when not the usual one), root (kept at
// the top level of the manifest instead of under site/<page>).

// Lists: any number of items, each with its own form.
//   one          what one item is called     name  the field that names an item
//   path         its page on the site        sub   a second detail for the overview
//   detail       every item has its own page there
//   newestFirst  new items go to the top     sort  ordered by this date field, not by hand
const CMS_LISTS = [
  'projects' => [
    'label' => 'Projektek', 'one' => 'projekt', 'name' => 'title', 'sub' => 'period',
    'path' => 'projektek', 'detail' => true, 'newestFirst' => true,
    'fields' => [
      'title' => ['line', 'Cím', 'required' => true],
      'period' => ['line', 'Időszak', 'hint' => 'Például: 2026–2027'],
      'summary' => ['text', 'Rövid leírás', 'hint' => 'Egy-két mondat. A projekt kártyáján és az oldalán, a cím alatt jelenik meg.'],
      'image' => ['image', 'Fő kép'],
      'quote' => ['line', 'Idézet', 'hint' => 'Idézőjelek nélkül. A szöveg előtt, kiemelve jelenik meg.', 'group' => 'Szöveg'],
      'body' => ['blocks', 'Szöveg'],
      'note' => ['text', 'Megjegyzés', 'hint' => 'Apró betűvel az oldal alján: helyszínek, támogatók…'],
      'links' => ['links', 'Gombok', 'group' => 'Gombok, dokumentumok, galéria', 'hint' => 'Külső oldalak és videók. A YouTube-címek maguktól videógombot kapnak.'],
      'files' => ['files', 'Letölthető dokumentumok'],
      'gallery' => ['pictures', 'Galéria'],
      'featured' => ['check', 'Jelenjen meg a főoldalon is', 'group' => 'A főoldalon'],
      'badge' => ['line', 'Címke', 'hint' => 'Például: Új projekt — 2026. Ha üres, az időszak látszik.'],
      'homeTitle' => ['line', 'Cím a főoldalon', 'hint' => 'Ha üres, a projekt címe látszik.'],
      'homeText' => ['text', 'Szöveg a főoldalon', 'hint' => 'Ha üres, a rövid leírás látszik.'],
    ],
  ],
  'activities' => [
    'label' => 'Foglalkozások', 'one' => 'foglalkozás', 'name' => 'title', 'sub' => 'note',
    'path' => 'foglalkozasok', 'detail' => true,
    'fields' => [
      'title' => ['line', 'Cím', 'required' => true],
      'summary' => ['text', 'Rövid leírás', 'hint' => 'Egy-két mondat. A foglalkozás kártyáján és az oldalán, a cím alatt jelenik meg.'],
      'image' => ['image', 'Fő kép'],
      'body' => ['blocks', 'Szöveg', 'group' => 'Szöveg'],
      'note' => ['text', 'Ár, jelentkezés', 'hint' => 'Kiemelt dobozban jelenik meg. Például: Csoportos foglalkozás: 5 000 Ft / gyerek / óra.'],
      'links' => ['links', 'Gombok', 'group' => 'Gombok, dokumentumok, galéria', 'hint' => 'Jelentkezési űrlap, esemény, videó…'],
      'files' => ['files', 'Letölthető dokumentumok'],
      'gallery' => ['pictures', 'Galéria'],
    ],
  ],
  'events' => [
    'label' => 'Események', 'one' => 'esemény', 'name' => 'title', 'sub' => 'date',
    'path' => 'esemenyek', 'detail' => true, 'sort' => 'date',
    'about' => 'Az „Események” menüpont akkor jelenik meg az oldalon, amikor van legalább egy esemény. A közelgők a főoldalon is látszanak, a lezajlottak maguktól a korábbiak közé kerülnek.',
    'fields' => [
      'title' => ['line', 'Cím', 'required' => true],
      'date' => ['date', 'Nap', 'required' => true],
      'place' => ['line', 'Időpont és helyszín', 'hint' => 'Például: 10:00–14:00, Jurtasuli, Érd'],
      'summary' => ['text', 'Rövid leírás', 'hint' => 'Egy-két mondat az esemény kártyájára.'],
      'image' => ['image', 'Fő kép'],
      'body' => ['blocks', 'Szöveg', 'group' => 'Szöveg', 'hint' => 'Előtte meghívó, utána beszámoló is lehet.'],
      'links' => ['links', 'Gombok', 'group' => 'Gombok, dokumentumok, galéria', 'hint' => 'Jelentkezés, Facebook-esemény…'],
      'files' => ['files', 'Letölthető dokumentumok'],
      'gallery' => ['pictures', 'Galéria'],
    ],
  ],
  'team' => [
    'label' => 'Csapatunk', 'one' => 'munkatárs', 'name' => 'name', 'sub' => 'role',
    'path' => 'csapatunk', 'detail' => true,
    'fields' => [
      'name' => ['line', 'Név', 'required' => true],
      'role' => ['line', 'Szerep', 'hint' => 'Például: Kuratóriumi tag'],
      'credentials' => ['line', 'Végzettség, szakterület'],
      'image' => ['image', 'Fénykép', 'hint' => 'Álló kép mutat jól.'],
      'body' => ['blocks', 'Bemutatkozás', 'group' => 'Bemutatkozás'],
      'motto' => ['text', 'Mottó', 'hint' => 'Idézőjelek nélkül.'],
      'links' => ['links', 'Szakmai anyagok', 'hint' => 'Videók, podcastok, cikkek. Cím nélkül is felvehető, ha még készül.'],
    ],
  ],
  'books' => [
    'label' => 'Kiadványok', 'one' => 'kiadvány', 'name' => 'title', 'sub' => 'author',
    'path' => 'kiadvanyok',
    'fields' => [
      'title' => ['line', 'Cím', 'required' => true],
      'author' => ['line', 'Szerző'],
      'cover' => ['image', 'Borító', 'required' => true],
      'blurb' => ['blocks', 'Ismertető'],
      'price' => ['line', 'Ár', 'hint' => 'Például: 4 900 Ft. Ha üres, az látszik, hogy az online vásárlás hamarosan elérhető lesz.'],
    ],
  ],
  'partners' => [
    'label' => 'Társközösségek', 'one' => 'társközösség', 'name' => 'name',
    'path' => 'tarskozossegek',
    'fields' => [
      'name' => ['line', 'Név', 'required' => true],
      'image' => ['image', 'Logó'],
      'body' => ['blocks', 'Bemutatás'],
      'links' => ['links', 'Gombok'],
    ],
  ],
  'supporters' => [
    'label' => 'Támogatók', 'one' => 'támogató', 'name' => 'name', 'sub' => 'href',
    'path' => 'tarskozossegek',
    'about' => 'A logók a főoldal és a Társközösségek oldal alján látszanak.',
    'fields' => [
      'name' => ['line', 'Név', 'required' => true],
      'image' => ['image', 'Logó', 'required' => true],
      'href' => ['line', 'Weboldal', 'is' => 'link', 'hint' => 'Ha kitöltöd, a logó erre a címre visz.'],
    ],
  ],
];

// The last part of every item's form, whichever list it is in.
const CMS_ITEM_FIELDS = [
  'hidden' => ['check', 'Rejtett: ne látszódjon az oldalon', 'group' => 'Láthatóság', 'hint' => 'Félkész vagy időszakosan levett tartalomhoz. A listákból, a menüből és a főoldalról is eltűnik. Bizalmas szöveget így se írj ide: a tartalomfájl nyilvános.'],
];

// Pages: one form each. A page with the same name as a list holds that list's
// introduction and is edited together with it.
const CMS_PAGES = [
  'home' => [
    'label' => 'Főoldal', 'path' => '',
    'about' => 'Ha egy szakasz címét kitörlöd, az a szakasz nem jelenik meg. A főoldalra kitett projekteket a projekt saját űrlapján lehet kiválasztani.',
    'fields' => [
      'hero' => ['pictures', 'Képek', 'group' => 'Diavetítés a lap tetején', 'root' => true, 'dir' => 'hero', 'max' => 2400, 'hint' => 'Széles képek mutatnak jól; a mostaniak 2050×780 képpontosak.'],
      'whyTitle' => ['line', 'Cím', 'group' => 'Miért válassz minket?'],
      'whyBody' => ['blocks', 'Szöveg'],
      'whyQuote' => ['line', 'Kiemelt mondat'],
      'image' => ['image', 'Kép'],
      'imageAlt' => ['line', 'A kép leírása', 'hint' => 'Azoknak, akik nem látják a képet (képernyőolvasó).'],
      'ctaTitle' => ['line', 'Cím', 'group' => 'Kapcsolatfelvétel'],
      'ctaText' => ['text', 'Szöveg'],
      'ctaButton' => ['line', 'A gomb felirata', 'hint' => 'A gomb a Kapcsolat oldalra visz.'],
      'servicesTitle' => ['line', 'Cím', 'group' => 'Szolgáltatások'],
      'servicesText' => ['text', 'Bevezető'],
      'services' => ['cards', 'Kártyák'],
      'communityTitle' => ['line', 'Cím', 'group' => 'Közösség'],
      'communityBody' => ['blocks', 'Szöveg'],
      'communityQuote' => ['text', 'Kiemelt gondolat'],
      'eventsTitle' => ['line', 'A közelgő események címe', 'group' => 'További szakaszcímek'],
      'partnersTitle' => ['line', 'A támogatók címe'],
    ],
  ],
  'about' => [
    'label' => 'Rólunk', 'path' => 'rolunk',
    'fields' => [
      'title' => ['line', 'Cím'],
      'lead' => ['text', 'Bevezető'],
      'body' => ['blocks', 'Szöveg'],
      'image' => ['image', 'Kép'],
      'imageAlt' => ['line', 'A kép leírása', 'hint' => 'Azoknak, akik nem látják a képet (képernyőolvasó).'],
      'teamTitle' => ['line', 'Cím', 'group' => 'Ajánló a csapathoz', 'hint' => 'Ha üres, az ajánló nem jelenik meg.'],
      'teamText' => ['text', 'Szöveg'],
      'teamButton' => ['line', 'A gomb felirata'],
    ],
  ],
  'contact' => [
    'label' => 'Kapcsolat és lábléc', 'path' => 'kapcsolat',
    'about' => 'Ezek az adatok a Kapcsolat oldalon és minden oldal alján, a láblécben látszanak. Az üresen hagyott adat nem jelenik meg.',
    'fields' => [
      'title' => ['line', 'Cím', 'group' => 'A Kapcsolat oldal'],
      'lead' => ['text', 'Bevezető'],
      'org' => ['line', 'Az alapítvány teljes neve', 'group' => 'Elérhetőségek'],
      'address' => ['line', 'Postacím'],
      'email' => ['line', 'E-mail', 'is' => 'email', 'hint' => 'A könyvrendelések is ide érkeznek.'],
      'phone' => ['line', 'Telefon'],
      'facebook' => ['line', 'Facebook', 'is' => 'link'],
      'youtube' => ['line', 'YouTube', 'is' => 'link'],
      'taxId' => ['line', 'Adószám', 'group' => 'Hivatalos adatok'],
      'bank' => ['line', 'Bankszámla'],
      'founded' => ['line', 'Alapítva'],
      'documents' => ['files', 'Dokumentumok', 'hint' => 'Adatkezelési tájékoztató, közhasznúsági jelentés… A láblécben jelennek meg.'],
      'footerText' => ['text', 'Bemutatkozás a láblécben', 'group' => 'Lábléc'],
    ],
  ],
  'projects' => ['path' => 'projektek', 'fields' => [
    'title' => ['line', 'Cím'],
    'lead' => ['text', 'Bevezető'],
  ]],
  'activities' => ['path' => 'foglalkozasok', 'fields' => [
    'title' => ['line', 'Cím'],
    'lead' => ['text', 'Bevezető'],
    'quote' => ['text', 'Záró gondolat'],
  ]],
  'events' => ['path' => 'esemenyek', 'fields' => [
    'title' => ['line', 'Cím'],
    'lead' => ['text', 'Bevezető'],
  ]],
  'team' => ['path' => 'csapatunk', 'fields' => [
    'title' => ['line', 'Cím'],
    'lead' => ['text', 'Bevezető'],
  ]],
  'books' => ['path' => 'kiadvanyok', 'fields' => [
    'title' => ['line', 'Cím'],
    'lead' => ['text', 'Bevezető'],
    'body' => ['blocks', 'Szöveg'],
  ]],
  'partners' => ['path' => 'tarskozossegek', 'fields' => [
    'title' => ['line', 'Cím'],
    'lead' => ['text', 'Bevezető'],
    'body' => ['blocks', 'Szöveg'],
    'pillarsTitle' => ['line', 'A szemlélet szakasz címe'],
    'pillars' => ['cards', 'A szemlélet pillérei'],
    'supportersTitle' => ['line', 'A támogatók szakasz címe'],
    'supportersText' => ['text', 'A támogatók szakasz szövege'],
  ]],
  'theme' => [
    'label' => 'Színek', 'path' => '',
    'about' => 'Az üresen hagyott szín az eredeti marad. A világosabb és sötétebb árnyalatok maguktól igazodnak.',
    'fields' => [
      'background' => ['color', 'Háttér', 'default' => '#d6fcf1', 'text' => '#2f2f2f', 'hint' => 'A lap és a színes sávok háttere.'],
      'accent' => ['color', 'Fő szín', 'default' => '#a2e2e5', 'text' => '#2f2f2f', 'hint' => 'Gombok, menü, keretek, hivatkozások.'],
      'warm' => ['color', 'Kiemelő szín', 'default' => '#e0764f', 'text' => '#ffffff', 'hint' => 'Idézetek, a „Megrendelem” és a videógombok.'],
    ],
  ],
];

// The menu on the left. history, account and help are drawn by cms.php itself.
const CMS_MENU = [
  'Tartalom' => ['projects', 'activities', 'events', 'team', 'books', 'partners', 'supporters'],
  'Oldalak' => ['home', 'about', 'contact'],
  'Beállítások' => ['theme', 'history', 'account', 'help'],
];
const CMS_EXTRA_LABELS = ['history' => 'Előzmények', 'account' => 'Belépési adatok', 'help' => 'Súgó'];
