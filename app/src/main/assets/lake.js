// Offline canvas renderer for the articulated lake landing.
function playLakeLanding(canvas,trip,finish){
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lake=new Image(),atlas=new Image(),g=canvas.getContext('2d');
  const connected=()=>canvas.isConnected&&lakeTrip===trip&&trip.stage==='landing';
  function complete(){if(connected())finish();}
  if(!g||reduced){complete();return;}
  lake.src='lake_dock.jpg';atlas.src='lake_rig.png';
const mix=(a,b,q)=>a+(b-a)*q,clamp=n=>Math.max(0,Math.min(1,n));
function smooth(a,b,x){const q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
function curve(keys,x){
  function slope(i){
    if(i===keys.length-1)return 0;
    const a=keys[i],b=keys[i+1],next=(b[1]-a[1])/(b[0]-a[0]);
    if(i===0)return next;
    const prev=(a[1]-keys[i-1][1])/(a[0]-keys[i-1][0]);
    return prev*next>0?2*prev*next/(prev+next):0;
  }
  for(let i=1;i<keys.length;i++)if(x<keys[i][0]){
    const [t0,y0]=keys[i-1],[t1,y1]=keys[i],dt=t1-t0,u=clamp((x-t0)/dt);
    return mix(y0,y1,u*u*(3-2*u))+dt*u*(1-u)*((1-u)*slope(i-1)-u*slope(i));
  }
  return keys.at(-1)[1];
}
function slice(x,y,w,h){const p=atlas.width/400;g.drawImage(atlas,x*p,y*p,w*p,h*p,x,y,w,h)}
function pose(x){
  const lift=Math.sin(x*4.4-.7)*2.2*(1-smooth(1,3,x));
  const breath=Math.sin((x-4.5)*3)*smooth(4.5,5.5,x);
  return {x:curve([[0,-54],[2,51],[3.62,91],[4.28,98],[7,98]],x),y:curve([[0,51],[2,125],[3.62,179],[4.07,188],[4.7,181],[5.22,182],[7,182]],x)+lift+breath*.85,
  s:mix(.74,1.13,smooth(0,3.85,x)),pitch:curve([[0,-.045],[2.3,-.085],[3.23,-.125],[3.86,-.048],[4.22,.016],[4.93,0]],x)+breath*.005};
}
function point(p,x,y){return {x:p.x+p.s*(103+(x-103)*Math.cos(p.pitch)-(y-112)*Math.sin(p.pitch)),y:p.y+p.s*(112+(x-103)*Math.sin(p.pitch)+(y-112)*Math.cos(p.pitch))}}
function wing(p,x,far){
  const fold=smooth(3.64,5.36,x),beat=4.4*x+(far?.14:0);
  const amplitude=1-smooth(1.6,3.05,x);
  const anchor=point(p,far?138:143,far?99:101);
  const angle=mix(-.38+.27*Math.sin(beat)*amplitude+.23*smooth(1.85,3.45,x),-.88,fold)+(far?.15:0);
  const bend=15*Math.sin(beat-.8)*amplitude+9*smooth(2.1,3.55,x)-14*smooth(3.7,5.15,x);
  g.save();g.translate(anchor.x,anchor.y);g.scale(p.s,p.s);g.rotate(angle+p.pitch);
  g.scale(mix(far?.62:.71,.50,fold),mix(far?.59:.66,.36,fold));
  g.translate(-364,-150);
  // Bend the continuous feather surface progressively away from its shoulder.
  const offset=u=>bend*Math.pow(clamp((364-u)/160),1.8);
  const ratio=atlas.width/400;
  for(let left=201;left<400;left+=8){
    const w=Math.min(8,400-left),dy=offset(left),shear=(offset(left+w)-dy)/w;
    g.save();g.transform(1,shear,0,1,0,dy-shear*left);
    g.drawImage(atlas,left*ratio,0,w*ratio,199*ratio,left,0,w+.32,199);
    g.restore();
  }
  g.restore();
}
function hindleg(p,x,far){
  const contact=far?4.08:3.98;
  const reach=smooth(far?2.52:2.35,contact,x);
  const hip=point(p,far?76:86,110);
  const tucked=point(p,far?48:58,157);
  const hoof={x:mix(tucked.x,far?171:192,reach),y:mix(tucked.y,far?399:406,reach)-7*Math.sin(Math.PI*reach)};
  const pitch=mix(.52,0,reach);
  const size=p.s*(far?.92:1);
  const ankle={x:hoof.x-size*(5*Math.cos(pitch)-8*Math.sin(pitch)),y:hoof.y-size*(5*Math.sin(pitch)+8*Math.cos(pitch))};
  const dx=ankle.x-hip.x,dy=ankle.y-hip.y,dist=Math.hypot(dx,dy);
  const a=46*size,b=42*size;
  const along=Math.min(dist,(a*a-b*b+dist*dist)/(2*dist));
  const side=Math.sqrt(Math.max(0,a*a-along*along));
  const hock={x:hip.x+(along*dx-side*dy)/dist,y:hip.y+(along*dy+side*dx)/dist};
  // Keep the hoof pinned; skin three connected segments through the hock and fetlock.
  const src=[[307,222],[270,300],[302,366],[315,388]],dst=[hip,hock,ankle,hoof];
  const angle=src.slice(0,-1).map(([sx,sy],i)=>Math.atan2(dst[i+1].y-dst[i].y,dst[i+1].x-dst[i].x)-Math.atan2(src[i+1][1]-sy,src[i+1][0]-sx));
  function edge(y){
    const i=y<300?0:y<366?1:2, f=(y-src[i][1])/(src[i+1][1]-src[i][1]);
    const cx=mix(src[i][0],src[i+1][0],f), px=mix(dst[i].x,dst[i+1].x,f), py=mix(dst[i].y,dst[i+1].y,f);
    const r=y<333?mix(angle[0],angle[1],smooth(287,313,y)):mix(angle[1],angle[2],smooth(356,376,y));
    const k=size*.52,ux=k*Math.cos(r),uy=k*Math.sin(r);
    return {x:px+(246-cx)*ux,y:py+(246-cx)*uy,ux,uy};
  }
  const ratio=atlas.width/400;
  for(let y=201;y<399;y+=3){
    const height=Math.min(3,399-y),e=edge(y),n=edge(y+height);
    g.save();g.transform(e.ux,e.uy,(n.x-e.x)/height,(n.y-e.y)/height,e.x,e.y);
    g.drawImage(atlas,246*ratio,y*ratio,101*ratio,height*ratio,0,0,101,height+.5);g.restore();
  }
}
function leg(p,x,front,far){
  if(!front){hindleg(p,x,far);return;}
  const contact=front?(far?3.78:3.62):(far?4.08:3.98);
  const reach=smooth(front?2.12:2.43,contact,x),dx=far?-10:0;
  const hip=point(p,(front?153:80)+dx,front?120:111);
  const planted={x:front?(far?267:283):(far?170:188),y:far?399:406};
  // Interpolate the foot in world coordinates; keep it planted while the torso settles.
  const tucked=point(p,(front?132:48)+dx,front?163:157);
  const toe={x:mix(tucked.x,planted.x,reach)+Math.sin(reach*Math.PI)*(front?4:-3),y:mix(tucked.y,planted.y,reach)-Math.sin(reach*Math.PI)*5};
  const ax=front?89:303,ay=222,bx=front?143:312,by=front?385:387;
  const vx=bx-ax,vy=by-ay,tx=toe.x-hip.x,ty=toe.y-hip.y;
  const len=Math.hypot(vx,vy),scaleY=Math.hypot(tx,ty)/len;
  g.save();g.translate(hip.x,hip.y);g.rotate(Math.atan2(ty,tx)-Math.PI/2);
  g.scale(p.s*(front?.44:.55)*(far?.88:1),scaleY);
  g.rotate(Math.PI/2-Math.atan2(vy,vx));g.translate(-ax,-ay);
  if(front)slice(0,201,199,199);else slice(201,201,199,199);g.restore();
}
function frame(x){
  const p=pose(x);
  g.setTransform(2,0,0,2,0,0);g.drawImage(lake,0,0,400,500);
  g.save();g.translate(p.x+119*p.s,402);g.scale(1,.11);const shade=g.createRadialGradient(0,0,3,0,0,83);shade.addColorStop(0,'rgba(41,28,24,'+(.08+.33*smooth(1.2,4,x))+')');shade.addColorStop(1,'rgba(41,28,24,0)');g.fillStyle=shade;g.fillRect(-90,-90,180,180);g.restore();
  wing(p,x,true);leg(p,x,false,true);leg(p,x,true,true);leg(p,x,false,false);leg(p,x,true,false);
  g.save();g.translate(p.x,p.y);g.scale(p.s,p.s);g.translate(103,112);g.rotate(p.pitch);g.translate(-103,-112);slice(0,0,199,199);g.restore();
  wing(p,x,false);

  }
  let previous=null;
  function tick(now){
    if(!connected())return;
    if(previous!==null&&!document.hidden)trip.elapsed=Math.min(7,(trip.elapsed||0)+Math.min(now-previous,100)/1000);
    previous=now;
    if(!document.hidden)frame(trip.elapsed||0);
    if(trip.elapsed>=7)complete();else requestAnimationFrame(tick);
  }
  Promise.all([lake.decode(),atlas.decode()]).then(()=>{if(connected())requestAnimationFrame(tick);}).catch(complete);
}
