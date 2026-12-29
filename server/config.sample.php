<?php
// Meseliget CMS configuration template.
//
// The easiest path: just open cms.php in a browser once — its first-run setup
// creates this file for you. To do it by hand instead:
//   1. Copy this file to  meseliget-cms-config.php  in the folder ABOVE your web
//      root (e.g. /home/<account>/meseliget-cms-config.php, not web-accessible),
//      or to  config.php  next to cms.php (a visitor who opens it gets an empty
//      page, because it only returns values). Outside the web root is preferred.
//   2. Replace the hash below. Generate one with:
//        php -r 'echo password_hash("your-strong-password", PASSWORD_DEFAULT), "\n";'
return [
  'user' => 'admin',
  'hash' => '$2y$10$replace_this_with_a_real_bcrypt_hash______________________',

  // Optional overrides:
  // 'media'        => __DIR__ . '/meseligetalapitvany.hu/media', // absolute path to media/
  // 'history'      => __DIR__ . '/meseliget-cms-history', // earlier versions; must not be web-accessible
  // 'session_name' => 'meseliget_cms',
];
