// Checks the hub before it goes live. Run: node check.mjs   Fix the count: node check.mjs --fix
import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';

const file=new URL('./index.html',import.meta.url);
let html=readFileSync(file,'utf8');
const problems=[];
const CATEGORIES=['AI and agents','ASCII and dither effects','Art, 3D and animation','Audio and music','Dev tools and hosting','Everyday tools','Fun','Game design and learning','Game development','Image generation','Pixel art and sprites','Research, documents and data','Security and privacy','Trading and finance','Video and motion','Web design and UI'];

let links=[];
const block=html.match(/<script id="data" type="application\/json">(.*?)<\/script>/s);
try{links=JSON.parse(block[1])}catch(error){problems.push('The link list is not valid JSON, so the site would show no links: '+error.message)}

const seenUrl=new Map(),seenHeadline=new Map();
for(const link of links){
 const name=link.name||link.url||'(no name)';
 for(const field of ['url','name','category','headline','added'])if(!link[field])problems.push(`${name}: missing ${field}`);
 for(const url of [link.url,...(link.source_links||[]).map(s=>s.url),...(link.related_links||[]).map(s=>s.url)])if(!/^https?:\/\/[^\s]+$/.test(url||''))problems.push(`${name}: bad link ${url}`);
 if(link.category&&!CATEGORIES.includes(link.category))problems.push(`${name}: unknown category "${link.category}"`);
 if(link.added&&(!/^\d{4}-\d{2}-\d{2}$/.test(link.added)||isNaN(Date.parse(link.added))))problems.push(`${name}: bad date ${link.added}`);
 const url=(link.url||'').toLowerCase().replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'');
 if(seenUrl.has(url))problems.push(`${name}: same link as ${seenUrl.get(url)}`);else seenUrl.set(url,name);
 const headline=(link.headline||'').toLowerCase();
 if(headline&&seenHeadline.has(headline))problems.push(`${name}: same headline as ${seenHeadline.get(headline)}, so the two cards can't be told apart`);else seenHeadline.set(headline,name);
}

const COUNT=/(<p id="tool-count">Browse )(\d+)( tools and references)/;
const shown=html.match(COUNT);
if(!shown)problems.push('The "Browse N tools and references" line is missing.');
else if(links.length&&Number(shown[2])!==links.length){
 if(process.argv.includes('--fix')){html=html.replace(COUNT,`$1${links.length}$3`);writeFileSync(file,html);console.log(`Count changed from ${shown[2]} to ${links.length}.`)}
 else problems.push(`The page says ${shown[2]} tools but has ${links.length}. Run: node check.mjs --fix`);
}

for(const [,attributes,code] of html.matchAll(/<script([^>]*)>(.*?)<\/script>/gs)){
 try{attributes.includes('json')?JSON.parse(code):new Script(code)}catch(error){problems.push('A script on the page is broken: '+error.message)}
}

if(problems.length){console.error(problems.join('\n')+`\n\n${problems.length} problem(s).`);process.exit(1)}
console.log(`OK: ${links.length} links, no duplicates, count matches.`);
