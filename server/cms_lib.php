<?php
// Engine of the Meseliget flat-file CMS: configuration, sign-in, the content
// (reading, saving, history), uploads, and turning a submitted form into the
// content cms_schema.php describes. The pages themselves are in cms.php.
//
// No database: media/manifest.json is the content and the files it names live
// next to it in media/. One admin user, whose bcrypt hash is kept in a config
// file (ideally outside the web root). Must keep running on PHP 7.4.

require_once __DIR__ . '/cms_schema.php';

// What may be uploaded: real content type => the extension it is stored under.
const CMS_IMAGE_TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
const CMS_DOC_TYPES = ['application/pdf' => 'pdf'];
const CMS_MAX_IMAGE = 15728640; // 15 MB
const CMS_MAX_DOC = 26214400;   // 25 MB

// Tells the site that the manifest holds everything it shows. Raise it, here and in
// src/lib/content.ts, together with adding something new to seed/content.json.
const CMS_CONTENT_VERSION = 2;

const CMS_CONFIG_NAME = 'meseliget-cms-config.php';
const CMS_HISTORY_NAME = 'meseliget-cms-history';
const CMS_HISTORY_KEEP = 50; // earlier versions kept

// The repository that copies the content (.github/workflows/sync-content.yml).
const CMS_REPO = 'CaedesAeterna/meseliget_site';

// A problem the editor can do something about; its message is shown to them.
class CmsError extends RuntimeException {}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

// Candidate locations for the config file, most-preferred first. The parent of
// the web root is best (not web-accessible); an in-root config.php is the
// fallback. Override with the MESELIGET_CMS_CONFIG env var.
function cms_config_candidates(): array {
  $c = [];
  if (getenv('MESELIGET_CMS_CONFIG')) $c[] = getenv('MESELIGET_CMS_CONFIG');
  $c[] = dirname(__DIR__) . '/' . CMS_CONFIG_NAME; // outside the docroot
  $c[] = __DIR__ . '/config.php';                  // inside the docroot (fallback)
  return $c;
}

// The config file in use, or null if the CMS has not been set up yet.
function cms_config_path(): ?string {
  foreach (cms_config_candidates() as $path) {
    if (!is_file($path)) continue;
    $cfg = include $path;
    if (is_array($cfg) && !empty($cfg['user']) && !empty($cfg['hash'])) return $path;
  }
  return null;
}

function cms_config(): ?array {
  $path = cms_config_path();
  return $path === null ? null : include $path;
}

function cms_config_source(array $cfg): string {
  return "<?php\nreturn " . var_export($cfg, true) . ";\n";
}

// Write a config file so that it is either the old one or the complete new one.
function cms_config_write(string $path, array $cfg): bool {
  $tmp = $path . '.tmp';
  if (@file_put_contents($tmp, cms_config_source($cfg)) === false) return false;
  @chmod($tmp, 0600);
  if (!@rename($tmp, $path)) {
    @unlink($tmp);
    return false;
  }
  if (function_exists('opcache_invalidate')) @opcache_invalidate($path, true);
  return true;
}

// Absolute path to the media directory (where files + manifest.json live).
function cms_media_dir(): string {
  $cfg = cms_config();
  return rtrim($cfg['media'] ?? (__DIR__ . '/media'), '/');
}

function cms_manifest_path(): string {
  return cms_media_dir() . '/manifest.json';
}

// ---------------------------------------------------------------------------
// Session / auth / CSRF
// ---------------------------------------------------------------------------

function cms_boot(): void {
  $cfg = cms_config();
  session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => !empty($_SERVER['HTTPS']),
    'httponly' => true,
    'samesite' => 'Lax',
  ]);
  session_name($cfg['session_name'] ?? 'meseliget_cms');
  session_start();
  if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

// Ties a session to the current name and password, so changing either signs out
// every other browser.
function cms_auth_mark(array $cfg): string {
  return hash('sha256', $cfg['user'] . "\n" . $cfg['hash']);
}

function cms_is_logged_in(): bool {
  $cfg = cms_config();
  return $cfg !== null && hash_equals(cms_auth_mark($cfg), (string) ($_SESSION['auth'] ?? ''));
}

function cms_login(string $user, string $pass): bool {
  $cfg = cms_config();
  if (!$cfg) return false;
  // Always run password_verify (no short-circuit) to avoid user enumeration.
  $userOk = hash_equals($cfg['user'], $user);
  $passOk = password_verify($pass, $cfg['hash']);
  if (!$userOk || !$passOk) return false;
  session_regenerate_id(true);
  $_SESSION['auth'] = cms_auth_mark($cfg);
  $_SESSION['csrf'] = bin2hex(random_bytes(32));
  return true;
}

