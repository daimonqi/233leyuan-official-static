import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

process.chdir('dist');
const read = file => fs.readFileSync(file, 'utf8');
const output = path.resolve(process.argv[2] || 'index.html');
function compile(input, args) {
  return execFileSync('esbuild', args, {
    input, encoding:'utf8', maxBuffer:4000000, shell:process.platform==='win32'
  });
}
function asset(ext, content) {
  const hash = createHash('sha256').update(content).digest('hex').slice(0,16);
  const file = 'home-' + hash + '.' + ext;
  fs.writeFileSync(path.join(path.dirname(output),file), content);
  return './' + file;
}

// Preserve cascade order and the mobile breakpoint. Keep relative asset URLs
// at the same depth as the source CSS and allow the hover shim to read CSSOM.
const styles = [];
let html = read('index.html')
  .replace(/<link rel="stylesheet" href="\.\/([^"?]+)(?:\?[^"]*)?"([^>]*)>/g, (_,file,attrs) => {
    const css=read(file).replace(/@import url\('\.\/([^']+)'\);/g,(_,name)=>read(name));
    const media = attrs.match(/media="([^"]+)"/);
    styles.push(media ? '@media ' + media[1] + '{' + css + '}' : css);
    return '';
  })
  .replace(/<script src="\.\/mobile-ui.js[^"]*"><\/script>/,()=>'<script>'+read('mobile-ui.js')+'</script>')

if (!styles.length || !html.includes("import('./app.js?")) throw Error('Missing homepage entry');
const css = asset('css',compile(styles.join('\n'),['--loader=css','--minify-whitespace','--charset=utf8']));
const js = asset('js',compile(read('app.js'),['--bundle','--format=esm','--minify','--charset=utf8']));
html = html.replace(/<link rel="modulepreload"[^>]*>/,
  '<link rel="stylesheet" href="'+css+'">\n  <link rel="modulepreload" href="'+js+'" fetchpriority="high">')
  .replace(/import\('\.\/app\.js\?[^']+'\)/,"import('"+js+"')");
if (!html.includes('href="'+js+'"')) throw Error('Missing preload');
fs.writeFileSync(output,html);
