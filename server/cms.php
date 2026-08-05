<?php
// Meseliget CMS — a single auth-protected endpoint that manages the site's
// editable content (the homepage hero slider and the book catalogue) by editing
// files on disk and media/manifest.json. No database. See README-cms.md.
// Ported from the ECA CMS: identical auth/CSRF/setup/upload machinery.
require __DIR__ . '/cms_lib.php';

const MAX_IMG = 15728640; // 15 MB
const CONFIG_BASENAME = 'meseliget-cms-config.php';

cms_boot();
$configured = cms_config() !== null;
$do = $_POST['do'] ?? '';
$isPost = $_SERVER['REQUEST_METHOD'] === 'POST';

// ---------------------------------------------------------------------------
// First-run setup (only reachable while no config exists)
// ---------------------------------------------------------------------------
if (!$configured) {
  $setupError = null;
  $manualConfig = null;
  if ($isPost && $do === 'setup') {
    $user = trim($_POST['user'] ?? '');
    $pw = (string) ($_POST['password'] ?? '');
    $pw2 = (string) ($_POST['password2'] ?? '');
    if ($user === '' || strlen($pw) < 8) {
      $setupError = 'Pick a username and a password of at least 8 characters.';
    } elseif ($pw !== $pw2) {
      $setupError = 'The two passwords do not match.';
    } else {
      $hash = password_hash($pw, PASSWORD_DEFAULT);
      $body = "<?php\nreturn " . var_export(['user' => $user, 'hash' => $hash], true) . ";\n";
      $outside = dirname(__DIR__) . '/' . CONFIG_BASENAME;
      $inside = __DIR__ . '/config.php';
      $target = is_writable(dirname($outside)) ? $outside : $inside;
      if (@file_put_contents($target, $body) !== false) {
        @chmod($target, 0600);
        flash_set('Admin account created. Please log in.');
        cms_redirect();
      } else {
        $manualConfig = $body; // could not write — show it to paste manually
        $setupError = 'Could not write the config file automatically.';
      }
    }
  }
  render_head('Meseliget CMS — setup');
  echo '<h1>Set up the Meseliget CMS</h1>';
  echo '<p class="muted">This runs once. It creates the single admin account. Do it immediately after upload.</p>';
  if ($setupError) echo '<p class="flash err">' . h($setupError) . '</p>';
  if ($manualConfig) {
    echo '<p>Create a file named <code>' . CONFIG_BASENAME . '</code> in the folder <em>above</em> your web root (or <code>config.php</code> next to this file) with:</p>';
    echo '<pre>' . h($manualConfig) . '</pre>';
  }
  echo '<form method="post" class="card" style="max-width:22rem">';
  echo '<input type="hidden" name="do" value="setup">';
  echo '<label>Username<input name="user" value="' . h($_POST['user'] ?? 'admin') . '" autocomplete="username"></label>';
  echo '<label>Password<input type="password" name="password" autocomplete="new-password"></label>';
  echo '<label>Repeat password<input type="password" name="password2" autocomplete="new-password"></label>';
  echo '<button type="submit">Create admin</button>';
  echo '</form>';
  render_foot();
  exit;
}

// ---------------------------------------------------------------------------
// Login / logout
// ---------------------------------------------------------------------------
$loginError = null;
if ($isPost && $do === 'login') {
  if (cms_login(trim($_POST['user'] ?? ''), (string) ($_POST['password'] ?? ''))) {
    flash_set('Welcome.');
    cms_redirect();
  }
  usleep(700000); // slow brute force a little
  $loginError = 'Invalid username or password.';
}
if ($isPost && $do === 'logout') {
  require_csrf();
  cms_logout();
  cms_redirect();
}

if (!cms_is_logged_in()) {
  render_head('Meseliget CMS — sign in');
  echo '<h1>Meseliget CMS</h1>';
  if ($loginError) echo '<p class="flash err">' . h($loginError) . '</p>';
  echo '<form method="post" class="card" style="max-width:20rem">';
  echo '<input type="hidden" name="do" value="login">';
  echo '<label>Username<input name="user" autocomplete="username"></label>';
  echo '<label>Password<input type="password" name="password" autocomplete="current-password"></label>';
  echo '<button type="submit">Sign in</button>';
  echo '</form>';
  render_foot();
  exit;
}