function cms_logout(): void {
  $_SESSION = [];
  session_destroy();
}

function csrf_ok(): bool {
  $sent = post_string('csrf');
  return $sent !== '' && !empty($_SESSION['csrf']) && hash_equals($_SESSION['csrf'], $sent);
}

function csrf_field(): string {
  return '<input type="hidden" name="csrf" value="' . h($_SESSION['csrf'] ?? '') . '">';
}

function h(string $s): string {
  return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// A message for the next page; $href adds a "see it on the site" link to it.
function flash_set(string $msg, string $type = 'ok', string $href = ''): void {
  $_SESSION['flash'] = ['msg' => $msg, 'type' => $type, 'href' => $href];
}

function flash_get(): ?array {
  $f = $_SESSION['flash'] ?? null;
  unset($_SESSION['flash']);
  return $f;
}

// Redirect back to the CMS (Post/Redirect/Get) and stop.
function cms_redirect(string $query = ''): void {
  $self = strtok($_SERVER['REQUEST_URI'], '?');
  header('Location: ' . $self . ($query ? ('?' . $query) : ''));
  exit;
}

// ---------------------------------------------------------------------------
// Content: reading and saving
// ---------------------------------------------------------------------------

// One change at a time: everything that reads, changes and saves the content
// holds this lock until the request ends.
function cms_lock(): void {
  static $handle = null;
  if ($handle) return;
  $handle = @fopen(cms_media_dir() . '/.lock', 'c') ?: null;
  if (!$handle || !flock($handle, LOCK_EX)) {
    $handle = null;
    throw new CmsError('A szerver nem tud írni a media mappába, ezért nem lehet menteni. Szólj a fejlesztőnek.');
  }
}

// The manifest, or [] when there is none yet. A damaged file stops everything:
// treating it as empty would let the next save wipe the site.
function manifest_load(): array {
  $path = cms_manifest_path();
  if (!is_file($path)) return [];
  $m = json_decode((string) file_get_contents($path), true);
  if (!is_array($m)) {
    throw new CmsError('A tartalom fájlja (media/manifest.json) sérült, ezért most nem lehet szerkeszteni. Az Előzmények között egy korábbi mentés visszaállítható.');
  }
  return $m;
}

// Every file a piece of content names.
function files_in(array $node): array {
  $out = [];
  foreach ($node as $key => $value) {
    if (is_array($value)) {
      $out = array_merge($out, files_in($value));
    } elseif (in_array($key, ['image', 'cover', 'file'], true) && is_string($value) && $value !== '') {
      $out[] = $value;
    }
  }
  return array_values(array_unique($out));
}

// Make $new the live content: write it, note it in the history as $what, and
// take the files nothing refers to any more off the site.
function manifest_commit(array $old, array $new, string $what): void {
  unset($new['version'], $new['updatedAt']);
  $new = ['version' => manifest_is_complete($new) ? CMS_CONTENT_VERSION : 1, 'updatedAt' => gmdate('c')] + $new;
  $json = json_encode(
    $new,
    JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE
  );
  if ($json === false) {
    throw new CmsError('A tartalmat nem sikerült elmenteni (' . json_last_error_msg() . '). Semmi nem változott.');
  }
  // Temp file + rename: a visitor gets the old content or the new, never half.
  $path = cms_manifest_path();
  $tmp = $path . '.tmp';
  if (@file_put_contents($tmp, $json . "\n") !== strlen($json) + 1 || !@rename($tmp, $path)) {
    @unlink($tmp);
    throw new CmsError('A szerver nem tudta kiírni a tartalmat (betelt a tárhely, vagy nem írható a media mappa). Semmi nem változott.');
  }
  history_add($new, $what);
  foreach (array_diff(files_in($old), files_in($new)) as $rel) media_retire($rel);
  history_prune(CMS_HISTORY_KEEP);
}

// ---------------------------------------------------------------------------
// The seed: what the site shows until it is edited here
// ---------------------------------------------------------------------------

function field_empty(string $type) {
  if ($type === 'check') return false;
  return in_array($type, ['blocks', 'cards', 'links', 'pictures', 'files'], true) ? [] : '';
}

// Does the manifest hold everything the CMS can edit?
function manifest_is_complete(array $m): bool {
  foreach (CMS_LISTS as $list => $_) {
    if (!isset($m[$list])) return false;
  }
  foreach (CMS_PAGES as $page => $def) {
    foreach ($def['fields'] as $name => $field) {
      if (!array_key_exists($name, !empty($field['root']) ? $m : ($m['site'][$page] ?? []))) return false;
    }
  }
  return true;
}

// The content, complete. The site takes whatever the manifest does not hold from
// seed/content.json; before anything can be edited that has to be copied over,
// pictures included, or saving one project would make the others disappear.
// Happens once, and again only when an update brings something new to edit.
function cms_content(): array {
  $m = manifest_load();
  if (manifest_is_complete($m)) return $m;

  cms_lock();
  $m = manifest_load(); // another request may just have done it
  $seedDir = __DIR__ . '/seed';
  $seed = json_decode((string) @file_get_contents($seedDir . '/content.json'), true);
  if (!is_array($seed)) {
    throw new CmsError('Hiányzik a seed/content.json a szerverről, ezért nem lehet szerkeszteni: az oldalt újra fel kell tölteni (deploy).');
  }
  $new = $m;
  foreach (CMS_LISTS as $list => $_) {
    if (!isset($new[$list])) $new[$list] = $seed[$list] ?? [];
  }
  foreach (CMS_PAGES as $page => $def) {
    foreach ($def['fields'] as $name => $field) {
      if (!empty($field['root'])) {
        if (!isset($new[$name])) $new[$name] = $seed[$name] ?? field_empty($field[0]);
      } elseif (!array_key_exists($name, $new['site'][$page] ?? [])) {
        $new['site'][$page][$name] = $seed['site'][$page][$name] ?? field_empty($field[0]);
      }
    }
  }
  foreach (array_diff(files_in($new), files_in($m)) as $rel) {
    $to = cms_media_abs($rel);
    if ($to === null || is_file($to)) continue;
    media_make_dir($rel);
    if (!@copy($seedDir . '/' . $rel, $to)) throw new CmsError('Nem sikerült átmásolni egy képet: ' . $rel);
  }
  manifest_commit($m, $new, 'Az oldal eddigi tartalmának átvétele');
  return manifest_load();
}

// ---------------------------------------------------------------------------
// Pages and items inside the content
// ---------------------------------------------------------------------------

function page_values(array $m, string $page): array {
  $out = [];
  foreach (CMS_PAGES[$page]['fields'] as $name => $field) {
    $out[$name] = (!empty($field['root']) ? $m[$name] : ($m['site'][$page][$name] ?? null)) ?? field_empty($field[0]);
  }
  return $out;
}

function page_store(array $m, string $page, array $values): array {
  foreach (CMS_PAGES[$page]['fields'] as $name => $field) {
    if (!empty($field['root'])) $m[$name] = $values[$name];
    else $m['site'][$page][$name] = $values[$name];
  }
  return $m;
}

function item_fields(string $list): array {
  return CMS_LISTS[$list]['fields'] + CMS_ITEM_FIELDS;
}

function item_index(array $items, string $id): ?int {
  foreach ($items as $i => $item) {
    if (($item['id'] ?? '') === $id) return $i;
  }
  return null;
}

// An item as it is stored: its id first, and no empty fields.
function item_store(array $old, array $values): array {
  $item = array_merge($old, $values);
  return array_filter($item, function ($v) {
    return $v !== '' && $v !== [] && $v !== false && $v !== null;
  });
}

// The id is the item's address on the site and the name of its folder, so it is
// made once, from the first title, and never changes.
function item_new_id(array $items, string $name, string $fallback): string {
  $base = cms_slug($name) ?: cms_slug($fallback);
  $id = $base;
  for ($n = 2; item_index($items, $id) !== null; $n++) $id = $base . '-' . $n;
  return $id;
}

// The order the CMS shows a list in: by hand, or by date with the newest first.
function items_sorted(string $list, array $items): array {
  $by = CMS_LISTS[$list]['sort'] ?? null;
  if ($by !== null) {
    usort($items, function ($a, $b) use ($by) {
      return strcmp($b[$by] ?? '', $a[$by] ?? '');
    });
  }
  return $items;
}

// Changes when the content does: a form sends back the mark it was drawn from,
// which shows when someone else has saved in the meantime.
function content_mark(array $values): string {
  return substr(hash('sha256', (string) json_encode($values)), 0, 16);
}

// ---------------------------------------------------------------------------
// History: earlier versions, and the files they need
// ---------------------------------------------------------------------------

// <dir>/versions/*.json holds the saved versions, <dir>/files/ what was taken off
// the site. It lies outside the web root, so a removed picture stops being public
// at once. Null when there is no such place; the CMS then keeps no history and
// deletes removed files for good.
function cms_history_dir(): ?string {
  $cfg = cms_config();
  $dir = $cfg['history'] ?? null;
  if ($dir === null) {
    $above = dirname(__DIR__);
    // A parent that is itself a website (docroot inside another docroot) is public.
    foreach (['index.php', 'index.html', 'index.htm', 'wp-config.php'] as $sign) {
      if (@is_file($above . '/' . $sign)) return null;
    }
    $dir = $above . '/' . CMS_HISTORY_NAME;
  }
  if (!@is_dir($dir . '/versions') && @mkdir($dir . '/versions', 0700, true)) {
    @file_put_contents($dir . '/.htaccess', "Require all denied\n"); // in case it is served after all
  }
  return @is_writable($dir . '/versions') ? $dir : null;
}

// Names of the saved versions, newest first.
function history_names(): array {
  $dir = cms_history_dir();
  if ($dir === null) return [];
  $names = array_filter(scandir($dir . '/versions', SCANDIR_SORT_DESCENDING) ?: [], function ($n) {
    return preg_match('/^\d{8}-\d{6}-\d{6}\.json$/', $n) === 1;
  });
  return array_values($names);
}

// When the content was saved, oldest first, as far back as the history goes.
function history_times(): array {
  return array_reverse(preg_replace('/^(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d).*/', '$1-$2-$3T$4:$5:$6+00:00', history_names()));
}

// One saved version: ['at' => time, 'what' => description, 'manifest' => content].
function history_read(string $name): ?array {
  if (!in_array($name, history_names(), true)) return null;
  $v = json_decode((string) file_get_contents(cms_history_dir() . '/versions/' . $name), true);
  return is_array($v) && is_array($v['manifest'] ?? null) ? $v : null;
}

function history_add(array $manifest, string $what): void {
  $dir = cms_history_dir();
  if ($dir === null) return;
  // Moving an item five places is five saves; only the last is worth a line.
  $last = history_names()[0] ?? null;
  if ($last !== null && substr($what, -9) === ': sorrend' && (history_read($last)['what'] ?? '') === $what) {
    @unlink($dir . '/versions/' . $last);
  }
  $now = DateTime::createFromFormat('U.u', sprintf('%.6F', microtime(true)));
  $name = $now->format('Ymd-His-u') . '.json';
  $json = json_encode(
    ['at' => gmdate('c'), 'what' => $what, 'manifest' => $manifest],
    JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE
  );
  // The content is saved by now; a full disk here only costs the way back.
  if (@file_put_contents($dir . '/versions/' . $name, $json) === false) {
    error_log('Meseliget CMS: could not write history version ' . $name);
  }
}

// Keep the newest $keep versions; for each older one remove the version and
// those of its files that no kept version names.
function history_prune(int $keep): void {
  $names = history_names();
  $drop = array_slice($names, $keep);
  if (!$drop) return;
  $needed = [];
  foreach (array_slice($names, 0, $keep) as $name) {
    $v = history_read($name);
    if ($v === null) return; // unreadable: don't guess what it needs
    $needed += array_flip(files_in($v['manifest']));
  }
  $dir = cms_history_dir();
  foreach ($drop as $name) {
    $v = history_read($name);
    foreach ($v === null ? [] : files_in($v['manifest']) as $rel) {
      if (isset($needed[$rel]) || cms_media_abs($rel) === null) continue;
      if (@unlink($dir . '/files/' . $rel)) remove_empty_dirs($dir . '/files', dirname($rel));
    }
    @unlink($dir . '/versions/' . $name);
  }
}

// Go back to a saved version. It becomes a new entry itself, so this can be
// undone too.
function history_restore(string $name): void {
  $v = history_read($name);
  if ($v === null) throw new CmsError('Ez a mentés már nincs meg.');
  try {
    $old = manifest_load();
  } catch (CmsError $e) {
    $old = []; // damaged: this is what the history is for
  }
  $back = [];
  foreach (files_in($v['manifest']) as $rel) {
    $to = cms_media_abs($rel);
    $from = cms_history_dir() . '/files/' . $rel;
    if ($to === null || is_file($to) || !is_file($from)) continue;
    media_make_dir($rel);
    if (@rename($from, $to)) $back[] = $rel;
  }
  try {
    manifest_commit($old, $v['manifest'], 'Visszaállítva: ' . cms_when($v['at']) . ' (' . $v['what'] . ')');
  } catch (CmsError $e) {
    foreach ($back as $rel) media_retire($rel);
    throw $e;
  }
}

// ---------------------------------------------------------------------------
// Files under media/
// ---------------------------------------------------------------------------

// Absolute path of a file the content names. Null for anything that could not be
// an uploaded picture or document, so no path from a form or from the manifest
// can reach beyond those.
function cms_media_abs(string $rel): ?string {
  if (preg_match('#^[A-Za-z0-9_-][A-Za-z0-9._-]*(/[A-Za-z0-9_-][A-Za-z0-9._-]*)+\.(jpe?g|png|webp|pdf)$#i', $rel) !== 1) return null;
  if (strpos($rel, '..') !== false) return null;
  return cms_media_dir() . '/' . $rel;
}

function media_make_dir(string $rel): void {
  $dir = dirname(cms_media_dir() . '/' . $rel);
  if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
    throw new CmsError('A szerver nem tud mappát létrehozni a media mappában. Szólj a fejlesztőnek.');
  }
}

