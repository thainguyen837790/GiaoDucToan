export const solids=[
  {name:'Hình lập phương',fields:[['a','Cạnh',6]],measure:({a})=>[6*a*a,a**3]},
  {name:'Hình hộp chữ nhật',fields:[['a','Dài',8],['b','Rộng',5],['h','Cao',6]],measure:({a,b,h})=>[2*(a*b+a*h+b*h),a*b*h]},
  {name:'Lăng trụ tam giác',fields:[['a','Cạnh đáy đều',6],['h','Chiều cao',8]],measure:({a,h})=>[Math.sqrt(3)*a*a/2+3*a*h,Math.sqrt(3)*a*a*h/4]},
  {name:'Hình chóp tứ giác đều',fields:[['a','Cạnh đáy',7],['h','Chiều cao',8]],measure:({a,h})=>[a*a+2*a*Math.hypot(h,a/2),a*a*h/3]},
  {name:'Hình trụ',fields:[['r','Bán kính',4],['h','Chiều cao',8]],measure:({r,h})=>[2*Math.PI*r*(r+h),Math.PI*r*r*h]},
  {name:'Hình nón',fields:[['r','Bán kính',4],['h','Chiều cao',8]],measure:({r,h})=>[Math.PI*r*(r+Math.hypot(r,h)),Math.PI*r*r*h/3]},
  {name:'Hình cầu',fields:[['r','Bán kính',5]],measure:({r})=>[4*Math.PI*r*r,4*Math.PI*r**3/3]}
];
export function solidDefaults(index){return Object.fromEntries(solids[index].fields.map(([key,,value])=>[key,value]))}

// Convex surfaces in model coordinates. The viewer projects and shades each face.
export function solidFaces(index,{a,b,h,r}){
  const prism=(lower,upper)=>[
    lower,upper,...lower.map((p,i)=>[p,lower[(i+1)%lower.length],upper[(i+1)%upper.length],upper[i]])
  ];
  const box=(x,z,y)=>[-1,1].map(s=>[[-x/2,s*y/2,-z/2],[x/2,s*y/2,-z/2],[x/2,s*y/2,z/2],[-x/2,s*y/2,z/2]]);
  if(index===0||index===1){const [lo,hi]=box(a,index===0?a:b,index===0?a:h);return prism(lo,hi)}
  if(index===2){
    const t=Math.sqrt(3)*a/2,base=[[-a/2,-t/3],[a/2,-t/3],[0,2*t/3]];
    return prism(base.map(([x,z])=>[x,-h/2,z]),base.map(([x,z])=>[x,h/2,z]));
  }
  if(index===3){
    const base=box(a,a,h)[0],tip=[0,h/2,0];
    return [base,...base.map((p,i)=>[p,base[(i+1)%4],tip])];
  }
  if(index===4||index===5){
    const ring=y=>Array.from({length:64},(_,i)=>[r*Math.cos(i*Math.PI/32),y,r*Math.sin(i*Math.PI/32)]);
    const base=ring(-h/2);
    if(index===4)return prism(base,ring(h/2));
    return [base,...base.map((p,i)=>[p,base[(i+1)%64],[0,h/2,0]])];
  }
  return [];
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
    const vertices=face.map(rotate);
    return {vertices,normal:n,depth:rotate(mid)[2],light:Math.max(0,Math.min(1,(-.45*n[0]+.7*n[1]+.55*n[2]+1)/2))};
  }).filter(f=>f.normal[2]>0.0001).sort((a,b)=>a.depth-b.depth);
}
