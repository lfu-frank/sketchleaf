const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const modules = [
  'src/i18n.js',
  'src/svg.js',
  'src/board.js',
  'src/geometry.js',
  'src/input.js',
  'src/templates.js',
  'src/math.js',
  'src/panel.js',
  'src/math-studio.js',
  'src/panel-render.js',
  'src/lan.js',
  'src/sync.js',
  'src/plugin.js',
]

const marker = '// Bundled qrcode-generator'
const lib = fs.readFileSync(require.resolve('qrcode-generator'), 'utf8').split('(function (factory)')[0].trimEnd()
const license = fs.readFileSync(path.join(__dirname, 'LICENSE'), 'utf8').replace('2026 franklin', '2009 Kazuhiko Arase')
if (!lib.includes('var qrcode = function()')) throw Error('Check QR library format')

const source = modules.map(file => fs.readFileSync(path.join(__dirname, file), 'utf8').trimEnd()).join('\n')
const qrBundle = '\n\n' + marker + ' 2.0.4\n/*\n' + license + '*/\nconst makeQR=(()=>{\n' + lib.replace(/[ \t]+$/gm, '') + '\nreturn qrcode\n})()\n'
const output = source + qrBundle

fs.writeFileSync(path.join(__dirname, 'main.js'), output)
execFileSync(process.execPath, ['--check', path.join(__dirname, 'main.js')])
console.log('Built main.js from ' + modules.length + ' modules (' + output.split('\n').length + ' lines)')