// Remove $rel and its parents inside $root as far as they are empty; rmdir
// refuses a folder with anything in it.
function remove_empty_dirs(string $root, string $rel): void {
  while ($rel !== '' && $rel !== '.' && @rmdir($root . '/' . $rel)) $rel = dirname($rel);
}

// Take a file off the site: into the history if there is one, else delete it.
function media_retire(string $rel): void {
  $abs = cms_media_abs($rel);
  if ($abs === null || !is_file($abs)) return;
  $dir = cms_history_dir();
  $moved = false;
  if ($dir !== null) {
    $to = $dir . '/files/' . $rel;
    if (!is_dir(dirname($to))) @mkdir(dirname($to), 0700, true);
    $moved = @rename($abs, $to);
  }
  if (!$moved) @unlink($abs);
  remove_empty_dirs(cms_media_dir(), dirname($rel));
}

// Remove uploads again whose save did not go through.
function media_discard(array $rels): void {
  foreach ($rels as $rel) {
    @unlink(cms_media_dir() . '/' . $rel);
    remove_empty_dirs(cms_media_dir(), dirname($rel));
  }
}

function cms_slug(string $s): string {
  $map = [
    'á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o','ú'=>'u','ü'=>'u','ű'=>'u',
    'Á'=>'a','É'=>'e','Í'=>'i','Ó'=>'o','Ö'=>'o','Ő'=>'o','Ú'=>'u','Ü'=>'u','Ű'=>'u',
    'ä'=>'a','Ä'=>'a','ă'=>'a','Ă'=>'a','â'=>'a','Â'=>'a','î'=>'i','Î'=>'i','ß'=>'ss',
    'ș'=>'s','Ș'=>'s','ş'=>'s','ț'=>'t','Ț'=>'t','ţ'=>'t','č'=>'c','Č'=>'c','š'=>'s',
    'Š'=>'s','ž'=>'z','Ž'=>'z','ł'=>'l','Ł'=>'l','ą'=>'a','ć'=>'c','ę'=>'e','ń'=>'n',
    'ś'=>'s','ź'=>'z','ż'=>'z',
  ];
  $s = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(strtr($s, $map))), '-');
  if (strlen($s) <= 60) return $s;
  // Long titles: end on a whole word.
  $cut = substr($s, 0, 61);
  $dash = strrpos($cut, '-');
  return $dash > 20 ? substr($cut, 0, $dash) : substr($s, 0, 60);
}

