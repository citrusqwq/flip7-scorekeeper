const paths = {
  chevron:'<path d="M15.5 3.5 7 12l8.5 8.5" stroke-width="2.5"/>',
  expand:'<path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5M3 15v5a1 1 0 0 0 1 1h5m6 0h5a1 1 0 0 0 1-1v-5"/>',
  shrink:'<path d="M3 9h6V3m12 6h-6V3M3 15h6v6m12-6h-6v6"/>',
  rules:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
  history:'<path d="M3 5v5h5m-5 0a9 9 0 1 1 1.6 7.3M12 7v5l3 2"/>',
  settings:'<path d="m10 2-.6 2.5-2.2 1.3-2.5-.7-2 3.5 1.9 1.8v3l-1.9 1.9 2 3.5 2.6-.7 2.1 1.3L10 22h4l.6-2.6 2.1-1.3 2.6.7 2-3.5-1.9-1.9v-3l1.9-1.8-2-3.5-2.5.7-2.2-1.3L14 2z"/><circle cx="12" cy="12" r="3.4"/>',
  cards:'<g transform="rotate(13 14 12)"><rect x="8" y="3" width="13" height="17" rx="2.6"/><path d="m14.5 8 2.5 3.5-2.5 3.5-2.5-3.5z" fill="currentColor" stroke="none"/></g><path d="M6 6 3.8 6.5a2 2 0 0 0-1.4 2.4l3.1 11.6a2 2 0 0 0 2.4 1.4l3-.8"/>',
  fies:'<path d="M5 9Q2 6 3 2l5 4q4-1.4 8 0l5-4q1 4-2 7a8.6 8.6 0 1 1-14 0Z"/><path d="m7.7 11 2.3 1.1m6.3-1.1L14 12.1M9 15.5q3 3.1 6 0"/>',
  trophy:'<path d="M7 3h10v5c0 3.8-1.8 6.5-5 6.5S7 11.8 7 8Z" fill="currentColor"/><path d="M7 5H3v2c0 3 2 5 5 5m9-7h4v2c0 3-2 5-5 5M12 15v4m-4 2h8m-6-2h4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  new:'<path d="M3 6v5h5m-5-1a9 9 0 1 1 2 8"/>',
  edit:'<path d="m4 15 11.9-12a2.1 2.1 0 0 1 3 0L21 5a2.1 2.1 0 0 1 0 3L9 20l-6 1zM14 5l5 5M4 15l5 5"/>',
  calculator:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8v2H8zm0 6h.1m3.9 0h.1m3.9 0h.1M8 15h.1m3.9 0h.1m3.9 0v3M8 18h.1m3.9 0h.1"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="2.8"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  flag:'<path d="M5 21V4c6-4 9 4 15 0v10c-6 4-9-4-15 0"/>',
  reset:'<path d="M3 4v6h6M3.3 10a8.8 8.8 0 1 1 2 8"/>',
  back:'<path d="M20 5H9l-7 7 7 7h11q2 0 2-2V7q0-2-2-2zm-9 4 6 6m-6 0 6-6"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 5v6m4-6v6"/>',
  star:'<path d="M12 1c1.6 7.7 3.3 9.4 11 11-7.7 1.6-9.4 3.3-11 11C10.4 15.3 8.7 13.6 1 12 8.7 10.4 10.4 8.7 12 1Z" fill="currentColor" stroke="none"/>',
  undo:'<path d="m9 4-6 6 6 6M3 10h10q8 0 8 9"/>',
  crown:'<path d="M5 17 2 6l5.5 4L12 3l4.5 7L22 6l-3 11zM6 21h12" fill="currentColor"/>'
};

