// Build the standalone offline edition with just Node.js.
const fs = require('node:fs');
const read = file => fs.readFileSync(file, 'utf8');
const images = Object.fromEntries(fs.readdirSync('art').filter(file=>file.endsWith('.webp')).map(file=>[file.split('.')[0], 'data:image/webp;base64,'+fs.readFileSync('art/'+file).toString('base64')]));
const html = read('src/shell.html')
  .replace('/*STYLE*/',()=>read('src/style.css'))
  .replace(/@file\((.*?)\)/g,(_,name)=>'data:font/woff2;base64,'+fs.readFileSync('art/'+name+'.woff2').toString('base64'))
  .replace('/*FONTS*/',()=>['Alegreya','Berkshire-Swash'].map(name=>read('art/'+name+'-LICENSE.txt').replaceAll('--','–')).join('\n'))
  .replace('/*ART*/',()=>JSON.stringify(images))
  .replace('/*GAME*/',()=>['sound','stage','story','game'].map(name=>read('src/'+name+'.js')).join('\n'));
fs.writeFileSync('index.html', html.trimEnd().replace(/\r\n/g,'\n')+'\n');