// The uploads of a file field as a plain list, empty slots left out but counted:
// [position => one file].
function uploads_of(string $field): array {
  $f = $_FILES[$field] ?? null;
  if (!$f) return [];
  $out = [];
  foreach ((array) $f['error'] as $i => $error) {
    if ($error === UPLOAD_ERR_NO_FILE) continue;
    $out[$i] = [
      'name' => clean_line((string) ((array) $f['name'])[$i]),
      'tmp' => ((array) $f['tmp_name'])[$i],
      'error' => $error,
      'size' => ((array) $f['size'])[$i],
    ];
  }
  return $out;
}

// Look at an upload without touching it: the extension to store it under, or a
// CmsError saying what is wrong. The type comes from the content, never the name.
function upload_check(array $file, array $types, int $max): string {
  $name = '„' . $file['name'] . '”: ';
  if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE || $file['size'] > $max) {
    $limit = min($max, ini_bytes('upload_max_filesize'));
    throw new CmsError($name . 'túl nagy fájl, legfeljebb ' . floor($limit / 1048576) . ' MB lehet.');
  }
  if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] <= 0) {
    throw new CmsError($name . 'nem érkezett meg rendben, próbáld újra (hibakód: ' . $file['error'] . ').');
  }
  $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp']) ?: '';
  if (!isset($types[$mime])) {
    throw new CmsError($name . ($types === CMS_DOC_TYPES
      ? 'csak PDF tölthető fel.'
      : 'csak JPG, PNG vagy WebP kép tölthető fel.'));
  }
  if ($types === CMS_IMAGE_TYPES && !@getimagesize($file['tmp'])) {
    throw new CmsError($name . 'a kép sérült, nem lehet megnyitni.');
  }
  return $types[$mime];
}