function icon(name,size=20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
const brandMark = `<svg class="brand-mark" viewBox="0 0 64 60" fill="none" aria-hidden="true">
<g transform="rotate(-18 24 33)"><rect x="6" y="11" width="33" height="44" rx="6" fill="#092f2b"/><rect x="6" y="8" width="33" height="44" rx="5" fill="#fffdf3"/><path d="m13 13 3 4-3 4-3-4z" fill="#13977b"/><rect x="10" y="12" width="25" height="36" rx="3" stroke="#52b6a0" stroke-width=".8"/></g>
<g transform="rotate(12 38 29)"><rect x="19" y="5" width="37" height="49" rx="7" stroke="#0a3933" stroke-width="3" fill="#b3730d"/><rect x="19" y="3" width="37" height="48" rx="6" stroke="#0a3933" stroke-width="2.5" fill="#ffcc47"/><rect x="23.5" y="7.5" width="28" height="39" rx="3" stroke="#ffe597" stroke-width="1.6"/><path d="M27.5 15H48v5.5L38 40h-8l10.2-18.5H27.5Z" fill="#103a32"/></g></svg>`;
// IDs 6–17 are color variations saved by older versions of the scorekeeper.
const animalNames = new Map([
  [0,['Fox','Fuchs']], [1,['Penguin','Pinguin']], [2,['Frog','Frosch']],
  [3,['Rabbit','Hase']], [4,['Bear','Bär']], [5,['Chick','Küken']],
  [18,['Cat','Katze']], [19,['Dog','Hund']], [20,['Panda','Panda']],
  [21,['Koala','Koala']], [22,['Lion','Löwe']], [23,['Tiger','Tiger']],
  [24,['Owl','Eule']], [25,['Pig','Schwein']], [26,['Mouse','Maus']],
  [27,['Monkey','Affe']], [28,['Axolotl','Axolotl']], [29,['Shark','Hai']]
]);
// Small original animal badges, each drawn on a 64 by 64 grid.
function avatar(index) {
 const dark='#302524', blush='#fe8583';
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
 const path=(p,c)=>`<path d="${p}" fill="${c}"/>`;
 const line=(p,w=1.7)=>`<path d="${p}" stroke="${dark}" stroke-linecap="round" fill="none" stroke-width="${w}"/>`;
 const eyes=(y=34,d=10)=>[32-d,32+d].map(x=>oval(x,y,2.1,2.65,dark)+circle(x-.55,y-.95,.72,'white')).join('');
 const cheeks=(y=39,d=14)=>oval(32-d,y,3.8,2,blush)+oval(32+d,y,3.8,2,blush);
 const snout=(y=39)=> oval(32,y,3.4,2.5,dark)+line(`M32 ${y+2}v2q-3 4-6 0m6 0q3 4 6 0`,1.5);
 const ears=(x,y,r,c,c2)=>[x,64-x].map(a=>circle(a,y,r,c)+circle(a,y,r*.58,c2)).join('');
 let body='', color, bg;
 const whiskers=()=>line('M16 38 6 36m10 6L7 44m41-6 10-2m-10 6 9 2',1.45);
 const faceWhite='#fff9ed', charcoal='#323343';
 switch(index<18 ? index%6 : index) {
  case 0:
    color='#f7832e';bg='#ffe0b5';
    body=path('M10 36Q8 23 11 11Q12 8 25 19Q33 16 39 19Q51 8 53 11Q56 24 54 36Z',color)
     +path('m14 16 8 7-8 6Zm36 0-8 7 8 6Z','#984022')
     +path('M7 40Q12 17 32 17Q52 17 57 40Q33 66 7 40Z',color)
     +path('M7 40Q17 31 32 42Q47 31 57 40Q51 53 32 54Q13 53 7 40Z','#fffcdf')
     +eyes(33)+cheeks(40,15)+snout(40);break;
  case 1:
    color='#56a6ec';bg='#c4e6ff';
    body=oval(32,34,22,23,'#264973')+path('M30 15q-4-10-10-7Q24 8 25 16M30 14q3-10 10-6l-6 7','#264973')
     +path('M13 39Q13 10 32 26Q51 10 51 39Q49 54 32 55Q15 54 13 39Z','#fffcf1')
     +eyes(33,9)+cheeks(39,13)+path('M25 39Q32 33 39 39Q32 47 25 39','#ff9d26');break;
  case 2:
    color='#6ac859';bg='#d6f0b5';
    body=ears(19,24,11,color,color)+oval(32,36,25,18,color)
     +oval(32,43,17,10,'#b7ea83')+ears(19,24,7.8,'#fffdeb','#fffdeb')
     +eyes(25,13)+cheeks(35,17)+line('M23 37Q32 47 41 37',2.2)+circle(29,32,.9,dark)+circle(35,32,.9,dark);break;
  case 3:
    color='#fcf5ff';bg='#e2d4ff';
    body=[22,42].map((x,i)=>`<g transform="rotate(${i?11:-11} ${x} 23)">${oval(x,20,7.5,16,color)+oval(x,19,3.6,11,'#ffb8c5')}</g>`).join('')
     +oval(32,38,21,17,color)+eyes(36,9)+cheeks(41,13)+snout(40);break;
  case 4:
    color='#b77144';bg='#ffe9a7';
    body=ears(16,21,9,color,'#6e3d2c')+oval(32,35,22,20,color)+oval(32,43,12,10,'#ffe7c0')+eyes(32)+cheeks()+snout(39);break;
  case 5:
    color='#ffe086';bg='#ffd4d9';
    body=circle(32,33,22,color)+path('M29 15Q19 3 32 12Q42 2 37 15',color)+eyes(31)+cheeks(37,14)+oval(32,39,7,4,'#ff882c')+line('M26 39q6 2 12 0',1);break;
  case 18:
    color='#9985ce';bg='#eae0ff';
    body=path('M11 33 12 11Q12 8 25 19Q32 17 39 19Q52 8 52 11L53 33Z',color)
     +path('m15 15 7 6-7 6Zm34 0-7 6 7 6Z','#ffb8d2')
     +oval(32,36,22,18,color)+path('M27 19l2 7 3-8 3 8 2-7','#645191')
     +oval(32,42,13,10,faceWhite)+whiskers()+eyes(33)+snout(39);break;
  case 19:
    color='#c27542';bg='#c2ecd8';
    body=path('M25 14Q6 10 5 35Q6 49 17 39L32 27L47 39Q58 49 59 35Q58 10 39 14Z',color)
     +oval(32,34,20,21,faceWhite)+oval(42,29,9,12,'#dc9359')
     +oval(32,46,3.8,5.5,'#f46b7d')+eyes(31)+snout(38)
     +circle(23,39,1,'#b98554')+circle(20,37,1,'#b98554');break;
  case 20:
    bg='#fbd9e9';
    body=ears(16,18,9,charcoal,charcoal)+oval(32,34,23,20,'#fffefa')
     +'<g transform="rotate(32 21 33)">'+oval(21,33,6.6,8.5,charcoal)+'</g>'
     +'<g transform="rotate(-32 43 33)">'+oval(43,33,6.6,8.5,charcoal)+'</g>'
     +circle(21,32,1.8,'white')+circle(43,32,1.8,'white')+cheeks(42,15)+snout(40);break;
  case 21:
    color='#98a9c5';bg='#d6f1fd';
    body=ears(14,24,12,color,'#f7d1d6')+oval(32,34,20,20,color)
     +path('M24 19Q26 10 32 12L30 15Q36 9 42 13L38 19',color)
     +oval(32,45,11,8,'#eef5ff')+eyes(32)+cheeks(39,13)
     +oval(32,36,5.5,7,charcoal)+line('M29 46Q32 49 35 46');break;
  case 22:
    color='#ffca55';bg='#fff0bb';
    body=Array.from({length:12},(_,i)=>circle(32+18*Math.sin(i*Math.PI/6),32+18*Math.cos(i*Math.PI/6),9,'#d76f2e')).join('')
     +ears(18,21,5.8,color,'#c7803e')+oval(32,34,18,17,color)+eyes(32,8)
     +oval(27,41,7,6,faceWhite)+oval(37,41,7,6,faceWhite)+snout(37);break;
  case 23:
    color='#ff9f3f';bg='#ffdec7';
    body=ears(16,19,8,charcoal,'#ffbb90')+oval(32,34,23,20,color)
     +path('M23 16 26 24 28 15 32 27 36 15 38 24 41 16Q32 12 23 16M10 28l9 4-10 1m45-5-9 4 10 1M9 35l10 3-8 2m44-5-10 3 8 2',charcoal)
     +oval(32,44,16,10,faceWhite)+eyes(33)+snout(39);break;
  case 24:
    color='#95674d';bg='#e1ddff';
    body=path('M13 25 9 10 25 17H39L55 10 51 25',color)+oval(32,34,23,21,color)
     +ears(22,31,11,faceWhite,'#ffc251')+ears(22,31,4.7,charcoal,charcoal)
     +circle(20.8,29.3,1.5,'white')+circle(40.8,29.3,1.5,'white')
     +path('M27 38 32 35 37 38 32 45Z','#ffac30')
     +path('M22 45l3 5 3-5m8 0 3 5 3-5','#ebc694');break;
  case 25:
    color='#ffa6b7';bg='#fce7d3';
    body=path('M10 30Q4 4 26 18L32 25 38 18Q60 4 54 30Z','#e36587')
     +oval(32,35,23,20,color)+eyes(31,11)+cheeks(39,16)
     +oval(32,42,11,8,'#f56c90')+circle(28,42,2,'#9b3353')+circle(36,42,2,'#9b3353');break;
  case 26:
    color='#b6abba';bg='#dcf3d9';
    body=ears(16,20,12,color,'#ffbdcc')+oval(32,36,19,18,color)
     +oval(32,43,12,10,faceWhite)+eyes(33,8)+whiskers()
     +oval(32,40,4,3,'#ea7999')+line('M29 46q3 3 6 0',1.5);break;
  case 27:
    color='#91563e';bg='#ffe7a7';
    body=ears(13,34,9,color,'#ffc391')+circle(32,32,22,color)
     +path('M25 14Q19 7 25 7L32 10Q38 5 39 9L35 14',color)
     +ears(23,31,10,'#ffd3a0','#ffd3a0')+oval(32,43,15,11,'#ffd3a0')
     +eyes(30,8)+circle(30,37,1,dark)+circle(34,37,1,dark)+line('M24 42Q32 51 40 42',2);break;
  case 28:
    color='#ffbace';bg='#d5effe';
    body=path('M18 29Q0 21 10 15L21 23M46 29Q64 21 54 15L43 23M18 30Q-3 24 6 36L16 37M46 30Q67 24 58 36L48 37M19 38Q0 43 12 49L22 44M45 38Q64 43 52 49L42 44','#f35b90')
     +oval(32,34,20,16,color)+eyes(32)+cheeks(38,13)+line('M27 38Q32 43 37 38',1.8);break;
  case 29:
    color='#5196bf';bg='#b3e8f4';
    body=path('M26 20Q25 12 38 5L39 21M14 33 4 41 17 42M50 33 60 41 47 42',color)
     +oval(32,34,22,20,color)+path('M11 39Q32 31 53 39Q48 55 32 54Q16 55 11 39',faceWhite)
     +eyes(31,12)+path('M21 39Q32 42 43 39Q32 59 21 39',charcoal)
     +path('M24 39.5 27 43 30 40 33 44 36 40 38 43 40 39.5','#fff');break;
 }
 const tint=index>=6&&index<18?`;filter:hue-rotate(${Math.floor(index/6)*46}deg)`:'';
 return `<svg class="avatar" aria-hidden="true" viewBox="0 0 64 64" style="background:${bg}${tint}">${body}</svg>`;
}
