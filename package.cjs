const fs=require('node:fs')
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {id,name,description,version,minAppVersion}=require('./manifest.json')
assert.equal(require('./versions.json')[version],minAppVersion)
assert.match(version,/^\d+\.\d+\.\d+$/)
assert.match(id,/^[a-z0-9-]+$/)
assert.ok(name && description.length<=250 && description.endsWith('.'))
execFileSync(process.execPath,['--check','main.js'])
const dest='dist/'+id
const files=['manifest.json','styles.css','main.js']
fs.mkdirSync(dest,{recursive:true})
for(const file of files)fs.copyFileSync(file,dest+'/'+file)
const archive=id+'-'+version+'.zip'
execFileSync('zip',['-q',archive,...files.map(f=>id+'/'+f)],{cwd:'dist'})
for(const f of files)assert.deepEqual(execFileSync('unzip',['-p','dist/'+archive,id+'/'+f]),fs.readFileSync(f))
fs.copyFileSync('dist/'+archive,'dist/'+id+'.zip')
fs.cpSync(dest,'dist/backup-'+version,{recursive:true})
console.log('Verified '+archive)
