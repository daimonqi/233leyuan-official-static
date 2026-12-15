import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
process.chdir('dist');
const read = file => fs.readFileSync(file,'utf8');
const html = read('index.html')
  .replace(/<link rel="modulepreload"[^>]*>/g,'')
  .replace(/<link rel="stylesheet" href="\.\/([^"?]+)(?:\?[^"]*)?"([^>]*)>/g, (_,file,attrs) => {
    const css=read(file).replace(/@import url\('\.\/([^']+)'\);/g,(_,name)=>read(name));
    return '<style'+attrs+'>'+css+'</style>';
  })
  .replace(/<script src="\.\/mobile-ui.js[^"]*"><\/script>/,()=>'<script>'+read('mobile-ui.js')+'</script>')
  .replace(/<script type="module">([\s\S]*?)<\/script>/,(_,input)=>{
    const js=execFileSync('esbuild',['--bundle','--format=esm','--minify','--charset=utf8'],{input,encoding:'utf8',maxBuffer:4000000,shell:process.platform==='win32'});
    return '<script type="module">'+js+'</script>';
  });
if(html.includes("import('./app.js") || html.length<400000) throw Error('Homepage not bundled');
fs.writeFileSync(process.argv[2] || 'index.html',html);


