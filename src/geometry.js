export const shapes = [
  {name:'Tam giác',points:[[210,250],[300,78],[390,250]],hint:'Tổng ba góc trong tam giác bằng 180°.'},
  {name:'Hình vuông',points:[[220,90],[380,90],[380,250],[220,250]],hint:'Bốn cạnh bằng nhau và bốn góc vuông.'},
  {name:'Hình chữ nhật',points:[[170,105],[430,105],[430,245],[170,245]],hint:'Bốn góc vuông và hai cặp cạnh đối diện bằng nhau.'},
  {name:'Hình thoi',points:[[300,65],[425,170],[300,275],[175,170]],hint:'Bốn cạnh bằng nhau.'},
  {name:'Hình bình hành',points:[[220,95],[440,95],[380,245],[160,245]],hint:'Hai cặp cạnh đối diện song song.'},
  {name:'Hình thang',points:[[235,95],[365,95],[440,245],[160,245]],hint:'Có một cặp cạnh đối diện song song.'},
  {name:'Hình tròn',points:[[300,170],[385,170]],hint:'Mọi điểm trên đường tròn cách tâm một khoảng bằng bán kính.'}
];
export const format = n=>Number(n.toFixed(2)).toLocaleString('vi-VN');
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function measure(points,circle=false) {
  if(circle) {
    const r=distance(points[0],points[1])/20;
    return {r,perimeter:2*Math.PI*r,area:Math.PI*r*r,sides:[],angles:[]};
  }
  const n=points.length;
  const sides=points.map((p,i)=>distance(p,points[(i+1)%n])/20);
  let signed=0;
  points.forEach((p,i)=>{let q=points[(i+1)%n];signed+=p[0]*q[1]-q[0]*p[1]});
  const angles=points.map((p,i)=>{
    const a=points[(i+n-1)%n],b=points[(i+1)%n];
    const u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]];
    const d=Math.hypot(...u)*Math.hypot(...v);
    if(!d)return 0;
    const angle=Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/d)))*180/Math.PI;
    return (u[1]*v[0]-u[0]*v[1])*signed<0?360-angle:angle;
  });
  return {sides,angles,perimeter:sides.reduce((a,b)=>a+b,0),area:Math.abs(signed)/800};
}
export function calculate(shape,values) {
  const v=values;
  if(Object.values(v).some(n=>!Number.isFinite(n)||n<=0))throw Error('Số đo phải lớn hơn 0.');
  let p,s,pf,sf;
  switch(shape) {
    case 0:{const {a,b,c}=v;if(a+b<=c||a+c<=b||b+c<=a)throw Error('Ba cạnh chưa tạo thành tam giác.');
      p=a+b+c;const t=p/2;s=Math.sqrt(t*(t-a)*(t-b)*(t-c));pf=a+' + '+b+' + '+c;sf='√('+[t,t-a,t-b,t-c].map(format).join(' × ')+')';break}
    case 1:p=4*v.a;s=v.a*v.a;pf='4 × '+v.a;sf=v.a+' × '+v.a;break;
    case 2:p=2*(v.a+v.b);s=v.a*v.b;pf='2 × ('+v.a+' + '+v.b+')';sf=v.a+' × '+v.b;break;
    case 3:case 4:{const side=shape===3?v.a:v.b;if(v.h>side)throw Error('Chiều cao không thể lớn hơn cạnh bên.');
      p=shape===3?4*v.a:2*(v.a+v.b);s=v.a*v.h;pf=shape===3?'4 × '+v.a:'2 × ('+v.a+' + '+v.b+')';sf=v.a+' × '+v.h;break}
    case 5:{const {a,b,c,d,h}=v;if(h>c||h>d)throw Error('Chiều cao không thể lớn hơn cạnh bên.');
      const x=Math.sqrt(c*c-h*h),y=Math.sqrt(d*d-h*h),delta=Math.abs(a-b);
      if(Math.min(Math.abs(delta-x-y),Math.abs(delta-Math.abs(x-y)))>.02)throw Error('Các số đo hình thang chưa phù hợp.');
      p=a+b+c+d;s=(a+b)*h/2;pf=[a,b,c,d].join(' + ');sf='('+a+' + '+b+') × '+h+' / 2';break}
    case 6:p=2*Math.PI*v.r;s=Math.PI*v.r*v.r;pf='2 × π × '+v.r;sf='π × '+v.r+' × '+v.r;break;
  }
  return {perimeter:p,area:s,pf,sf};
}
export const fields=[
  [['a','Cạnh a',3],['b','Cạnh b',4],['c','Cạnh c',5]],
  [['a','Cạnh',5]],
  [['a','Chiều dài',8],['b','Chiều rộng',4]],
  [['a','Cạnh',5],['h','Chiều cao',4]],
  [['a','Đáy',8],['b','Cạnh bên',5],['h','Chiều cao',4]],
  [['a','Đáy lớn',14],['b','Đáy nhỏ',6],['c','Cạnh bên',5],['d','Cạnh bên còn lại',5],['h','Chiều cao',3]],
  [['r','Bán kính',5]]
];
export const questions=[
  {text:'Hình nào có 4 cạnh bằng nhau và 4 góc vuông?',options:['Hình vuông','Hình thang','Hình tròn'],answer:0,grade:'3',level:'Nhận biết',why:'Hình vuông có bốn cạnh bằng nhau và bốn góc vuông.'},
  {text:'Hình tam giác có bao nhiêu cạnh?',options:['2','3','4'],answer:1,grade:'3',level:'Nhận biết',why:'Tam giác có ba cạnh.'},
  {text:'Chu vi hình chữ nhật dài 8 cm, rộng 4 cm là bao nhiêu?',options:['32 cm','24 cm','12 cm'],answer:1,grade:'3',level:'Thông hiểu',why:'(8 + 4) × 2 = 24 cm.'},
  {text:'Diện tích hình vuông cạnh 6 cm là bao nhiêu cm²?',options:['24','12','36'],answer:2,grade:'4',level:'Thông hiểu',why:'6 × 6 = 36 cm².'},
  {text:'Hình nào có hai cặp cạnh đối diện song song?',options:['Hình tròn','Hình bình hành','Tam giác'],answer:1,grade:'4',level:'Nhận biết',why:'Hình bình hành có hai cặp cạnh đối diện song song.'},
  {text:'Tam giác có đáy 10 cm, cao 6 cm. Diện tích là bao nhiêu cm²?',options:['60','30','16'],answer:1,grade:'5',level:'Vận dụng',why:'10 × 6 : 2 = 30 cm².'},
  {text:'Hình thang có hai đáy 8 cm và 12 cm, cao 5 cm. Diện tích là bao nhiêu cm²?',options:['50','100','25'],answer:0,grade:'5',level:'Vận dụng',why:'(8 + 12) × 5 : 2 = 50 cm².'}
];
