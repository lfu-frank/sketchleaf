// Keep the plugin installable as three files. Refresh with node bundle-qr.cjs.
const fs=require('node:fs')
const marker='// Bundled qrcode-generator'
const main=fs.readFileSync('main.js','utf8').split(marker)[0].trimEnd()
const lib=fs.readFileSync(require.resolve('qrcode-generator'),'utf8').split('(function (factory)')[0].trimEnd()
const license=fs.readFileSync('LICENSE','utf8').replace('2026 franklin','2009 Kazuhiko Arase')
if(!lib.includes('var qrcode = function()'))throw Error('Check QR library format')
fs.writeFileSync('main.js',main+'\n\n'+marker+' 2.0.4\n/*\n'+license+'*/\nconst makeQR=(()=>{\n'+lib.replace(/[ \t]+$/gm,'')+'\nreturn qrcode\n})()\n')
