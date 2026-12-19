function draw(canvas,portrait=false,w=0,jump=0,blink=false){
 let c=canvas.getContext('2d'),seed=52+w,rand=()=> (seed=seed*16807%2147483647)/2147483647
 function r(x,y,a,b,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),a,b)}
 function bot(x,y){
 const pal={k:'#161d17',w:'#f0f0e9',b:'#b2c4b2',d:'#647367',m:'#a3d7a9',t:'#59825e',o:'#dc9488'}
 ;['       kk       ','      kmmk      ','       kk       ','   kkkkkkkkkk   ','  kwwwwwwwwwbk  ',' kwbbbbbbbbbbdk ',' kwwkkkkkkkkwbk ','kkwkddddddddkbkk','kmwkkkmkkmkkkbmk','ktwkkkmkkmkkkbtk','kkwkkkkkkkkkkbkk','  kbwwwwwwwwdk  ','   kkkkkkkkkk   ','  kbkooooomkbk  ',' kwkkbwwwbdkkwk ',' kbkkbwmwbdkkbk ',' kk kddddddk kk ','   kkkk  kkkk   ','  kbbbk  kbbbk  ','  kkkkk  kkkkk  '].forEach((line,j)=>[...line].forEach((p,i)=>{if(pal[p])r(x+i,y+j,1,1,pal[p])}))
 }
 if(portrait){r(0,0,24,24,'#26352b');r(3,5,1,1,'#92c99d');r(20,3,2,2,'#eeafa6');bot(4,3);return}
 let g=c.createLinearGradient(0,0,0,55);['#38292d','#905f59','#c28c7b','#f2c5a0'].forEach((v,i)=>g.addColorStop(i/3,v));r(0,0,300,80,g)
 for(let i=0;i<52;i++){let x=rand()*300,y=rand()*25;r(x,y,1,1,'#f6dfd2');if(i%8===0){r(x-1,y,3,1,'#fff');r(x,y-1,1,3,'#fff')}}
 for(let y=-10;y<=10;y++){let a=Math.round(Math.sqrt(106-y*y));r(208-a,25+y,a*2,1,'#f0d4a5');if(y<4)r(209-a,25+y,a*2-2,1,'#fae2bc')}
 for(let [x,y] of [[148,20],[214,29],[253,13],[181,33],[130,34]])for(let i=0;i<8;i++)r(x+rand()*22,y-i%3,5+Math.floor(rand()*12),1,'#efc8a9')
 for(let j=0;j<3;j++){
 let height=0
 for(let x=0;x<300;x++){
 height=height*.89+rand()*2-1
 let y=43+j*8+Math.sin(x*.074+j)*6+Math.cos(x*.15+j*2)*3+height
 if(j===0)y-=Math.max(0,13-Math.abs(x-168)*.8)
 r(x,y,1,48,['#7a7569','#515e50','#344639'][j])
 if(y<31)r(x,y,1,Math.floor(1+rand()*3),'#bca68f')
 }}
 function tree(x,y,h,color){
 r(x,y-h,1,h,color)
 for(let i=1;i<h*.86;i++){let a=Math.floor((i%5+i*.44)*.44);r(x-a,y-h+i,a*2+1,1,color)}
 }
 for(let i=0;i<95;i++)tree(rand()*300,67,8+rand()*17,'#263e31')
 for(let x of [123,140,151,178,267,279,292,301])tree(x,69,18+rand()*35,'#162a1e')
 for(let x=182;x<300;x++){let y=59+Math.max(0,214-x)*.48+Math.sin(x*.18)*1.6+rand()*2;r(x,y,1,32,'#161e19');r(x,y,1,Math.floor(5+rand()*7),'#314637');r(x,y,1,Math.floor(2+rand()*4),'#53795a');r(x,y,1,2,'#8fba88');if(rand()<.17)r(x,y-2,1,2,'#b5cd98')}
 r(255,32,1,28,'#efe8dd');r(256,32,11,7,'#e99d91');r(263,34,8,7,'#bd665e');r(259,34,3,3,'#f9d4af')
 c.save();c.translate(218,20-jump);c.scale(2,2);bot(0,0);if(blink){r(6,8,1,1,"#161d17");r(9,8,1,1,"#161d17")}c.restore()
 canvas.style.filter='hue-rotate('+[0,12,-10,17,-16][w%5]+'deg)'
}
