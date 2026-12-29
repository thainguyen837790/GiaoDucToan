export const solids=[
  {name:'Hình lập phương',fields:[['a','Cạnh',6]],measure:({a})=>[6*a*a,a**3]},
  {name:'Hình hộp chữ nhật',fields:[['a','Dài',8],['b','Rộng',5],['h','Cao',6]],measure:({a,b,h})=>[2*(a*b+a*h+b*h),a*b*h]}
];
export function solidDefaults(index){return Object.fromEntries(solids[index].fields.map(([key,,value])=>[key,value]))}
export function solidFaces(index,{a,b,h}){
  const x=a,z=index===0?a:b,y=index===0?a:h;
  const [lo,hi]=[-1,1].map(s=>[[-x/2,s*y/2,-z/2],[x/2,s*y/2,-z/2],[x/2,s*y/2,z/2],[-x/2,s*y/2,z/2]]);
  return [lo,hi,...lo.map((p,i)=>[p,lo[(i+1)%4],hi[(i+1)%4],hi[i]])];
}
export function projectSolid(faces,yaw,pitch){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
  function rotate([x,y,z]){const u=x*cy+z*sy,w=-x*sy+z*cy;return [u,y*cx-w*sx,y*sx+w*cx]}
  const center=faces.flat().reduce((s,p)=>s.map((v,i)=>v+p[i]),[0,0,0]).map(v=>v/Math.max(1,faces.flat().length));
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  return faces.map(face=>{
    const mid=face.reduce((s,p)=>s.map((v,i)=>v+p[i]/face.length),[0,0,0]);
    let normal=cross(sub(face[1],face[0]),sub(face[2],face[0]));
    if(dot(normal,sub(mid,center))<0)normal=normal.map(v=>-v);
    const length=Math.hypot(...normal)||1,n=rotate(normal.map(v=>v/length));
    return {vertices:face.map(rotate),normal:n,depth:rotate(mid)[2],light:Math.max(0,Math.min(1,(-.45*n[0]+.7*n[1]+.55*n[2]+1)/2))};
  }).filter(f=>f.normal[2]>0.0001).sort((a,b)=>a.depth-b.depth);
}
export const drawView={yaw:.65,pitch:.55,scale:10,origin:[240,235]};
export function drawProject([x,y,z]){
  const {yaw,pitch,scale,origin}=drawView;
  const u=x*Math.cos(yaw)+z*Math.sin(yaw),w=-x*Math.sin(yaw)+z*Math.cos(yaw);
  return [origin[0]+u*scale,origin[1]-(y*Math.cos(pitch)-w*Math.sin(pitch))*scale];
}
export function groundPoint([px,py]){
  const {yaw,pitch,scale,origin}=drawView;
  const u=(px-origin[0])/scale,w=(py-origin[1])/(scale*Math.sin(pitch));
  return [u*Math.cos(yaw)-w*Math.sin(yaw),u*Math.sin(yaw)+w*Math.cos(yaw)];
}
export function drawnBase(index,start,end){
  const size=n=>Math.max(1,Math.min(12,Math.round(Math.abs(n)*2)/2));
  const dx=end[0]-start[0],dz=end[1]-start[1];
  let a=size(dx),b=size(dz);
  if(index===0)a=b=size(Math.max(Math.abs(dx),Math.abs(dz)));
  return {dimensions:index===0?{a}:{a,b,h:4},center:[start[0]+Math.sign(dx||1)*a/2,start[1]+Math.sign(dz||1)*b/2]};
}
