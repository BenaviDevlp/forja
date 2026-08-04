/* ============================================================
   FORJA · build-single.js
   Genera "forja-completo.html": un único archivo con el CSS y
   todo el JavaScript dentro, ideal para mandar por WhatsApp o
   Telegram y abrirlo directamente en cualquier móvil.

   Uso:  node build-single.js
   ============================================================ */
const fs = require('fs');
const path = require('path');

const root = __dirname;
const OUT = path.join(root, 'forja-completo.html');

function read(p) {
  return fs.readFileSync(path.join(root, p), 'utf8');
}

let html = read('index.html');

// 1) CSS en línea
html = html.replace(
  /<link rel="stylesheet" href="([^"]+)">/g,
  (m, href) => '<style>\n' + read(href) + '\n</style>'
);

// 2) JS en línea (en el mismo orden que en index.html)
html = html.replace(
  /<script src="([^"]+)"><\/script>/g,
  (m, src) => '<script>\n/* ==== ' + src + ' ==== */\n' + read(src) + '\n</script>'
);

// 3) Fuera las referencias a archivos externos que no existirían
html = html.replace(/<link rel="manifest"[^>]*>\s*/g, '');
html = html.replace(/<link rel="icon"[^>]*>\s*/g, '');
html = html.replace(/<link rel="apple-touch-icon"[^>]*>\s*/g, '');

// 4) Aviso al principio del archivo
html = html.replace(
  '<head>',
  '<head>\n<!-- FORJA · archivo único autocontenido. Funciona sin internet.\n' +
  '     Generado con "node build-single.js" el ' + new Date().toISOString().slice(0, 10) + ' -->'
);

fs.writeFileSync(OUT, html, 'utf8');
const kb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
console.log('OK · forja-completo.html generado (' + kb + ' KB)');
console.log('Ese archivo se puede enviar tal cual: al abrirlo funciona la app entera.');
