import {distance,measure,format} from './geometry.js';
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const unit=v=>{const n=Math.hypot(...v)||1;return [v[0]/n,v[1]/n]};
const add=(p,v,k=1)=>[p[0]+v[0]*k,p[1]+v[1]*k];
export function triangleKind(p,tolerance=.035){
  if(p.length!==3)return '';
  const l=p.map((v,i)=>distance(v,p[(i+1)%3])).sort((a,b)=>a-b);
  if(l[0]<5||Math.abs(cross(sub(p[1],p[0]),sub(p[2],p[0])))<30)return '';
  const close=(a,b)=>Math.abs(a-b)/Math.max(a,b)<tolerance;
  if(close(l[0],l[2]))return 'đều';
  if(close(l[0],l[1])||close(l[1],l[2]))return 'cân';
  return '';
}
export function snapTriangle(points,index,tolerance){
  if(points.length!==3||index===undefined)return points;
  const a=points[(index+1)%3],b=points[(index+2)%3],p=points[index];
  const v=sub(b,a),length=Math.hypot(...v);if(length<5)return points;
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],normal=[-v[1]/length,v[0]/length];
  const equal=[add(mid,normal,length*Math.sqrt(3)/2),add(mid,normal,-length*Math.sqrt(3)/2)]
    .sort((x,y)=>distance(x,p)-distance(y,p))[0];
  let target=null;
  if(distance(equal,p)<=tolerance*1.5)target=equal;
  else{
    const projected=add(mid,normal,dot(sub(p,mid),normal));
    const candidates=[projected,...[a,b].map(center=>add(center,unit(sub(p,center)),length))]
      .filter(q=>Math.abs(cross(sub(b,a),sub(q,a)))>30)
      .sort((x,y)=>distance(x,p)-distance(y,p));
    if(candidates.length&&distance(candidates[0],p)<=tolerance)target=candidates[0];
  }
  return target?points.map((q,i)=>i===index?target:q):points;
}
export function shapeType(p,circle=false){
  if(circle)return 6;
  if(p.length===3)return 0;
  if(p.length!==4)return -1;
  const v=p.map((q,i)=>sub(p[(i+1)%4],q)),l=v.map(q=>Math.hypot(...q));
  if(l.some(n=>n<3))return -1;
  const parallel=(a,b)=>Math.abs(cross(unit(a),unit(b)))<.025;
  const a=parallel(v[0],v[2]),b=parallel(v[1],v[3]);
  const equal=l.every(n=>Math.abs(n-l[0])/Math.max(n,l[0])<.025);
  const right=v.every((q,i)=>Math.abs(dot(unit(q),unit(v[(i+1)%4])))<.025);
  if(a&&b&&equal&&right)return 1;
  if(a&&b&&right)return 2;
  if(a&&b&&equal)return 3;
  if(a&&b)return 4;
  if(a||b)return 5;
  return -1;
}
export function roundedAngles(angles){
  if(angles.length!==3)return angles.map(Math.round);
  const rounded=angles.map(Math.floor),remaining=180-rounded.reduce((s,n)=>s+n,0);
  const order=angles.map((n,i)=>({i,f:n-rounded[i]})).sort((a,b)=>b.f-a.f);
  for(let k=0;k<remaining&&k<3;k++)rounded[order[k].i]++;
  return rounded;
}
export const sideFormat=n=>Number(n).toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1});
function hitsSegment(box,a,b,pad){
  for(let i=0;i<=12;i++){
    const t=i/12,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
    if(x>box.x-pad&&x<box.x+box.w+pad&&y>box.y-pad&&y<box.y+box.h+pad)return true;
  }
  return false;
}
export function layoutLabels(points,{scale=1,sides=true,angles=true,names=true,bounds=[0,0,600,340]}={}){
  const m=measure(points),n=points.length,labels=[],arcs=[],leaders=[],boxes=[];
  const k=1/Math.max(.15,scale),center=[points.reduce((s,p)=>s+p[0],0)/n,points.reduce((s,p)=>s+p[1],0)/n];
  const segments=points.map((p,i)=>[p,points[(i+1)%n]]);
  const signed=points.reduce((s,p,i)=>s+cross(p,points[(i+1)%n]),0);
  const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
  function place(text,candidates,kind){
    const w=(text.length*7.2+7)*k,h=17*k;
    for(const [x,y] of candidates){
      const box={x:x-w/2,y:y-h/2,w,h};
      if(box.x<bounds[0]+3||box.y<bounds[1]+3||box.x+w>bounds[2]-3||box.y+h>bounds[3]-3)continue;
      if(boxes.some(b=>overlap(box,b)))continue;
      if(points.some(p=>overlap(box,{x:p[0]-9*k,y:p[1]-9*k,w:18*k,h:18*k})))continue;
      if(segments.some(([a,b])=>hitsSegment(box,a,b,2*k)))continue;
      boxes.push(box);labels.push({text,x,y,kind});return true;
    }
    return false;
  }
  if(sides)segments.forEach(([a,b],i)=>{
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],dir=unit(sub(b,a));
    let normal=[-dir[1],dir[0]];
    if(dot(normal,sub(mid,center))<0)normal=normal.map(v=>-v);
    const candidates=[];
    for(const off of [18,31,45,60,78])for(const slide of [0,-12,12,-24,24]){
      candidates.push(add(add(mid,normal,off*k),dir,slide*k));
    }
    place(sideFormat(m.sides[i])+' cm',candidates,'side');
  });
  if(angles){
    const rounded=roundedAngles(m.angles);
    points.forEach((p,i)=>{
      const prev=points[(i+n-1)%n],next=points[(i+1)%n],u=unit(sub(prev,p)),v=unit(sub(next,p));
      const radius=Math.min(18*k,distance(p,prev)*.26,distance(p,next)*.26);
      const a=add(p,u,radius),b=add(p,v,radius),angle=m.angles[i];
      arcs.push({d:'M'+a.join(' ')+' A'+radius+' '+radius+' 0 '+(angle>180?1:0)+' '+(signed>0?0:1)+' '+b.join(' ')});
      let bis=unit(add(u,v));if(angle>180)bis=bis.map(t=>-t);
      const tangent=[-bis[1],bis[0]],candidates=[];
      for(const off of [35,46,59,72])for(const slide of [0,-10,10]){
        candidates.push(add(add(p,bis,off*k),tangent,slide*k));
      }
      if(!place(rounded[i]+'°',candidates,'angle')){
        const outside=[];
        for(const off of [35,47,60,75,90])for(const slide of [0,-12,12,-25,25]){
          outside.push(add(add(p,bis,-off*k),tangent,slide*k));
        }
        if(place(rounded[i]+'°',outside,'angle')){
          const label=labels.at(-1);
          leaders.push({from:add(p,bis,radius*.9),to:[label.x,label.y]});
        }
      }
    });
  }
  if(names)points.forEach((p,i)=>{
    const dir=unit(sub(p,center)),t=[-dir[1],dir[0]],candidates=[];
    for(const off of [17,27,39,52,65])for(const slide of [0,-12,12,-24,24])candidates.push(add(add(p,dir,off*k),t,slide*k));
    place('ABCD'[i],candidates,'name');
  });
  return {labels,arcs,leaders};
}
