const path=require('path'),fs=require('fs');const ROOT='/home/claude/rev/oddchaser_cinematic';
const {createRequire}=require('module');const req=createRequire(path.join(ROOT,'package.json'));
const {bundle}=req('@remotion/bundler');const {selectComposition,renderStill}=req('@remotion/renderer');
(async()=>{
 const frames=process.argv.slice(2).map(Number);
 const serveUrl=await bundle({entryPoint:path.join(ROOT,'src/index.ts'),publicDir:path.join(ROOT,'public')});
 const browserExecutable='/opt/google/chrome/chrome';
 const opts={chromeMode:'chrome-for-testing',browserExecutable,chromiumOptions:{gl:'swangle'}};
 const comp=await selectComposition({serveUrl,id:'Episode',inputProps:{slug:'test30'},...opts});
 fs.mkdirSync('/home/claude/build/stills30',{recursive:true});
 for(const f of frames){const t=Date.now();await renderStill({composition:comp,serveUrl,frame:f,output:`/home/claude/build/stills30/f${String(f).padStart(5,'0')}.png`,scale:0.4,...opts,inputProps:{slug:'test30'}});console.log('frame',f,((Date.now()-t)/1000).toFixed(1)+'s');}
})();