// Save an upload as media/<base>-<random>.<ext> and return its path. A name is
// never used twice: the host lets browsers keep files for a year.
function upload_store(array $file, string $ext, string $base): string {
  do {
    $rel = $base . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
    $abs = cms_media_abs($rel);
    if ($abs === null) throw new CmsError('Hibás fájlnév: ' . $rel);
  } while (is_file($abs));
  media_make_dir($rel);
  if (!move_uploaded_file($file['tmp'], $abs)) {
    throw new CmsError('A szerver nem tudta elmenteni a feltöltött fájlt („' . $file['name'] . '”).');
  }
  @chmod($abs, 0644);
  return $rel;
}

// A php.ini size such as "64M" in bytes; no limit counts as very large.
function ini_bytes(string $key): int {
  $v = trim((string) ini_get($key));
  $n = (int) $v;
  switch (strtolower(substr($v, -1))) {
    case 'g': $n *= 1024; // fall through
    case 'm': $n *= 1024; // fall through
    case 'k': $n *= 1024;
  }
  return $n > 0 ? $n : PHP_INT_MAX;
}

// ---------------------------------------------------------------------------
// Text: a small line-based syntax <-> blocks
//   "## heading"    -> { h }
//   "- bullet"      -> item of a { list }
//   "* lead para"   -> { lead }
//   "-- signature"  -> { sig }
//   anything else   -> plain paragraph string; every line is its own block
// **bold** and [label](address) stay in the text; the site turns them into HTML.
// ---------------------------------------------------------------------------

