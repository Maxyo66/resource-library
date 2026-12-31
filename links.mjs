// Opens every link on the hub and lists the dead ones. Run: node links.mjs
// Dead means the site said "not found" (404 or 410) or its address no longer exists, twice in a row.
// Sites that block automated visits are listed as "couldn't tell", not dead.
// A dead link whose card already says "This link stopped working" is listed, but doesn't fail the run.
// X answers normally even for deleted posts, so those links can't be judged here.
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const links=JSON.parse(html.match(/<script id="data" type="application\/json">(.*?)<\/script>/s)[1]);
const headers={'user-agent':'Mozilla/5.0 (compatible; link-check)','accept':'text/html,*/*'};

async function visit(url){
 try{
  const response=await fetch(url,{headers,redirect:'follow',signal:AbortSignal.timeout(15000)});
  await response.body?.cancel();
  if(response.ok)return 'ok';
  return response.status===404||response.status===410?'dead ('+response.status+')':'unclear ('+response.status+')';
 }catch(error){
  const code=error.cause?.code||error.name;
  return code==='ENOTFOUND'?'dead (address gone)':'unclear ('+code+')';
 }
}

const queue=[...links],results=[];
await Promise.all(Array.from({length:24},async()=>{
 for(let link;link=queue.shift();){
  let result=/^https?:\/\/(www\.)?x\.com\//.test(link.url)?'unclear (X)':await visit(link.url);
  if(result.startsWith('dead')){await new Promise(done=>setTimeout(done,3000));result=await visit(link.url)}
  results.push({...link,result});
 }
}));

const dead=results.filter(link=>link.result.startsWith('dead')),unclear=results.filter(link=>link.result.startsWith('unclear'));
const list=items=>items.map(link=>`${link.name} | ${link.url} | ${link.result}`);
console.log(`${results.length-dead.length-unclear.length} work, ${dead.length} dead, ${unclear.length} couldn't tell.\n\nDEAD\n${list(dead).join('\n')}\n\nCOULDN'T TELL\n${list(unclear).join('\n')}`);
const noted=results.filter(link=>/unconfirmed/.test(link.link_note||''));
if(noted.length)console.log('\nMARKED UNCONFIRMED ON THE HUB\n'+list(noted).join('\n'));
if(process.env.GITHUB_ACTIONS){
 const say=(title,lines)=>{for(let i=0;i<lines.length;i+=25)console.log(`::warning title=${title}::${lines.slice(i,i+25).join('%0A')}`)};
 console.log(`::notice title=Link check::${results.length-dead.length-unclear.length} work, ${dead.length} dead, ${unclear.length} couldn't tell`);
 say('Dead links',list(dead));say('Marked unconfirmed',list(noted));
}
if(dead.some(link=>!/stopped working/.test(link.link_note||''))&&!process.argv.includes('--report'))process.exit(1);
