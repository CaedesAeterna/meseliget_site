<?php
// Meseliget CMS — the pages of the editor. What can be edited is described in
// cms_schema.php, reading and saving is in cms_lib.php; here the forms are drawn
// and the buttons answered. Works without JavaScript; cms.js makes it comfortable.
// See README-cms.md.
require __DIR__ . '/cms_lib.php';

header("Content-Security-Policy: default-src 'self'; connect-src 'self' https://raw.githubusercontent.com; img-src 'self' blob: data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Robots-Tag: noindex, nofollow');
cms_boot();

$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';
$do = $isPost ? post_string('do') : '';

// An open form asks this now and then: it keeps the session alive and brings the
// current token after signing in again in another tab.
if (isset($_GET['ping'])) answer_json(['in' => cms_is_logged_in(), 'csrf' => $_SESSION['csrf']]);

if (cms_config() === null) page_setup($do === 'setup');
if (!cms_is_logged_in()) page_login($do);

// Where we are: ?s=<section>, and in a list &id=<item>, &new=1, or &page=1 for
// the text at the top of that list's own page.
$section = is_string($_GET['s'] ?? null) ? $_GET['s'] : '';
$id = is_string($_GET['id'] ?? null) ? $_GET['id'] : '';
$isList = isset(CMS_LISTS[$section]);
$isPage = isset(CMS_PAGES[$section]) && (!$isList || isset($_GET['page']));
$isItem = $isList && !$isPage && ($id !== '' || isset($_GET['new']));

$form = null; // a form that could not be saved, to be shown again as it was
$message = '';
try {
  if ($isPost && $do === '') {
    // PHP drops the whole form when it is over the limit.
    throw new CmsError('A feltöltés túl nagy: a szerver egyszerre legfeljebb ' . floor(ini_bytes('post_max_size') / 1048576) . ' MB-ot fogad. Semmi nem változott. Tölts fel kevesebb képet egyszerre.');
  }
  if ($do === 'save' && ($isPage || $isItem)) {
    $form = act_save($section, $isPage, $id);
    $message = $form['message'];
  } elseif ($do !== '') {
    if (!csrf_ok()) throw new CmsError('Ez az oldal túl régóta volt nyitva, ezért biztonsági okból nem történt semmi. Próbáld újra.');
    if ($do === 'logout') {
      cms_logout();
      cms_redirect();
    } elseif ($do === 'move' && $isList) act_move($section, post_string('id'), post_string('dir'));
    elseif ($do === 'delete' && $isList) act_delete($section, post_string('id'));
    elseif ($do === 'restore') act_restore(post_string('version'));
    elseif ($do === 'forget') act_forget();
    elseif ($do === 'account') act_account();
    else throw new CmsError('Ismeretlen művelet.');
  }
} catch (CmsError $e) {
  $message = $e->getMessage();
}

try {
  // The history has to open even when the content is damaged.
  $m = $section === 'history' || $section === 'help' || $section === 'account' ? null : cms_content();
} catch (CmsError $e) {
  page_problem($e->getMessage());
}

if ($isPage) page_form($m, $section, $form, $message);
elseif ($isItem) page_item($m, $section, $id, $form, $message);
elseif ($isList) page_list($m, $section, $message);
elseif ($section === 'history') page_history($message);
elseif ($section === 'account') page_account($message);
elseif ($section === 'help') page_help();
else page_overview($m, $message);

// ===========================================================================
// Actions. Each ends in a redirect, or throws a CmsError and changes nothing.
// ===========================================================================

// Save a page or an item. Comes back only when it could not be saved, with what
// the form should show: ['values' => …, 'errors' => by field, 'message' => …].
function act_save(string $section, bool $isPage, string $id): array {
  cms_lock();
  $m = cms_content();
  if ($isPage) {
    $fields = CMS_PAGES[$section]['fields'];
    $at = null;
    $old = page_values($m, $section);
    $dir = 'site/' . $section;
  } else {
    $fields = item_fields($section);
    $at = $id === '' ? null : item_index($m[$section], $id);
    if ($id !== '' && $at === null) throw new CmsError('Ezt az elemet közben törölték. Az Előzmények között visszaállítható.');
    $old = $at === null ? [] : $m[$section][$at];
    $dir = $section . '/' . $id;
  }

  // First only look: nothing is written until the whole form is in order.
  $stored = null;
  [$values, $errors] = form_read($fields, $old, $dir, $stored);
  $message = '';
  if (!csrf_ok()) {
    $message = 'Ez az oldal túl régóta volt nyitva. A szöveged megvan: mentsd el még egyszer.';
  } elseif (post_string('mark') !== content_mark($old)) {
    $message = 'Közben ezt máshol is módosították (egy másik ablakban vagy valaki más). Itt a te változatod látszik; ha most újra mentesz, ez írja felül a másikat.';
  } elseif ((int) post_string('nfiles') > count_uploads()) {
    $message = 'A szerver nem fogadta el az összes fájlt (egyszerre legfeljebb ' . ini_get('max_file_uploads') . '-at). Semmi nem változott. Tölts fel kevesebbet egyszerre.';
  } elseif ($errors) {
    $message = 'Még nincs elmentve: javítsd ki a pirossal jelölt részeket.';
  }

  if ($message === '') {
    $stored = [];
    try {
      $new = $m;
      if ($isPage) {
        [$values, $late] = form_read($fields, $old, $dir, $stored);
        $new = page_store($m, $section, $values);
        $what = page_label($section) . ': mentve';
      } else {
        $list = CMS_LISTS[$section];
        $name = $values[$list['name']];
        $itemId = $at === null ? item_new_id($m[$section], $name, $list['one']) : $id;
        [$values, $late] = form_read($fields, $old, $section . '/' . $itemId, $stored);
        $item = item_store($old + ['id' => $itemId], $values);
        if ($at !== null) $new[$section][$at] = $item;
        elseif (!empty($list['newestFirst'])) array_unshift($new[$section], $item);
        else $new[$section][] = $item;
        $what = $list['label'] . ': „' . $name . '” ' . ($at === null ? 'létrehozva' : 'mentve');
      }
      if ($late) throw new CmsError(implode(' ', $late));
      if ($new !== $m) manifest_commit($m, $new, $what);
    } catch (Throwable $e) {
      media_discard($stored);
      if (!$e instanceof CmsError) error_log('Meseliget CMS: ' . $e);
      $message = $e instanceof CmsError ? $e->getMessage() : 'Váratlan hiba történt, semmi nem változott. Próbáld újra; ha megint ez jön, szólj a fejlesztőnek.';
    }
    if ($message === '') {
      if ($new === $m) flash_set('Nem volt mit menteni: semmi nem változott.');
      elseif ($isPage) flash_set('Elmentve, már látszik az oldalon.', 'ok', CMS_PAGES[$section]['path']);
      elseif (!empty($item['hidden'])) flash_set('Elmentve. Rejtett, ezért az oldalon nem látszik.');
      else flash_set('Elmentve, már látszik az oldalon.', 'ok', item_path($section, $itemId));
      $to = 's=' . $section . ($isPage ? (isset(CMS_LISTS[$section]) ? '&page=1' : '') : '&id=' . $itemId);
      if (post_string('js') === '1') answer_json(['go' => '?' . $to]);
      cms_redirect($to);
    }
  }

  if (post_string('js') === '1') {
    answer_json(['message' => $message, 'errors' => $errors, 'mark' => content_mark($old), 'csrf' => $_SESSION['csrf']]);
  }
  return ['values' => $values, 'errors' => $errors, 'message' => $message
    . (count_uploads() ? ' A kiválasztott fájlokat újra ki kell választani.' : '')];
}

function act_move(string $list, string $id, string $dir): void {
  cms_lock();
  $m = cms_content();
  $i = item_index($m[$list], $id);
  $j = $dir === 'up' ? $i - 1 : $i + 1;
  if ($i !== null && isset($m[$list][$j]) && !isset(CMS_LISTS[$list]['sort'])) {
    $new = $m;
    [$new[$list][$i], $new[$list][$j]] = [$m[$list][$j], $m[$list][$i]];
    manifest_commit($m, $new, CMS_LISTS[$list]['label'] . ': sorrend');
  }
  cms_redirect('s=' . $list . '#item-' . $id);
}

function act_delete(string $list, string $id): void {
  cms_lock();
  $m = cms_content();
  $i = item_index($m[$list], $id);
  if ($i !== null) {
    $name = $m[$list][$i][CMS_LISTS[$list]['name']] ?? $id;
    $new = $m;
    array_splice($new[$list], $i, 1);
    manifest_commit($m, $new, CMS_LISTS[$list]['label'] . ': „' . $name . '” törölve');
    flash_set('Törölve: „' . $name . '”.' . (cms_history_dir() ? ' Ha tévedés volt, az Előzmények között visszaállítható.' : ''));
  }
  cms_redirect('s=' . $list);
}

function act_restore(string $version): void {
  cms_lock();
  history_restore($version);
  flash_set('Visszaállítva. Ez is új mentésnek számít, tehát visszavonható.');
  cms_redirect('s=history');
}

// Drop every earlier version, and with them the removed files, for good.
function act_forget(): void {
  cms_lock();
  history_prune(1);
  flash_set('A korábbi mentések és a levett fájlok végleg törölve.');
  cms_redirect('s=history');
}

function act_account(): void {
  $cfg = cms_config();
  $user = post_string('user');
  $new = (string) ($_POST['password'] ?? '');
  if (!password_verify((string) ($_POST['current'] ?? ''), $cfg['hash'])) {
    usleep(700000);
    throw new CmsError('A mostani jelszó nem jó. Semmi nem változott.');
  }
  if ($user === '') throw new CmsError('A felhasználónév nem lehet üres. Semmi nem változott.');
  if ($new !== '' || (string) ($_POST['password2'] ?? '') !== '') {
    if (strlen($new) < 8) throw new CmsError('Az új jelszó legalább 8 karakter legyen. Semmi nem változott.');
    if ($new !== (string) ($_POST['password2'] ?? '')) throw new CmsError('A két új jelszó nem egyezik. Semmi nem változott.');
    $cfg['hash'] = password_hash($new, PASSWORD_DEFAULT);
  }
  $cfg['user'] = $user;
  if (!cms_config_write(cms_config_path(), $cfg)) {
    throw new CmsError('A szerver nem engedi átírni a belépési adatokat (' . basename(cms_config_path()) . '). Semmi nem változott. Szólj a fejlesztőnek.');
  }
  $_SESSION['auth'] = cms_auth_mark($cfg); // this browser stays signed in, the others don't
  flash_set('A belépési adatok megváltoztak. A többi böngészőben újra be kell lépni.');
  cms_redirect('s=account');
}

function count_uploads(): int {
  $n = 0;
  foreach ($_FILES as $field => $_) $n += count(uploads_of($field));
  return $n;
}

function answer_json(array $data): void {
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
  exit;
}

// ===========================================================================
// Pages. Each draws itself and ends the request.
// ===========================================================================

// First run (only reachable while there is no config): create the one account.
function page_setup(bool $sent): void {
  $error = '';
  $manual = '';
  $user = post_string('user');
  if ($sent) {
    $pw = (string) ($_POST['password'] ?? '');
    if ($user === '' || strlen($pw) < 8) {
      $error = 'Adj meg egy felhasználónevet és egy legalább 8 karakteres jelszót.';
    } elseif ($pw !== (string) ($_POST['password2'] ?? '')) {
      $error = 'A két jelszó nem egyezik.';
    } else {
      $cfg = ['user' => $user, 'hash' => password_hash($pw, PASSWORD_DEFAULT)];
      foreach ([dirname(__DIR__) . '/' . CMS_CONFIG_NAME, __DIR__ . '/config.php'] as $path) {
        if (!cms_config_write($path, $cfg)) continue;
        flash_set('A fiók elkészült, most már beléphetsz.');
        cms_redirect();
      }
      $manual = cms_config_source($cfg); // could not write: show it to paste by hand
      $error = 'A szerver nem engedi létrehozni a beállításfájlt.';
    }
  }
  draw_head('Beállítás');
  echo '<div class="narrow"><h1>Meseliget szerkesztő: beállítás</h1>';
  echo '<p>Egyszeri lépés: létrehozza az egyetlen szerkesztői fiókot. Feltöltés után azonnal végezd el.</p>';
  draw_message($error);
  if ($manual !== '') {
    echo '<p>Hozz létre egy <code>' . CMS_CONFIG_NAME . '</code> nevű fájlt a webmappa <em>fölötti</em> mappában (vagy <code>config.php</code> néven a cms.php mellett) ezzel a tartalommal:</p>';
    echo '<pre>' . h($manual) . '</pre>';
  }
  echo '<form method="post" class="card"><input type="hidden" name="do" value="setup">';
  draw_input('user', 'Felhasználónév', 'text', $user ?: 'admin', 'username');
  draw_input('password', 'Jelszó (legalább 8 karakter)', 'password', '', 'new-password');
  draw_input('password2', 'Jelszó még egyszer', 'password', '', 'new-password');
  echo '<button>Fiók létrehozása</button></form></div>';
  draw_foot();
}

function page_login(string $do): void {
  $error = '';
  if ($do === 'login') {
    if (cms_login(post_string('user'), (string) ($_POST['password'] ?? ''))) cms_redirect((string) ($_SERVER['QUERY_STRING'] ?? ''));
    usleep(700000); // slow brute force a little
    $error = 'Hibás felhasználónév vagy jelszó.';
  } elseif ($do !== '') {
    if (post_string('js') === '1') answer_json(['in' => false]);
    if ($do !== 'logout') $error = 'Közben lejárt a belépésed, ezért ez a mentés nem történt meg. Lépj be újra.';
  }
  draw_head('Belépés');
  echo '<div class="narrow"><h1>Meseliget szerkesztő</h1>';
  draw_message($error);
  echo '<form method="post" class="card"><input type="hidden" name="do" value="login">';
  draw_input('user', 'Felhasználónév', 'text', '', 'username');
  draw_input('password', 'Jelszó', 'password', '', 'current-password');
  echo '<button>Belépés</button></form></div>';
  draw_foot();
}

function page_problem(string $message): void {
  draw_head('Hiba', '', []);
  echo '<h1>Most nem lehet szerkeszteni</h1>';
  draw_message($message);
  echo '<p>Az oldal látogatói ebből semmit nem vesznek észre.</p>';
  draw_foot();
}

function page_overview(array $m, string $message): void {
  draw_head('Áttekintés', '', $m);
  echo '<header class="head"><h1>Áttekintés</h1><a class="see" href="./" target="_blank" rel="noopener">Az oldal megnyitása ↗</a></header>';
  draw_message($message);
  echo '<p>Válaszd ki, mit szeretnél módosítani. Amit elmentesz, az azonnal látszik az oldalon.'
    . (empty($m['updatedAt']) ? '' : ' Utolsó mentés: <strong>' . h(cms_when($m['updatedAt'])) . '</strong>.') . '</p>';
  // cms.js compares this with the copy in the repository and says how it stands.
  $saves = array_merge(history_times(), [$m['updatedAt'] ?? '']);
  echo '<p class="hint" data-backup="' . h(CMS_REPO) . '" data-saves="' . h(implode(' ', $saves)) . '" hidden></p>';
  echo '<ul class="tiles">';
  foreach (CMS_LISTS as $list => $def) {
    $hidden = count(array_filter($m[$list], function ($item) {
      return !empty($item['hidden']);
    }));
    echo '<li><a href="?s=' . $list . '"><strong>' . h($def['label']) . '</strong><span>' . count($m[$list]) . ' ' . h($def['one'])
      . ($hidden ? ', ebből ' . $hidden . ' rejtett' : '') . '</span></a><a class="button small" href="?s=' . $list . '&amp;new=1">＋ Új ' . h($def['one']) . '</a></li>';
  }
  $notes = [
    'home' => 'Képek, bemutatkozás, szolgáltatások', 'about' => 'Az alapítvány bemutatása',
    'contact' => 'Cím, telefon, e-mail, dokumentumok', 'theme' => 'Az oldal színei élő előnézettel',
  ];
  foreach ($notes as $page => $note) {
    echo '<li><a href="?s=' . $page . '"><strong>' . h(CMS_PAGES[$page]['label']) . '</strong><span>' . h($note) . '</span></a></li>';
  }
  echo '</ul>';
  draw_foot();
}

function page_list(array $m, string $list, string $message): void {
  $def = CMS_LISTS[$list];
  $items = items_sorted($list, $m[$list]);
  $last = count($items) - 1;
  draw_head($def['label'], $list, $m);
  echo '<header class="head"><h1>' . h($def['label']) . '</h1>' . see_link($def['path'])
    . '<a class="button" href="?s=' . $list . '&amp;new=1">＋ Új ' . h($def['one']) . '</a></header>';
  draw_message($message);
  if (isset($def['about'])) echo '<p>' . h($def['about']) . '</p>';
  if (!$items) echo '<p class="card empty">Még nincs egy sem. Az „Új ' . h($def['one']) . '” gombbal vehetsz fel.</p>';
  echo '<ol class="items">';
  foreach ($items as $i => $item) {
    $id = $item['id'] ?? '';
    $edit = '?s=' . $list . '&amp;id=' . h(rawurlencode($id));
    $image = $item['image'] ?? $item['cover'] ?? '';
    $sub = $item[$def['sub'] ?? ''] ?? '';
    echo '<li id="item-' . h($id) . '" class="' . (!empty($item['hidden']) ? 'hidden-item' : '') . '">';
    if (!isset($def['sort'])) {
      echo '<form method="post" action="?s=' . $list . '" class="order">' . csrf_field()
        . '<input type="hidden" name="do" value="move"><input type="hidden" name="id" value="' . h($id) . '">'
        . '<button name="dir" value="up" title="Feljebb" aria-label="Feljebb"' . ($i === 0 ? ' disabled' : '') . '>↑</button>'
        . '<button name="dir" value="down" title="Lejjebb" aria-label="Lejjebb"' . ($i === $last ? ' disabled' : '') . '>↓</button></form>';
    }
    echo '<a class="thumb" href="' . $edit . '" tabindex="-1" aria-hidden="true">'
      . ($image !== '' ? '<img src="media/' . h($image) . '" alt="" loading="lazy">' : '') . '</a>';
    echo '<div class="what"><a href="' . $edit . '">' . h($item[$def['name']] ?? $id) . '</a>'
      . (!empty($item['hidden']) ? ' <span class="badge">rejtett</span>' : '')
      . (!empty($item['featured']) ? ' <span class="badge warm">a főoldalon</span>' : '')
      . ($sub !== '' ? '<span class="sub">' . h(($def['fields'][$def['sub']][0] ?? '') === 'date' ? cms_day($sub) : $sub) . '</span>' : '') . '</div>';
    if (empty($item['hidden'])) echo see_link(item_path($list, $id), 'Megnézem');
    echo '<a class="button small" href="' . $edit . '">Szerkesztés</a></li>';
  }
  echo '</ol>';
  if (isset(CMS_PAGES[$list])) {
    echo '<p><a href="?s=' . $list . '&amp;page=1">A „' . h($def['label']) . '” oldal címe és bevezetője →</a></p>';
  }
  draw_foot();
}

function page_item(array $m, string $list, string $id, ?array $form, string $message): void {
  $def = CMS_LISTS[$list];
  $at = $id === '' ? null : item_index($m[$list], $id);
  if ($id !== '' && $at === null) page_list($m, $list, $message ?: 'Ez az elem már nincs meg.');
  $old = $at === null ? [] : $m[$list][$at];
  $name = $at === null ? 'Új ' . $def['one'] : ($old[$def['name']] ?? $id);
  draw_head($name, $list, $m);
  echo '<p class="crumb"><a href="?s=' . $list . '">← ' . h($def['label']) . '</a></p>';
  echo '<header class="head"><h1>' . h($name) . '</h1>' . ($at === null || !empty($old['hidden']) ? '' : see_link(item_path($list, $id))) . '</header>';
  draw_message($message);
  draw_form('?s=' . $list . ($at === null ? '&new=1' : '&id=' . rawurlencode($id)), item_fields($list), $old, $form);
  if ($at !== null) {
    echo '<form method="post" action="?s=' . $list . '" class="danger" data-confirm="Biztosan törlöd? „' . h($name) . '” a képeivel együtt lekerül az oldalról.">' . csrf_field()
      . '<input type="hidden" name="do" value="delete"><input type="hidden" name="id" value="' . h($id) . '"><button class="plain">Törlés</button>'
      . '<span>Ha csak egy időre vennéd le, jelöld inkább rejtettnek.</span></form>';
  }
  draw_foot();
}

function page_form(array $m, string $page, ?array $form, string $message): void {
  $def = CMS_PAGES[$page];
  $isList = isset(CMS_LISTS[$page]);
  draw_head(page_label($page), $page, $m);
  if ($isList) echo '<p class="crumb"><a href="?s=' . $page . '">← ' . h(CMS_LISTS[$page]['label']) . '</a></p>';
  echo '<header class="head"><h1>' . h(page_label($page)) . '</h1>' . see_link($def['path']) . '</header>';
  draw_message($message);
  if (isset($def['about'])) echo '<p>' . h($def['about']) . '</p>';
  draw_form('?s=' . $page . ($isList ? '&page=1' : ''), $def['fields'], page_values($m, $page), $form);
  if ($page === 'theme') {
    echo '<section class="card preview"><h2>Előnézet</h2><p class="hint">Itt a még nem mentett színek látszanak.</p><iframe src="./" title="Az oldal előnézete" data-theme-preview></iframe></section>';
  }
  draw_foot();
}

function page_history(string $message): void {
  draw_head('Előzmények', 'history');
  echo '<header class="head"><h1>Előzmények</h1></header>';
  draw_message($message);
  $names = history_names();
  if (cms_history_dir() === null) {
    echo '<p class="card">A szerveren nincs hozzá biztonságos hely (a webmappán kívül), ezért a CMS nem őriz korábbi mentéseket, és a törölt fájlok azonnal, végleg törlődnek. A fejlesztő a beállításfájl <code>history</code> sorával adhat meg egyet.</p>';
    draw_foot();
  }
  echo '<p>Minden sor egy mentés: visszaállításkor az egész oldal tartalma olyan lesz, amilyen <strong>közvetlenül azután</strong> volt. Egy törlés visszavonásához tehát az előtte lévő (alatta látszó) sort válaszd. Az utolsó ' . CMS_HISTORY_KEEP . ' mentés marad meg.</p>';
  if (!$names) echo '<p class="card empty">Még nem volt mentés.</p>';
  echo '<ol class="items history">';
  foreach ($names as $i => $name) {
    $v = history_read($name);
    if ($v === null) continue;
    echo '<li><div class="what"><strong>' . h($v['what']) . '</strong><span class="sub">' . h(cms_when($v['at'])) . '</span></div>';
    if ($i === 0) {
      echo '<span class="badge">ez látszik most</span></li>';
      continue;
    }
    echo '<form method="post" action="?s=history" data-confirm="Az egész oldal tartalma visszaáll erre: ' . h(cms_when($v['at'])) . '. Mehet?">' . csrf_field()
      . '<input type="hidden" name="do" value="restore"><input type="hidden" name="version" value="' . h($name) . '"><button class="small">Visszaállítás</button></form></li>';
  }
  echo '</ol>';
  if (count($names) > 1) {
    echo '<form method="post" action="?s=history" class="danger" data-confirm="A korábbi mentések és minden levett kép és dokumentum végleg törlődik a szerverről. Ezt nem lehet visszavonni. Mehet?">' . csrf_field()
      . '<input type="hidden" name="do" value="forget"><button class="plain">Előzmények végleges törlése</button>'
      . '<span>Ha valaki kéri, hogy a levett képe a szerveren se maradjon meg.</span></form>';
  }
  draw_foot();
}

function page_account(string $message): void {
  draw_head('Belépési adatok', 'account');
  echo '<header class="head"><h1>Belépési adatok</h1></header>';
  draw_message($message);
  echo '<form method="post" action="?s=account" class="card narrow">' . csrf_field() . '<input type="hidden" name="do" value="account">';
  draw_input('current', 'Mostani jelszó', 'password', '', 'current-password');
  draw_input('user', 'Felhasználónév', 'text', post_string('user') ?: cms_config()['user'], 'username');
  draw_input('password', 'Új jelszó (üresen hagyva a régi marad)', 'password', '', 'new-password', false);
  draw_input('password2', 'Új jelszó még egyszer', 'password', '', 'new-password', false);
  echo '<button>Mentés</button></form>';
  draw_foot();
}

function page_help(): void {
  draw_head('Súgó', 'help');
  ?>
<header class="head"><h1>Súgó</h1></header>
<section class="card">
  <h2>Így működik</h2>
  <ul>
    <li>Bal oldalt válaszd ki, mit módosítanál, írd át, és nyomd meg a <strong>Mentés</strong> gombot. Az oldalon azonnal látszik; ha nem, frissítsd az oldalt.</li>
    <li>Új projekt, foglalkozás vagy esemény felvételekor magától elkészül a saját oldala, és bekerül a menübe és a listába.</li>
    <li>A sorrendet a listában a ↑ ↓ gombokkal lehet változtatni. Az eseményeket a dátumuk rendezi.</li>
    <li>Félkész anyaghoz pipáld be a <strong>Rejtett</strong> jelölőt; így elmentheted, de az oldalon nem látszik.</li>
    <li>Ha valami elromlott, az <a href="?s=history">Előzmények</a> között vissza lehet állítani egy korábbi mentést.</li>
  </ul>
</section>
<section class="card">
  <h2>Szöveg</h2>
  <p>Minden új sor új bekezdés. A gombok ezeket a jeleket írják be, de kézzel is lehet:</p>
  <table>
    <tr><th>Ezt írod</th><th>Ez lesz belőle</th></tr>
    <tr><td><code>## Alcím</code></td><td>alcím</td></tr>
    <tr><td><code>- egy pont</code></td><td>felsorolás egy pontja</td></tr>
    <tr><td><code>* Fontos gondolat</code></td><td>nagyobb betűs, kiemelt bekezdés</td></tr>
    <tr><td><code>-- Kovács Anna</code></td><td>aláírás, jobb oldalra igazítva</td></tr>
    <tr><td><code>**fontos**</code></td><td><strong>fontos</strong></td></tr>
    <tr><td><code>[jelentkezés](https://pelda.hu)</code></td><td>kattintható „jelentkezés”</td></tr>
  </table>
</section>
<section class="card">
  <h2>Képek és dokumentumok</h2>
  <ul>
    <li>JPG, PNG vagy WebP kép tölthető fel. A nagy fényképeket a böngésző feltöltés előtt lekicsinyíti, és eltávolítja belőlük a készítés helyét.</li>
    <li>A képek leírását a képernyőolvasót használó látogatók hallják: egy rövid mondat elég arról, mi látszik.</li>
    <li>A dokumentum PDF legyen; a mellé írt név lesz a gomb felirata.</li>
  </ul>
</section>
<section class="card">
  <h2>Mielőtt fényképet töltesz fel</h2>
  <p>Csak olyan képet tegyél fel, amelyhez a rajta lévők (gyerekeknél a szülők) hozzájárultak. A levett kép az oldalról azonnal eltűnik, de az oldal tartalmáról nyilvános biztonsági másolat készül a GitHubon, és annak előzményeiben a kép megmarad. Ha onnan is törölni kell, szólj a fejlesztőnek.</p>
</section>
<?php
  draw_foot();
}

// ===========================================================================
// Pieces of a page
// ===========================================================================

function page_label(string $page): string {
  return CMS_PAGES[$page]['label'] ?? 'A „' . CMS_LISTS[$page]['label'] . '” oldal címe és bevezetője';
}

function item_path(string $list, string $id): string {
  return CMS_LISTS[$list]['path'] . (!empty(CMS_LISTS[$list]['detail']) ? '/' . $id : '');
}

function see_link(string $path, string $text = 'Megnézem az oldalon'): string {
  return '<a class="see" href="./#/' . h($path) . '" target="_blank" rel="noopener">' . h($text) . ' ↗</a>';
}

// The style and script get a new address with every deploy, because the host
// lets browsers keep them for a year.
function asset(string $file): string {
  return $file . '?v=' . filemtime(__DIR__ . '/' . $file);
}

// $m === false: no menu (not signed in); null: the menu without item counts.
function draw_head(string $title, string $active = '', $m = false): void {
  $signedIn = cms_is_logged_in();
  echo '<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    . '<title>' . h($title) . ' · Meseliget szerkesztő</title><link rel="icon" href="favicon.svg">'
    . '<link rel="stylesheet" href="' . asset('cms.css') . '"><script type="module" src="' . asset('cms.js') . '"></script></head><body>';
  if ($signedIn) {
    echo '<aside class="menu"><a class="brand" href="?">Meseliget <small>szerkesztő</small></a>'
      . '<button type="button" class="menu-toggle" aria-expanded="false">Menü</button><nav>';
    foreach (CMS_MENU as $group => $entries) {
      echo '<h2>' . h($group) . '</h2>';
      foreach ($entries as $s) {
        $label = CMS_LISTS[$s]['label'] ?? CMS_PAGES[$s]['label'] ?? CMS_EXTRA_LABELS[$s];
        echo '<a href="?s=' . $s . '"' . ($s === $active ? ' aria-current="page"' : '') . '>' . h($label)
          . (isset(CMS_LISTS[$s], $m[$s]) ? '<span>' . count($m[$s]) . '</span>' : '') . '</a>';
      }
    }
    echo '<form method="post" action="?">' . csrf_field() . '<input type="hidden" name="do" value="logout"><button class="plain">Kilépés</button></form></nav></aside>';
  }
  echo '<main>';
  $f = flash_get();
  if ($f) draw_message($f['msg'], $f['type'], $f['href'] ?? '');
}

function draw_foot(): void {
  echo '</main></body></html>';
  exit;
}

function draw_message(string $text, string $type = 'err', string $path = ''): void {
  if ($text === '') return;
  echo '<p class="message ' . h($type) . '" role="' . ($type === 'err' ? 'alert' : 'status') . '">' . h($text) . ($type === 'ok' && $path !== '' ? ' ' . see_link($path) : '') . '</p>';
}

function draw_input(string $name, string $label, string $type, string $value, string $autocomplete, bool $required = true): void {
  echo '<label>' . h($label) . '<input type="' . $type . '" name="' . $name . '" value="' . h($value) . '" autocomplete="' . $autocomplete . '"' . ($required ? ' required' : '') . '></label>';
}

// The form of a page or an item. $form is what act_save() returned if it could
// not be saved; the marks and limits are for the check there and for cms.js.
function draw_form(string $action, array $fields, array $old, ?array $form): void {
  echo '<form method="post" action="' . h($action) . '" enctype="multipart/form-data" data-save'
    . ' data-max-files="' . (int) ini_get('max_file_uploads') . '" data-max-file="' . ini_bytes('upload_max_filesize') . '" data-max-post="' . ini_bytes('post_max_size') . '">'
    . csrf_field() . '<input type="hidden" name="do" value="save"><input type="hidden" name="mark" value="' . content_mark($old) . '">';
  $values = $form['values'] ?? $old;
  $open = false;
  foreach ($fields as $name => $def) {
    if (!$open || isset($def['group'])) {
      echo ($open ? '</section>' : '') . '<section class="card">' . (isset($def['group']) ? '<h2>' . h($def['group']) . '</h2>' : '');
      $open = true;
    }
    draw_field($name, $def, $values[$name] ?? field_empty($def[0]), $form['errors'][$name] ?? '');
  }
  echo '</section><div class="savebar"><button>Mentés</button><span data-status role="status"></span></div></form>';
}

function draw_field(string $name, array $def, $value, string $error): void {
  [$type, $label] = $def;
  $f = 'f_' . $name;
  $attrs = ' id="' . $f . '" name="' . $f . '"' . (isset($def['hint']) ? ' aria-describedby="' . $f . '-hint"' : '') . (!empty($def['required']) ? ' required' : '');
  $isGroup = in_array($type, ['cards', 'links', 'image', 'pictures', 'files'], true);

  echo '<div class="field' . ($error !== '' ? ' bad' : '') . '" data-field="' . $name . '"' . ($isGroup ? ' role="group" aria-labelledby="' . $f . '-label"' : '') . '>';
  if ($type !== 'check') {
    echo ($isGroup ? '<span class="label" id="' . $f . '-label">' : '<label class="label" for="' . $f . '">') . h($label)
      . (!empty($def['required']) ? ' <em>kötelező</em>' : '') . ($isGroup ? '</span>' : '</label>');
  }
  // Tells form_read() that the form had this field, even if no row is left in it.
  if ($isGroup || $type === 'check') echo '<input type="hidden" name="' . $f . '" value="0">';
  $hint = isset($def['hint']) ? '<p class="hint" id="' . $f . '-hint">' . h($def['hint']) . '</p>' : '';
  if ($type !== 'check') echo $hint;

  switch ($type) {
    case 'check':
      echo '<label class="check"><input type="checkbox"' . $attrs . ' value="1"' . ($value ? ' checked' : '') . '> ' . h($label) . '</label>' . $hint;
      break;
    case 'line':
      $mode = ['link' => 'url', 'email' => 'email'][$def['is'] ?? ''] ?? 'text';
      echo '<input type="text" inputmode="' . $mode . '"' . $attrs . ' value="' . h($value) . '">';
      break;
    case 'date':
      echo '<input type="date"' . $attrs . ' value="' . h($value) . '">';
      break;
    case 'color':
      echo '<input type="text"' . $attrs . ' value="' . h($value) . '" placeholder="' . $def['default'] . '" data-color="' . $def['default'] . '" data-text="' . $def['text'] . '">';
      break;
    case 'text':
      echo '<textarea' . $attrs . ' rows="3">' . "\n" . h($value) . '</textarea>';
      break;
    case 'blocks':
      echo '<textarea' . $attrs . ' rows="10" data-blocks>' . "\n" . h(blocks_to_text($value)) . '</textarea>'
        . '<p class="hint">Minden sor új bekezdés. Jelek: <code>## alcím</code> <code>- felsorolás</code> <code>* kiemelt bekezdés</code> <code>**félkövér**</code> <code>[felirat](https://…)</code></p>';
      break;
    case 'cards':
      echo '<ul class="rows cards" data-rows="Még egy kártya">';
      foreach (array_merge($value, [['title' => '', 'text' => '']]) as $row) {
        echo '<li><input type="text" name="' . $f . '_title[]" value="' . h($row['title']) . '" placeholder="Cím" aria-label="Cím">'
          . '<textarea name="' . $f . '_text[]" rows="2" placeholder="Szöveg" aria-label="Szöveg">' . "\n" . h($row['text']) . '</textarea></li>';
      }
      echo '</ul>';
      break;
    case 'links':
      echo '<ul class="rows links" data-rows="Még egy sor">';
      foreach (array_merge($value, [['label' => '']]) as $row) {
        echo '<li><input type="text" name="' . $f . '_label[]" value="' . h($row['label']) . '" placeholder="Felirat" aria-label="Felirat">'
          . '<input type="text" inputmode="url" name="' . $f . '_href[]" value="' . h($row['href'] ?? '') . '" placeholder="https://…" aria-label="Webcím"></li>';
      }
      echo '</ul>';
      break;
    case 'image':
      if ($value !== '') {
        echo '<div class="picture"><img src="media/' . h($value) . '" alt="" loading="lazy">';
        if (empty($def['required'])) {
          echo '<label class="drop"><input type="checkbox" name="' . $f . '_remove" value="' . h($value) . '"' . (post_string($f . '_remove') === $value ? ' checked' : '') . '> Kép törlése</label>';
        }
        echo '</div>';
      }
      echo '<label class="pick"><span>' . ($value !== '' ? 'Másik kép választása' : 'Kép választása') . '</span>'
        . '<input type="file" name="' . $f . '_new" accept="' . implode(',', array_keys(CMS_IMAGE_TYPES)) . '" data-max="' . ($def['max'] ?? 1800) . '"></label>';
      break;
    case 'pictures':
      echo '<ul class="rows pictures" data-order>';
      foreach ($value as $row) {
        echo '<li><img src="media/' . h($row['image']) . '" alt="" loading="lazy"><input type="hidden" name="' . $f . '_image[]" value="' . h($row['image']) . '">'
          . '<input type="text" name="' . $f . '_alt[]" value="' . h($row['alt'] ?? '') . '" placeholder="Mi látszik a képen?" aria-label="A kép leírása">'
          . '<label class="drop"><input type="checkbox" name="' . $f . '_remove[]" value="' . h($row['image']) . '"' . (!empty($row['remove']) ? ' checked' : '') . '> Törlés</label></li>';
      }
      echo '</ul><label class="pick"><span>＋ Képek hozzáadása</span>'
        . '<input type="file" name="' . $f . '_new[]" multiple accept="' . implode(',', array_keys(CMS_IMAGE_TYPES)) . '" data-max="' . ($def['max'] ?? 1800) . '" data-text="' . $f . '_newalt[]"></label>';
      break;
    case 'files':
      echo '<ul class="rows files" data-order>';
      foreach ($value as $row) {
        echo '<li><a href="media/' . h($row['file']) . '" target="_blank" rel="noopener">PDF ↗</a><input type="hidden" name="' . $f . '_file[]" value="' . h($row['file']) . '">'
          . '<input type="text" name="' . $f . '_label[]" value="' . h($row['label'] ?? '') . '" placeholder="A dokumentum neve" aria-label="A dokumentum neve">'
          . '<label class="drop"><input type="checkbox" name="' . $f . '_remove[]" value="' . h($row['file']) . '"' . (!empty($row['remove']) ? ' checked' : '') . '> Törlés</label></li>';
      }
      echo '</ul><label class="pick"><span>＋ PDF hozzáadása</span>'
        . '<input type="file" name="' . $f . '_new[]" multiple accept="application/pdf" data-text="' . $f . '_newlabel[]"></label>';
      break;
  }
  if ($error !== '') echo '<p class="problem" role="alert">' . h($error) . '</p>';
  echo '</div>';
}