function blocks_to_text(array $blocks): string {
  $parts = [];
  foreach ($blocks as $b) {
    if (is_string($b)) $parts[] = $b;
    elseif (isset($b['lead'])) $parts[] = '* ' . $b['lead'];
    elseif (isset($b['h'])) $parts[] = '## ' . $b['h'];
    elseif (isset($b['sig'])) $parts[] = '-- ' . $b['sig'];
    elseif (isset($b['list'])) $parts[] = '- ' . implode("\n- ", $b['list']);
  }
  return implode("\n\n", $parts);
}

function text_to_blocks(string $text): array {
  $blocks = [];
  $list = [];
  $kinds = ['## ' => 'h', '-- ' => 'sig', '* ' => 'lead', '- ' => 'list', '• ' => 'list'];
  foreach (explode("\n", $text . "\n") as $line) { // the extra line closes a list at the end
    $line = trim($line);
    $kind = $line === '' ? null : 'p';
    foreach ($kinds as $mark => $k) {
      if (strncmp($line, $mark, strlen($mark)) !== 0) continue;
      $kind = $k;
      $line = trim(substr($line, strlen($mark)));
      break;
    }
    if ($kind === 'list') {
      if ($line !== '') $list[] = $line;
      continue;
    }
    if ($list) $blocks[] = ['list' => $list];
    $list = [];
    if ($kind !== null && $line !== '') $blocks[] = $kind === 'p' ? $line : [$kind => $line];
  }
  return $blocks;
}

// ---------------------------------------------------------------------------
// Reading a submitted form
// ---------------------------------------------------------------------------

// Text from a form as valid UTF-8 with "\n" line ends and no control characters.
function clean_text(string $s): string {
  $s = htmlspecialchars_decode(htmlspecialchars($s, ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8'), ENT_NOQUOTES);
  $s = str_replace(["\r\n", "\r"], "\n", $s);
  return trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $s));
}

function clean_line(string $s): string {
  return preg_replace('/[ \t\n]+/', ' ', clean_text($s));
}

function post_string(string $name): string {
  $v = $_POST[$name] ?? '';
  return is_string($v) ? clean_text($v) : '';
}

function post_list(string $name): array {
  $v = $_POST[$name] ?? [];
  return is_array($v) ? array_map('clean_line', array_filter($v, 'is_string')) : [];
}

