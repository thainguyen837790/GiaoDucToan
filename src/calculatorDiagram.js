import {defaults,solveLesson} from './calculatorLesson.js';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
export function buildDiagram(shape,mode,raw){
  let v;
  try{v=solveLesson(shape,mode,raw).v}catch{v=solveLesson(shape,mode,defaults(shape,mode)).v}
  const {a,b,c,d,h,m,n,r}=v;
  let p=[],edges={},guides=[],circle=null,anchors={};
  const guide=(key,from,to)=>{guides.push([from,to]);anchors[key]=mid(from,to)};
  if(shape===0){
    if(mode==='p'){
      const x=(b*b+c*c-a*a)/(2*c),y=Math.sqrt(Math.max(0,b*b-x*x));
      p=[[0,0],[c,0],[x,-y]];edges={a:1,b:2,c:0};
    }else{p=[[0,0],[a,0],[a*.45,-h]];edges={a:0};}
  }
  if(shape===1){p=[[0,0],[a,0],[a,-a],[0,-a]];edges={a:0}}
  if(shape===2){p=[[0,0],[a,0],[a,-b],[0,-b]];edges={a:0,b:1}}
  if(shape===3){
    const x=mode==='p'?a*.8:m/2,y=mode==='p'?a*.6:n/2;
    p=[[0,-y],[x,0],[0,y],[-x,0]];
    if(mode==='p')edges={a:1};
  }
  if(shape===4){
    const height=mode==='p'?b*Math.sqrt(3)/2:h,slant=mode==='p'?b/2:h*.45;
    p=[[0,0],[a,0],[a+slant,-height],[slant,-height]];edges=mode==='p'?{a:0,b:1}:{a:0};
  }
  if(shape===5){
    const offset=mode==='p'?((c*c-d*d+(a-b)*(a-b))/(2*(a-b))):(a-b)/2;
    const height=mode==='p'?Math.sqrt(Math.max(0,c*c-offset*offset)):h;
    p=[[0,0],[a,0],[offset+b,-height],[offset,-height]];edges=mode==='p'?{a:0,b:2,c:3,d:1}:{a:0,b:2};
  }
  if(shape===6){
    const rad=mode==='p'?d/2:r,radius=Math.min(125,Math.max(16,rad*20));circle={center:[300,197],radius};
    const key=mode==='p'?'d':'r',from=mode==='p'?[300-radius,197]:[300,197],to=[300+radius,197];
    guides=[[from,to]];anchors[key]=mode==='p'?[300,197+radius]:[300+radius,197];
    return {points:[],circle,guides,anchors,controls:placeControls(anchors),scale:radius/rad};
  }
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
  const scale=Math.min(30,330/Math.max(maxX-minX,1e-9),205/Math.max(maxY-minY,1e-9));
  const map=([x,y])=>[300+(x-(minX+maxX)/2)*scale,198+(y-(minY+maxY)/2)*scale];
  const points=p.map(map);
  for(const [key,i] of Object.entries(edges))anchors[key]=mid(points[i],points[(i+1)%points.length]);
  if(shape===0&&mode==='s')guide('h',points[2],[points[2][0],points[0][1]]);
  if(shape===4&&mode==='s')guide('h',points[3],[points[3][0],points[0][1]]);
  if(shape===5&&mode==='s')guide('h',points[3],[points[3][0],points[0][1]]);
  if(shape===3&&mode==='s'){guide('m',points[3],points[1]);guide('n',points[0],points[2])}
  return {points,circle,guides,anchors,controls:placeControls(anchors,points),scale};
}
function placeControls(anchors,points=[]){
  const center=points.length?[points.reduce((s,p)=>s+p[0],0)/points.length,points.reduce((s,p)=>s+p[1],0)/points.length]:[300,198];
  const placed=[],out={};
  for(const [key,from] of Object.entries(anchors)){
    let dx=from[0]-center[0],dy=from[1]-center[1];
    if(key==='h'||key==='n'){dx=1;dy=0}
    const len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;
    const candidates=[];
    for(const gap of [49,67,88,110])for(const slide of [0,-35,35,-65,65]){
      candidates.push([Math.max(57,Math.min(543,from[0]+dx*gap-dy*slide)),Math.max(26,Math.min(374,from[1]+dy*gap+dx*slide))]);
    }
    let pos=candidates.find(([x,y])=>placed.every(p=>Math.abs(p[0]-x)>108||Math.abs(p[1]-y)>52))||candidates[0];
    placed.push(pos);out[key]={from,x:pos[0],y:pos[1]};
  }
  return out;
}
export const polygonPath=p=>p.length?'M'+p.map(q=>q.join(' ')).join(' L')+' Z':'';
export function alongPolygon(points,t){
  const lengths=points.map((p,i)=>dist(p,points[(i+1)%points.length])),total=lengths.reduce((a,b)=>a+b,0);
  let left=Math.min(1,Math.max(0,t))*total;
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length],l=lengths[i];
    if(left<=l||i===points.length-1){const f=l?Math.min(1,left/l):0;
      return {point:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],angle:Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,index:i,f,lengths,total}}
    left-=l;
  }
}
