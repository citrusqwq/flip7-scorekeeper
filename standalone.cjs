// Bundle the same build into a single file with no network dependencies.
const fs = require('node:fs');
const read = file => fs.readFileSync('docs/'+file, 'utf8');
const font = fs.readFileSync('docs/outfit.woff2').toString('base64');
const css = read('style.css').replace('url(outfit.woff2)', 'url(data:font/woff2;base64,'+font+')');
const html = read('index.html')
  .replace(/<link rel="(?:manifest|apple-touch-icon)"[^>]*>\n/g,'')
  .replace('<link rel="stylesheet" href="phone.css">',()=>'<style>'+read('phone.css')+'</style>')
  .replace('<link rel="stylesheet" href="landscape.css">',()=>'<style>'+read('landscape.css')+'</style>')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n/*\n'+read('outfit-license.txt')+'\n*/\n'+css+'\n</style>')
  .replace(/<script src="([a-z]+\.js)"><\/script>/g, (_,file)=>'<script>\n'+read(file)+'\n</script>');
fs.writeFileSync(process.argv[2]||'Flip-7-Scorekeeper.html',html);
