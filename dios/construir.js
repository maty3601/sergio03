// Une todo (código, Three.js y letras) en mandamientos.html, que se abre sin instalar nada.
const fs = require('fs'), r = require('esbuild').buildSync({ entryPoints: [__dirname + '/src/entrada.js'], bundle: true, minify: true, write: false, format: 'iife', charset: 'utf8', target: 'es2022', legalComments: 'inline' });
const letra = (f, n, p) => `@font-face{font-family:'${n}';font-weight:${p};src:url(data:font/woff2;base64,${fs.readFileSync(require.resolve(`@fontsource/${f}/files/${f}-latin-${p}-normal.woff2`)).toString('base64')}) format('woff2')}`;
const css = [500, 700, 800].map(p => letra('baloo-2', 'Baloo 2', p)).join('\n') + fs.readFileSync(__dirname + '/src/estilo.css', 'utf8');
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(__dirname + '/mandamientos.html', fs.readFileSync(__dirname + '/src/pagina.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log('mandamientos.html', (fs.statSync(__dirname + '/mandamientos.html').size / 1024 | 0) + ' KB');