// ---------------------------------------------------------------------------
// Authenticated mutations (Post/Redirect/Get)
// ---------------------------------------------------------------------------
if ($isPost && $do !== '') {
  require_csrf();
  try {
    handle_action($do);
  } catch (Throwable $e) {
    flash_set($e->getMessage(), 'err');
  }
  cms_redirect();
}

render_dashboard();

// ===========================================================================
// Actions
// ===========================================================================
function handle_action(string $do): void {
  $m = manifest_load();
  switch ($do) {
    // ---- Hero slider -------------------------------------------------------
    case 'hero_upload': {
      $files = $_FILES['images'] ?? null;
      if (!$files || !is_array($files['name'])) throw new RuntimeException('No images selected.');
      $count = count($files['name']);
      $added = 0;
      for ($i = 0; $i < $count; $i++) {
        if (($files['error'][$i] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) continue;
        $one = [
          'name' => $files['name'][$i], 'type' => $files['type'][$i], 'tmp_name' => $files['tmp_name'][$i],
          'error' => $files['error'][$i], 'size' => $files['size'][$i],
        ];
        $stem = pathinfo($files['name'][$i], PATHINFO_FILENAME) ?: 'slide';
        $rel = cms_store_upload($one, 'hero', $stem, CMS_IMG_EXT, MAX_IMG);
        $m['hero'][] = ['image' => $rel, 'alt' => ''];
        $added++;
      }
      manifest_save($m);
      flash_set($added . ' slide(s) added.');
      break;
    }
    case 'hero_alt': {
      $image = $_POST['image'] ?? '';
      $alt = trim($_POST['alt'] ?? '');
      $idx = hero_index($m['hero'], $image);
      if ($idx === null) throw new RuntimeException('Slide not found.');
      $m['hero'][$idx]['alt'] = $alt;
      manifest_save($m);
      flash_set('Caption saved.');
      break;
    }
    case 'hero_move': {
      $image = $_POST['image'] ?? '';
      $dir = $_POST['dir'] ?? '';
      $idx = hero_index($m['hero'], $image);
      if ($idx === null) throw new RuntimeException('Slide not found.');
      move_in_list($m['hero'], $idx, $dir);
      manifest_save($m);
      flash_set('Order updated.');
      break;
    }
    case 'hero_delete': {
      $image = $_POST['image'] ?? '';
      $idx = hero_index($m['hero'], $image);
      if ($idx !== null) {
        cms_delete_media($m['hero'][$idx]['image']);
        array_splice($m['hero'], $idx, 1);
      }
      manifest_save($m);
      flash_set('Slide deleted.');
      break;
    }

    // ---- Books -------------------------------------------------------------
    case 'book_save': {
      $id = $_POST['id'] ?? '';
      $title = trim($_POST['title'] ?? '');
      $author = trim($_POST['author'] ?? '');
      $price = trim($_POST['price'] ?? '');
      $blurb = text_to_paras((string) ($_POST['blurb'] ?? ''));
      if ($title === '') throw new RuntimeException('A book needs a title.');

      $idx = $id !== '' ? book_index($m['books'], $id) : null;
      $hasNewCover = !empty($_FILES['cover']['name']) && ($_FILES['cover']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE;

      if ($idx === null) {
        // Create — a cover is required so the card never renders broken.
        if (!$hasNewCover) throw new RuntimeException('Please choose a cover image for the new book.');
        $newId = unique_book_id($m['books'], cms_slug($title));
        $cover = cms_store_upload($_FILES['cover'], 'books', $newId, CMS_IMG_EXT, MAX_IMG);
        $m['books'][] = [
          'id' => $newId,
          'title' => $title,
          'author' => $author,
          'cover' => $cover,
          'blurb' => $blurb,
          'price' => $price !== '' ? $price : null,
        ];
        flash_set('Book added.');
      } else {
        // Update — keep the existing cover unless a new one is uploaded.
        $book = $m['books'][$idx];
        $book['title'] = $title;
        $book['author'] = $author;
        $book['blurb'] = $blurb;
        $book['price'] = $price !== '' ? $price : null;
        if ($hasNewCover) {
          $old = $book['cover'] ?? '';
          $book['cover'] = cms_store_upload($_FILES['cover'], 'books', $book['id'], CMS_IMG_EXT, MAX_IMG);
          if ($old && $old !== $book['cover']) cms_delete_media($old);
        }
        $m['books'][$idx] = $book;
        flash_set('Book saved.');
      }
      manifest_save($m);
      break;
    }
    case 'book_move': {
      $id = $_POST['id'] ?? '';
      $dir = $_POST['dir'] ?? '';
      $idx = book_index($m['books'], $id);
      if ($idx === null) throw new RuntimeException('Book not found.');
      move_in_list($m['books'], $idx, $dir);
      manifest_save($m);
      flash_set('Order updated.');
      break;
    }
    case 'book_delete': {
      $id = $_POST['id'] ?? '';
      $idx = book_index($m['books'], $id);
      if ($idx !== null) {
        cms_delete_media($m['books'][$idx]['cover'] ?? '');
        array_splice($m['books'], $idx, 1);
      }
      manifest_save($m);
      flash_set('Book deleted.');
      break;
    }
    default:
      throw new RuntimeException('Unknown action.');
  }
}

function hero_index(array $list, string $image): ?int {
  foreach ($list as $i => $s) if (($s['image'] ?? '') === $image) return $i;
  return null;
}

function book_index(array $list, string $id): ?int {
  foreach ($list as $i => $b) if (($b['id'] ?? '') === $id) return $i;
  return null;
}

function unique_book_id(array $list, string $base): string {
  $base = $base ?: 'konyv';
  $id = $base;
  $n = 2;
  while (book_index($list, $id) !== null) $id = $base . '-' . $n++;
  return $id;
}

// Swap an item with its neighbour ('up' / 'down'); a no-op at the ends.
function move_in_list(array &$list, int $idx, string $dir): void {
  $j = $dir === 'up' ? $idx - 1 : ($dir === 'down' ? $idx + 1 : $idx);
  if ($j < 0 || $j >= count($list) || $j === $idx) return;
  [$list[$idx], $list[$j]] = [$list[$j], $list[$idx]];
}

// ===========================================================================
// Views
// ===========================================================================
function render_dashboard(): void {
  $m = manifest_load();
  render_head('Meseliget CMS');
  echo '<div class="topbar"><h1>Meseliget CMS</h1>';
  echo '<form method="post">' . csrf_field() . '<input type="hidden" name="do" value="logout"><button class="ghost">Sign out</button></form></div>';
  $f = flash_get();
  if ($f) echo '<p class="flash ' . h($f['type']) . '">' . h($f['msg']) . '</p>';

  render_hero_section($m['hero'] ?? []);
  render_books_section($m['books'] ?? []);

  render_foot();
}

// ---- Hero slider ----------------------------------------------------------
function render_hero_section(array $hero): void {
  $n = count($hero);
  echo '<h2>Főoldali diák (hero)</h2>';
  echo '<p class="muted">The rotating banner at the top of the homepage. Wide images look best (the live banners are 2050×780).</p>';
  echo '<section class="card">';
  if (!$hero) {
    echo '<p class="muted">No slides yet — add one below.</p>';
  }
  echo '<div class="thumbs">';
  foreach ($hero as $i => $s) {
    $img = $s['image'] ?? '';
    echo '<div class="slide">';
    echo '<img src="media/' . h($img) . '" alt="">';
    echo '<div class="slide-tools">';
    // reorder
    echo move_button('hero_move', 'image', $img, 'up', '↑', $i === 0);
    echo move_button('hero_move', 'image', $img, 'down', '↓', $i === $n - 1);
    // delete
    echo '<form method="post" class="inline" onsubmit="return confirm(\'Delete this slide?\')">' . csrf_field();
    echo '<input type="hidden" name="do" value="hero_delete"><input type="hidden" name="image" value="' . h($img) . '">';
    echo '<button class="link danger">delete</button></form>';
    echo '</div>';
    // alt / caption
    echo '<form method="post" class="inline caption">' . csrf_field();
    echo '<input type="hidden" name="do" value="hero_alt"><input type="hidden" name="image" value="' . h($img) . '">';
    echo '<input name="alt" value="' . h($s['alt'] ?? '') . '" placeholder="Alt text (optional)"><button class="link">save</button></form>';
    echo '</div>';
  }
  echo '</div>';
  // upload
  echo '<form method="post" enctype="multipart/form-data" class="upload">' . csrf_field();
  echo '<input type="hidden" name="do" value="hero_upload">';
  echo '<input type="file" name="images[]" accept="image/jpeg,image/png,image/webp" multiple required>';
  echo '<button>Add slide(s)</button>';
  echo '</form>';
  echo '</section>';
}

// ---- Books ----------------------------------------------------------------
function render_books_section(array $books): void {
  $n = count($books);
  echo '<h2>Kiadványok (könyvek)</h2>';
  echo '<p class="muted">The book catalogue shown on the Kiadványok page. Leave <em>Price</em> empty to show the "online purchase coming soon" note.</p>';
  foreach ($books as $i => $b) {
    echo '<section class="card book">';
    echo '<div class="book-head">';
    echo '<img class="cover" src="media/' . h($b['cover'] ?? '') . '" alt="">';
    echo '<div class="book-title"><h3>' . h($b['title'] ?? '') . '</h3>';
    echo '<p class="muted">' . h($b['author'] ?? '') . '</p>';
    echo '<div class="slide-tools">';
    echo move_button('book_move', 'id', $b['id'] ?? '', 'up', '↑', $i === 0);
    echo move_button('book_move', 'id', $b['id'] ?? '', 'down', '↓', $i === $n - 1);
    echo '</div></div></div>';
    render_book_form($b);
    echo '<form method="post" class="danger-row" onsubmit="return confirm(\'Delete this book and its cover?\')">' . csrf_field();
    echo '<input type="hidden" name="do" value="book_delete"><input type="hidden" name="id" value="' . h($b['id'] ?? '') . '">';
    echo '<button class="link danger">Delete book</button></form>';
    echo '</section>';
  }
  echo '<section class="card">';
  echo '<details class="new"' . ($books ? '' : ' open') . '><summary>+ New book</summary>';
  render_book_form(null);
  echo '</details>';
  echo '</section>';
}

function render_book_form(?array $b): void {
  echo '<form method="post" enctype="multipart/form-data" class="book-form">' . csrf_field();
  echo '<input type="hidden" name="do" value="book_save">';
  echo '<input type="hidden" name="id" value="' . h($b['id'] ?? '') . '">';
  echo '<div class="two">';
  echo '<label>Title<input name="title" value="' . h($b['title'] ?? '') . '" required></label>';
  echo '<label>Author<input name="author" value="' . h($b['author'] ?? '') . '"></label>';
  echo '</div>';
  echo '<label>Blurb <span class="muted">(one paragraph per block; separate paragraphs with a blank line)</span>';
  echo '<textarea name="blurb" rows="7">' . h(paras_to_text($b['blurb'] ?? [])) . '</textarea></label>';
  echo '<div class="two">';
  echo '<label>Price <span class="muted">(optional, e.g. "4 900 Ft")</span><input name="price" value="' . h($b['price'] ?? '') . '"></label>';
  echo '<label>Cover ' . ($b ? '<span class="muted">(leave empty to keep current)</span>' : '<span class="muted">(required)</span>');
  echo '<input type="file" name="cover" accept="image/jpeg,image/png,image/webp"' . ($b ? '' : ' required') . '></label>';
  echo '</div>';
  echo '<button>' . ($b ? 'Save book' : 'Add book') . '</button>';
  echo '</form>';
}

// A tiny single-button reorder form (disabled at the ends).
function move_button(string $action, string $keyName, string $keyVal, string $dir, string $glyph, bool $disabled): string {
  if ($disabled) return '<span class="move disabled">' . $glyph . '</span>';
  $out = '<form method="post" class="inline">' . csrf_field();
  $out .= '<input type="hidden" name="do" value="' . h($action) . '">';
  $out .= '<input type="hidden" name="' . h($keyName) . '" value="' . h($keyVal) . '">';
  $out .= '<input type="hidden" name="dir" value="' . h($dir) . '">';
  $out .= '<button class="link move" title="Move ' . h($dir) . '">' . $glyph . '</button></form>';
  return $out;
}

function render_head(string $title): void {
  echo '<!doctype html><html lang="en"><head><meta charset="utf-8">';
  echo '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' . h($title) . '</title>';
  echo '<style>' . cms_css() . '</style></head><body><div class="wrap">';
}

function render_foot(): void {
  echo '</div></body></html>';
}

function cms_css(): string {
  return <<<CSS
  :root{--brand:#e0764f;--accent:#45a8ad;--ink:#2f2f2f;--muted:#6b6b6b;--line:#dcebe9;--bg:#f3fbf9}
  *{box-sizing:border-box}
  body{margin:0;font:15px/1.5 system-ui,sans-serif;color:var(--ink);background:var(--bg)}
  .wrap{max-width:960px;margin:0 auto;padding:1.5rem 1rem 4rem}
  h1{font-size:1.5rem;margin:.2rem 0}
  h2{margin:2rem 0 .3rem;border-bottom:2px solid var(--accent);padding-bottom:.2rem}
  h3{margin:.1rem 0 .2rem}h4{margin:.8rem 0 .3rem}
  a{color:var(--brand)}.muted{color:var(--muted)}
  code{background:#fff;border:1px solid var(--line);border-radius:4px;padding:0 .3rem}
  .topbar{display:flex;align-items:center;justify-content:space-between}
  .card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:1rem 1.1rem;margin:.8rem 0}
  label{display:block;margin:.5rem 0;font-weight:600}
  input,select,textarea{width:100%;font:inherit;padding:.45rem .55rem;border:1px solid var(--line);border-radius:8px;background:#fff}
  input[type=file]{padding:.3rem}
  textarea{font:13.5px/1.55 ui-monospace,monospace;resize:vertical}
  button{font:inherit;font-weight:700;background:var(--brand);color:#fff;border:0;border-radius:8px;padding:.5rem .9rem;cursor:pointer}
  button.ghost{background:#fff;color:var(--ink);border:1px solid var(--line)}
  button.link{background:none;color:var(--brand);padding:.1rem .4rem;font-weight:600}
  button.link.danger,.danger{color:#c0392b}
  .move{display:inline-block;color:var(--accent);font-weight:800;padding:.1rem .35rem}
  .move.disabled{opacity:.25;cursor:default}
  .flash{padding:.6rem .8rem;border-radius:8px;background:#e8f5e9}.flash.err{background:#fdecea;color:#8a1c12}
  .inline{display:inline}.inline input{display:inline-block;width:auto}
  form.upload{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin-top:.8rem;padding-top:.8rem;border-top:1px solid var(--line)}
  form.upload input{width:auto}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}
  @media(max-width:640px){.two{grid-template-columns:1fr}}
  .thumbs{display:flex;flex-wrap:wrap;gap:1rem}
  .slide{width:230px}
  .slide img{width:230px;height:88px;object-fit:cover;border-radius:8px;border:1px solid var(--line);display:block}
  .slide-tools{display:flex;align-items:center;gap:.2rem;margin:.3rem 0}
  .caption input{font-size:.85rem}
  .book .book-head{display:flex;gap:1rem;align-items:flex-start}
  .book .cover{width:70px;height:96px;object-fit:cover;border-radius:6px;border:1px solid var(--line)}
  .book-title{flex:1}
  .book-form{margin-top:.6rem;border-top:1px solid var(--line);padding-top:.6rem}
  details.new summary{cursor:pointer;font-weight:700;color:var(--brand)}
  .danger-row{margin-top:.6rem}
  pre{background:#fff;border:1px solid var(--line);border-radius:8px;padding:.8rem;overflow:auto}
  CSS;
}