// What someone typed as a link, as an address: https://, mailto: or tel: is added
// where it is obviously meant, and a page of this site becomes "#/page", so it
// survives a change of domain. '' for anything a visitor should not be sent to.
function cms_href(string $s): string {
  if (preg_match('~^(tel:)?(\+?[0-9][0-9 ()/-]{5,})$~i', $s, $m)) return 'tel:' . preg_replace('/[^+0-9]/', '', $m[2]);
  if ($s === '' || preg_match('/[\s<>"`\\\\]/', $s)) return '';
  $here = ($_SERVER['HTTP_HOST'] ?? '') . rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/'), '/');
  $s = preg_replace('~^https?://' . preg_quote($here, '~') . '/(index\.html)?(?=#/)~i', '', $s);
  if (preg_match('~^#/[\w/-]*$~', $s)) return $s;
  if (preg_match('~^https?://[^/?#@]+\.[^/?#@.]{2,}([/?#]|$)~i', $s)) return $s;
  if (preg_match('~^(mailto:)?([^@:/?]+@[^@:/?]+\.[^@:/?.]{2,})$~i', $s, $m)) return 'mailto:' . $m[2];
  if (preg_match('~^[^/?#@:.]+(\.[^/?#@:.]+)*\.[^/?#@:.\d]{2,}([/?#]|$)~', $s)) return 'https://' . $s;
  return '';
}

function cms_hex_color(string $v): string {
  $v = strtolower($v);
  if (preg_match('/^#?([0-9a-f]{6})$/', $v, $m)) return '#' . $m[1];
  if (preg_match('/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/', $v, $m)) {
    return '#' . $m[1] . $m[1] . $m[2] . $m[2] . $m[3] . $m[3];
  }
  return '';
}

// Read the form of $fields. Returns [values, errors by field].
//
// $stored === null is a dry run: nothing is written, and the values are what the
// form should show again (rows marked for removal still in it). Otherwise the
// uploads are saved under media/$dir/ and their paths added to $stored.
function form_read(array $fields, array $old, string $dir, ?array &$stored): array {
  $values = [];
  $errors = [];
  foreach ($fields as $name => $def) {
    $was = $old[$name] ?? field_empty($def[0]);
    // A form without this field (from before an update) must not clear it.
    if (!isset($_POST['f_' . $name])) {
      $values[$name] = $was;
      continue;
    }
    $error = '';
    $values[$name] = field_read($name, $def, $was, $def['dir'] ?? $dir, $stored, $error);
    $isEmpty = $values[$name] === field_empty($def[0]);
    if ($error === '' && !empty($def['required']) && $isEmpty && !uploads_of('f_' . $name . '_new')) {
      $error = $def[0] === 'image' ? 'Válassz egy képet.' : 'Ezt ki kell tölteni.';
    }
    if ($error !== '') $errors[$name] = $error;
  }
  return [$values, $errors];
}

