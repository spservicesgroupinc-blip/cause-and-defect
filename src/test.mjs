import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pages} from './pages.mjs'
const read=name=>JSON.parse(readFileSync('content/'+name+'.json','utf8'))
const settings=read('settings')
const fixture={
  slug:'test-one', section:'family', headline:'Test headline',chain:'01',
  image:'court.webp',cause:'Policy',defect:'Outcome',seriesPart:1,
  paragraphs:['Text with <markup> & special characters.'],
  sources:[{title:'Document',url:'https://example.org/test.pdf'}],
  verified:true,preview:false
}
const preview={...fixture,slug:'sample',preview:true}
const sample=pages([preview],settings)
assert(sample.find(p=>p.path==='/').html.includes('noindex'))
const published=pages([preview,fixture,{...fixture,slug:'test-two',seriesPart:2}],settings)
const get=path=>published.find(p=>p.path===path)?.html
assert(!get('/').includes('noindex'))
assert(!get('/article/sample/'))
assert(!get('/').includes('/article/sample/'))
assert(get('/article/test-one/').includes('Text with &lt;markup&gt; &amp; special characters.'))
assert(get('/article/test-one/').includes('https://example.org/test.pdf'))
assert(get('/article/test-one/').includes('href="/article/test-two/"'))
assert(get('/domino-chain/').includes('/article/test-one/'))
for(const page of pages(read('stories'),settings)){
 for(const match of page.html.matchAll(/href="(\/[^"]*\/)"/g)){
  assert(pagesCache().has(match[1]),match[1])
 }
}
function pagesCache(){
 return pagesCache.paths??=new Set(pages(read('stories'),settings).map(p=>p.path))
}
console.log('Passed publication, escaping, source, series, and navigation checks.')
