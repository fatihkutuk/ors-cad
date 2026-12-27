<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>@yield('baslik') · Örs CAD</title>
<link rel="icon" href="/ors.svg">
<style>
:root{color-scheme:light dark;--z:#fff;--y:#18212b;--s:#566270;--c:#d8dfe6;--b:#1769d2}
@media(prefers-color-scheme:dark){:root{--z:#171b21;--y:#edf1f5;--s:#aab5c2;--c:#3b424c;--b:#65a5ff}}
body{margin:0;background:var(--z);color:var(--y);font:16px/1.65 Inter,"Segoe UI",system-ui,sans-serif}
main,header{max-width:720px;margin:auto;padding:24px 20px}header{display:flex;align-items:center;gap:12px;padding-bottom:0}
header a{display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font-weight:600}header img{width:36px;height:36px}
h1{font-size:28px;line-height:1.25;margin:8px 0}h2{font-size:18px;margin:32px 0 8px}a{color:var(--b)}
.t{color:var(--s)}table{width:100%;border-collapse:collapse;font-size:15px}th,td{text-align:left;vertical-align:top;padding:10px 12px 10px 0;border-bottom:1px solid var(--c)}
</style>
</head>
<body><header><a href="/"><img src="/ors.svg" alt="">Örs CAD</a></header><main>@yield('ic')</main></body>
</html>
