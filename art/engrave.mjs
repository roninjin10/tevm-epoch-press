import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
// Original three-colour plates. Work in paper coordinates, then roughen the ink.
function engrave(kind){
  const c=document.createElement('canvas'), s=2,W=680,H=420
  c.width=W*s;c.height=H*s
  const g=c.getContext('2d',{willReadFrequently:true})
  g.scale(s,s);g.lineJoin='round';g.lineCap='round'
  let seed=936674
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const r=(a,b)=>a+(b-a)*rnd(),j=a=>r(-a,a)
  const ink='#222421',paper='#faf8f1',red='#e65529',gray='#aaa89f'
  function stroke(pts,w=1,color=ink,fill){
    g.beginPath()
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(w){g.strokeStyle=color;g.lineWidth=w;g.stroke()}
  }
  function line(x,y,X,Y,w=.8,color=ink){
    stroke([x,y,(x+X)*.5+j(.44),(y+Y)*.5+j(.44),X,Y],w,color)
  }
  const poly=(a,col=paper,w=1)=>stroke(a,w,ink,col)
  function dot(x,y,a,b=a,col=ink){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}
  function rect(x,y,w,h,col=ink){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function hatch(pts,spacing=2,slope=.66,width=.7,col=ink) {
    g.save();stroke(pts,0);g.closePath();g.clip()
    const xs=pts.filter((_,i)=>!(i%2)),ys=pts.filter((_,i)=>i%2)
    const top=Math.min(...ys),bottom=Math.max(...ys),d=(bottom-top)*slope
    for(let x=Math.min(...xs)-Math.abs(d);x<Math.max(...xs)+Math.abs(d);x+=spacing*r(.75,1.25))line(x,top,x+d,bottom,width*r(.5,1.4),col)
    g.restore()
  }
  dot(237,166,137,137,kind===1?'#cf7434':kind===2?'#658886':red)
  for(let i=0;i<6000;i++){
    const t=r(0,6.29),d=137*Math.pow(rnd(),.48)
    dot(237+Math.cos(t)*d,166+Math.sin(t)*d,r(.07,.55),r(.09,.48),'#f8e3c57a')
  }
  // Chiselled cloud streaks
  for(const [cx,cy,l] of [[139,139,70],[531,145,64],[114,172,38],[506,163,30],[427,102,30]]){
    for(let i=0;i<11;i++){
      const y=cy+j(5),x=cx+j(l)
      line(x,y,x+r(7,l),y+j(.45),r(.26,.8),x<145||x>416?gray:paper)
    }
  }
  for(const [x,y,d] of [[95,113,10],[121,90,13],[146,98,6],[476,57,7],[504,72,10],[535,84,5]]){
    g.save();g.translate(x,y);g.rotate(j(.5))
    poly([-d,-d*.4,-d*.4,-d*.38,0,-1,d*.36,-d*.54,d,-d*.65,d*.39,-d*.35,0,2,-d*.45,-d*.25],ink,.5);g.restore()
  }
  const ridge=(y,f,h,a,b,col,space)=>{
    let pts=[a+60,y+48]
    for(let x=a;x<=b;x+=3)pts.push(x,y+Math.sin(x/f)*h+Math.sin(x/12)*2+j(2))
    pts.push(b-60,y+48)
    poly(pts,col,.55);hatch(pts,space,-1.3,.54)
  }
  ridge(264,34,19,39,612,paper,4)
  ridge(237,25,14,21,644,paper,2.4)
  function shrub(x,y,w,h,dark=1){
    for(let i=0;i<w*h*.026;i++){
      const a=r(0,Math.PI*2),rad=Math.sqrt(rnd()),xx=x+w*rad*Math.cos(a),yy=y+h*rad*Math.sin(a),sun=(yy-y)/h+.38*(xx-x)/w
      dot(xx,yy,r(2,5),r(2,5),sun>-.55 || rnd()<dark*.5?ink:paper)
      for(let k=0;k<8;k++){
        const sx=xx+j(5),sy=yy+j(5)
        line(sx,sy,sx+r(.3,2),sy-r(0,2),r(.3,1.6),rnd()<(sun>0?.81:.58)*dark?ink:paper)
      }
    }
  }
  function pine(x,y,h,w){
    line(x,y,x,y-h,2)
    const profile=t=>w*Math.pow(Math.sin(Math.PI*Math.pow(t,1.6)),.65)
    for(let i=0;i<h*3;i++){
      const t=r(.02,.99),a=profile(t),yy=y-h+h*t*.89
      line(x+j(.9),yy,x+a*j(1.1),yy-r(0,11*t),r(.7,2.4))
    }
    for(let i=0;i<w*h*.24;i++){
      const t=r(.03,.98),a=profile(t),yy=y-h+h*t*.89,xx=j(a)
      line(x+xx,yy,x+xx+j(1.8),yy-r(.6,4),r(.35,1.8),rnd()<(xx<0?.72:.92)?ink:paper)
    }
  }
  for(let i=0;i<46;i++){
    const x=r(50,615),y=r(269,300),h=r(8,21)
    poly([x,y-h,x+7,y-h-4,x+21,y-h-3,x+25,y-h,x+25,y,x,y])
    rect(x+10,y-h,15,h);rect(x+3,y-h+3,2,5)
  }
  for(const [x,y,h,w] of [[105,312,80,7],[141,304,122,10],[162,303,162,12],[180,309,117,9],[532,298,131,12],[556,318,178,14],[581,323,136,9],[603,325,72,8]])pine(x,y,h,w)
  for(let i=0;i<40;i++)shrub(r(67,609),r(289,310),r(8,29),r(10,22))
  function temple(){
    // Front and return façades share the high, near corner.
    const dx=x=>(414-x)*.104,dy=x=>(x-414)*.35
    function band(x,X,y,h,offset,color=paper,w=1){
      poly([x,y+offset(x),X,y+offset(X),X,y+offset(X)+h,x,y+offset(x)+h],color,w)
    }
    const face=[206,145+dx(206),414,145,414,289,206,290]
    poly(face,ink)
    const side=[414,145,511,180,511,286,414,289]
    poly(side,ink)
    for(let i=0;i<64;i++)line(213+i*3,174+dx(213+i*3),213+i*3,283,r(.25,.8),'#6d6d62')
    for (const x of [248,307,378]){
      const y=182+dx(x)
      poly([x,y,x+22,y-2,x+22,277,x,278],'#68685f')
      rect(x+4,y+6,15,92,ink)
      line(x+5,y+5,x+5,275,.76,paper)
    }
    function column(x,y,b,w,shade){
      const shape=[x-w*.46,y,x+w*.4,y,x+w*.53,b,x-w*.54,b]
      poly(shape,shade?'#cfcbc0':paper,1.5)
      hatch([x,y,x+w*.42,y,x+w*.55,b,x-w*.1,b],1,.14,.68)
      for(let i=0;i<9;i++){
        const t=i/9-.46,X=x+t*w,Y=x+t*w*.81
        line(Y,y,X,b,r(.6,1.3))
        if(i<6)line(Y+.6,y+4,X+.75,b-1,.48,paper)
        if(rnd()<.8)line(Y-1,y+j(4)+7,X-.8,b-r(12,60),.55)
      }
      for(let t=0;t<3;t++)line(x-w*.5,b-(b-y)*(.2+.24*t),x+w*.48,b-(b-y)*(.2+.24*t)-.6,.52)
      for(const [yy,ww,h,col] of [[b-3,1.08,3,paper],[b,1.22,4,paper],[b+4,1.35,3,ink],[y-9,1.44,4,paper],[y-5,1.18,3,paper],[y-2,1,3,ink],[y+1,1,2,paper]]){
        poly([x-ww*w/2,yy,x+ww*w/2,yy,x+ww*w/2,yy+h,x-ww*w/2,yy+h],col,1)
        rect(x+.13*w,yy,w*(ww/2-.13),h)
      }
      poly([x-w*.4,y+4,x+w*.42,y+4,x+w*.43,y+26,x-w*.4,y+7],ink,0)
    }
    for(let x=506;x>422;x-=17) column(x,156+dy(x),282,11.5,true)
    for(let i=0;i<6;i++){const x=210+i*39.5;column(x,153+dx(x),281+dx(x)*.22,20+i*.85,false)}
    // Frieze, cornices and dentils
    for(const [x,X,f] of [[414,523,dy],[189,421,dx]]){
      for(const [y,h,col] of [[108,8,paper],[116,4,ink],[120,14,paper],[134,3,ink],[137,8,paper],[144,2,ink]]){
        band(x,X,y,h,f,col)
        for(let i=x;i<X-1;i+=r(1,4))if(rnd()>.3)line(i,y+f(i),i-2,y+f(i)+h,r(.28,1.1))
      }
      for(let i=x+3;i<X-4;i+=f===dy?8:13){
        band(i,i+5,120,12,f,ink,.4)
        line(i+1,121+f(i),i+1,130+f(i),.6,paper)
        band(i-1,i+3,113,4,f,ink,.4)
      }
    }
    const roof=[180,134,291,58,422,107,523,145,393,89,291,58]
    poly([291,58,397,90,526,144,417,108],'#87877e')
    hatch([291,58,397,90,526,144,417,108],1.9,-.42,1.3)
    for(let i=0;i<10;i++)line(301+i*10,61+i*3.2,421+i*11,108+i*4,.72,paper)
    poly([179,134,291,55,425,107,425,112,181,139],paper,2)
    poly([194,129,292,64,409,105],ink,1)
    const p=[210,123,292,71,392,104]
    poly(p,paper);hatch(p,1.7,.54,.7)
    for(let i=0;i<65;i++){
      const x=r(225,373),h=14*(1-Math.abs(x-295)/89)
      line(x,120-dx(210)+dx(x),x-j(3),119-dx(210)+dx(x)-r(2,h),r(.5,2))
    }
    // Carved medallion
    dot(294,95,16,16,ink);dot(294,95,14,14,paper);dot(294,95,12,12,ink)
    for(let i=0;i<14;i++){let a=i*.45;line(294+Math.cos(a)*5,95+Math.sin(a)*5,294+Math.cos(a)*10,95+Math.sin(a)*10,.8,paper)}
    dot(294,95,4,4,paper)
    for(let i=0;i<3;i++){
      line(177,133-i*2,291,54-i*2,1.25);line(291,54-i*2,427,107-i*2,1.3)
    }
    for(let i=0;i<5;i++)line(423+i,109,523+i,146,1.2)
    for(let i=0;i<10;i++){
      const y=285+i*5.3,x=192-i*7,X=431+i*6
      poly([x,y+6,X,y,517+i*5,y+3,517+i*5,y+9,x,y+12],paper,.8)
      poly([x,y+8,X,y+2,X,y+5,x,y+10],ink,.4)
      poly([X,y+2,517+i*5,y+4,517+i*5,y+9,X,y+6],ink,1)
      for(let a=0;a<32;a++){
        const k=r(x,X);line(k,y+8-6*(k-x)/(X-x),k+r(1,9),y+8-6*(k-x)/(X-x),r(.22,.85),paper)
      }
    }
  }
  function beacon(){
    for(let i=0;i<2;i++){
      let x=275+i*110,y=226+i*13
      poly([x,y,x+31,y-29,x+105,y-28,x+130,y,x+130,300,x,300])
      poly([x+31,y-29,x+105,y-28,x+130,y,x+56,y],ink)
      for(let a=0;a<9;a++)rect(x+11+a*13,y+9,6,21)
      hatch([x+54,y,x+130,y,x+130,300,x+54,300],2,0,.9)
    }
    const shape=[300,295,321,103,378,103,398,295]
    poly(shape,paper,2);hatch([345,295,355,104,378,104,398,295],2,.14,1.3)
    for(let i=0;i<3;i++){
      const y=110+i*68
      poly([320-i*7,y,379+i*7,y,382+i*7,y+29,317-i*7,y+29],red)
      rect(338,y+36,10,18)
    }
    rect(308,98,83,10);rect(316,61,66,40)
    for(let i=0;i<5;i++)rect(320+i*10,64,8,32,paper)
    poly([307,62,348,32,391,62],ink);line(348,18,348,43,2);dot(348,26,4)
    for(let i=0;i<15;i++)line(306+i*6,99,306+i*6,85,1.4)
    line(305,85,392,85,2)
    for(let i=0;i<3;i++)ridge(290+12*i,49,13,97,564,paper,1.9)
  }
  function mill(){
    poly([263,307,295,122,395,122,429,307],paper,2)
    hatch([359,303,364,123,395,123,429,303],1.7,.2,1)
    for(let i=0;i<3;i++)rect(323,166+i*57,14,26)
    poly([275,136,300,89,348,68,397,89,410,136],ink)
    for(let i=0;i<4;i++){
      g.save();g.translate(335,132);g.rotate(.58+i*1.570796327)
      line(0,0,150,0,5);poly([41,1,147,1,147,31,52,22],paper,2)
      for(let k=0;k<13;k++)line(44+k*8,0,53+k*7.8,22+k*.7,1.8)
      for(let k=0;k<4;k++)line(48,k*5,147,k*7,1.4)
      g.restore()
    }
    dot(335,132,10);dot(335,132,5,5,paper)
    ridge(302,46,8,53,608,paper,2)
  }
  ;[temple,beacon,mill][kind]()
  for(let i=0;i<28;i++){
    const x=i<12?r(68,158):r(496,600)
    shrub(x,318+j(11),r(7,30),r(15,30))
  }
  // Olive trees and pen-cut grassy banks
  function olive(x,y,k){
    for(let i=0;i<16;i++){
      const X=x+j(56)*k,Y=y-r(54,106)*k
      stroke([x+j(5),y,x+j(4),y-38*k,X,Y],r(1,5)*k)
      shrub(X,Y,r(14,32)*k,r(9,29)*k)
    }
  }
  olive(508,332,.91);olive(114,332,.75)
  for(let i=0;i<3100;i++){
    const x=r(15,668),d=Math.abs(x-342)/335
    const y=334+j(23)*(1-d*d)+12*(1-d)+6*Math.sin(x/31)
    if(x>180 && x<452 && y<338)continue
    line(x,y,x+r(1,12),y-r(.1,2),r(.23,1.5))
  }
  for(let i=0;i<52;i++){
    const x=i<25?r(59,230):r(429,616),y=r(337,366)
    for(let k=0;k<28;k++){
      const h=r(3,26),a=j(21)
      stroke([x,y,x+a*.42,y-h*.66,x+a,y-h],r(.43,1.8))
    }
  }
  function person(x,y,k,f){
    g.save();g.translate(x,y);g.scale(k*f,k)
    line(0,-33,0,-8,13,paper);dot(1,-36,5,6,paper);line(-4,0,24,1,1.2);dot(1,-36,3.6,4.2)
    poly([-3,-32,4,-32,6,-28,5,-17,7,-8,4,-7,1,-17,-2,-7,-7,-7,-5,-22,-6,-28],ink)
    line(-2,-14,-5,0,3);line(2,-13,4,0,2.75)
    line(-4,-27,-7,-19,2.3);line(3,-28,7,-18,2.2)
    line(-3,-30,-4,-22,.84,paper);line(-2,-18,-4,-9,.63,paper)
    g.restore()
  }
  for(const p of [[234,293,.72,1],[248,292,.67,-1],[343,292,.62,1],[312,316,.83,-1],[380,311,.77,1],[395,312,.87,-1],[196,343,1,-1],[215,345,1.16,1],[277,360,1.28,1],[296,357,1.09,1],[446,343,1.1,-1],[467,345,.95,-1]])person(...p)
  for(let i=0;i<550;i++){
    const x=r(84,550),y=r(360,391)
    if(rnd()<(1-Math.abs(x-318)/310)*(391-y)/32)line(x,y,x+r(1,22),y+j(1),r(.2,1))
  }
  // Dry ink and displaced edges; leave the paper transparent.
  const im=g.getImageData(0,0,c.width,c.height),a=im.data,b=a.slice()
  for(let i=0;i<a.length;i+=4){
    const pos=i+(Math.round(j(1))*c.width+Math.round(j(1)))*4
    for(let t=0;t<4;t++)a[i+t]=b[pos+t]
    if(a[i]>238&&a[i+1]>235)a[i+3]=0
    else if(rnd()<.082)a[i+3]*=rnd()
  }
  g.putImageData(im,0,0)
  return c.toDataURL('image/webp',.92)
}
const b=await chromium.launch({args:['--no-sandbox']})
const p=await b.newPage()
for(const [i,key] of ['assembly','beacon','mill'].entries()){
  const url=await p.evaluate(engrave,i)
  writeFileSync('assets/'+key+'.webp',Buffer.from(url.split(',')[1],'base64'))
  if(!i){
    await p.setViewportSize({width:790,height:510})
    await p.setContent('<body style="margin:0;background:#faf8f1"><img width="790" src="'+url+'">')
    await p.screenshot({path:'review.png'})
  }
}
await b.close()