function field_read(string $name, array $def, $was, string $dir, ?array &$stored, string &$error) {
  $f = 'f_' . $name;
  $dry = $stored === null;
  switch ($def[0]) {
    case 'check':
      return post_string($f) === '1';

    case 'text':
      return post_string($f);

    case 'blocks':
      return text_to_blocks(post_string($f));

    case 'line':
      $v = clean_line(post_string($f));
      $is = $def['is'] ?? '';
      if ($v !== '' && $is === 'link') {
        $href = cms_href($v);
        if ($href === '') $error = 'Ez nem webcím. Másold ide a böngésző címsorából, például: https://www.valami.hu/';
        else return $href;
      }
      if ($v !== '' && $is === 'email' && !filter_var($v, FILTER_VALIDATE_EMAIL)) $error = 'Ez nem e-mail-cím.';
      return $v;

    case 'date':
      $v = clean_line(post_string($f));
      if ($v !== '' && (!preg_match('/^(\d{4})-(\d\d)-(\d\d)$/', $v, $d) || !checkdate((int) $d[2], (int) $d[3], (int) $d[1]))) {
        $error = 'Ilyen nap nincs. A forma: 2026-05-31.';
      }
      return $v;

    case 'color':
      $v = clean_line(post_string($f));
      $hex = cms_hex_color($v);
      if ($v !== '' && $hex === '') $error = 'Ez nem színkód. A forma: #a2e2e5.';
      return $hex !== '' ? $hex : $v;

    case 'cards':
      $rows = [];
      $texts = post_list($f . '_text');
      foreach (post_list($f . '_title') as $i => $title) {
        $text = $texts[$i] ?? '';
        if ($title !== '' || $text !== '') $rows[] = ['title' => $title, 'text' => $text];
      }
      return $rows;

    case 'links':
      $rows = [];
      $labels = post_list($f . '_label');
      foreach (post_list($f . '_href') as $i => $typed) {
        $label = $labels[$i] ?? '';
        if ($typed === '' && $label === '') continue;
        $href = cms_href($typed);
        if ($typed !== '' && $href === '') $error = '„' . $typed . '” nem webcím. Másold ide a böngésző címsorából.';
        if ($label === '') $label = preg_replace('~^(https?://(www\.)?|mailto:|tel:)|/$~', '', $href ?: $typed);
        $rows[] = ['label' => $label] + ($typed === '' ? [] : ['href' => $href ?: $typed]);
      }
      return $rows;

    case 'image':
      $new = uploads_of($f . '_new');
      if ($new) {
        $path = field_upload(reset($new), CMS_IMAGE_TYPES, CMS_MAX_IMAGE, $dir . '/' . basename($dir), $stored, $error);
        if ($path !== null) return $path;
      }
      $remove = $was !== '' && post_string($f . '_remove') === $was && empty($def['required']);
      return $remove && !$dry ? '' : $was;

    case 'pictures':
      $rows = rows_kept($f, 'image', 'alt', $was, $dry);
      $alts = post_list($f . '_newalt');
      foreach (uploads_of($f . '_new') as $i => $file) {
        $path = field_upload($file, CMS_IMAGE_TYPES, CMS_MAX_IMAGE, $dir . '/' . basename($dir), $stored, $error);
        if ($path !== null) $rows[] = ['image' => $path, 'alt' => $alts[$i] ?? ''];
      }
      return $rows;

    case 'files':
      $rows = rows_kept($f, 'file', 'label', $was, $dry);
      $labels = post_list($f . '_newlabel');
      foreach (uploads_of($f . '_new') as $i => $file) {
        $label = ($labels[$i] ?? '') ?: clean_line(str_replace('_', ' ', preg_replace('/\.pdf$/i', '', $file['name'])));
        $path = field_upload($file, CMS_DOC_TYPES, CMS_MAX_DOC, $dir . '/' . (cms_slug($label) ?: 'dokumentum'), $stored, $error);
        if ($path !== null) $rows[] = ['file' => $path, 'label' => $label, 'size' => $file['size']];
      }
      return $rows;
  }
  throw new LogicException('Unknown field type: ' . $def[0]);
}

// Check one upload and, unless this is a dry run, save it. Null when there is no
// path to store.
function field_upload(array $file, array $types, int $max, string $base, ?array &$stored, string &$error): ?string {
  try {
    $ext = upload_check($file, $types, $max);
    if ($stored === null) return null;
    $rel = upload_store($file, $ext, $base);
    $stored[] = $rel;
    return $rel;
  } catch (CmsError $e) {
    $error = $e->getMessage();
    return null;
  }
}

// The rows of a pictures or files field after the form's order, texts and
// removals. Only what the field already held is accepted. A row the form did not
// know about (added meanwhile in another window) stays, at the end.
function rows_kept(string $f, string $fileKey, string $textKey, array $was, bool $dry): array {
  $known = array_column($was, null, $fileKey);
  $texts = post_list($f . '_' . $textKey);
  $remove = array_flip(post_list($f . '_remove'));
  $rows = [];
  foreach (post_list($f . '_' . $fileKey) as $i => $path) {
    if (!isset($known[$path])) continue;
    $row = $known[$path];
    unset($known[$path]);
    $row[$textKey] = $texts[$i] ?? '';
    if ($textKey === 'label' && $row['label'] === '') $row['label'] = basename($path);
    if (isset($remove[$path])) $row['remove'] = true;
    if ($dry || empty($row['remove'])) $rows[] = $row;
  }
  return array_merge($rows, array_values($known));
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

const CMS_MONTHS = [
  1 => 'január', 'február', 'március', 'április', 'május', 'június', 'július',
  'augusztus', 'szeptember', 'október', 'november', 'december',
];

// "2026-05-31" -> "2026. május 31."
function cms_day(string $ymd): string {
  if (!preg_match('/^(\d{4})-(\d\d)-(\d\d)/', $ymd, $d)) return $ymd;
  return $d[1] . '. ' . (CMS_MONTHS[(int) $d[2]] ?? $d[2]) . ' ' . (int) $d[3] . '.';
}

// A stored UTC time in Hungarian local time.
function cms_when(string $iso): string {
  try {
    $t = new DateTime($iso);
  } catch (Exception $e) {
    return $iso;
  }
  $t->setTimezone(new DateTimeZone('Europe/Budapest'));
  return cms_day($t->format('Y-m-d')) . ' ' . $t->format('H:i');
}
