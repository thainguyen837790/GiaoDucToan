export const shapeNames=['Tam giác','Hình vuông','Hình chữ nhật','Hình thoi','Hình bình hành','Hình thang','Hình tròn','Hình lập phương','Hình hộp chữ nhật'];
export const levels=['Nhận biết','Thông hiểu','Vận dụng'];
const bank=[];
function station(i,grade,rows){
  rows.forEach((row,j)=>bank.push({
    id:'s'+i+'q'+j,station:i,topic:shapeNames[i],grade,
    level:row.context?'Vận dụng':row.type==='number'||row.type==='boolean'?'Thông hiểu':'Nhận biết',visual:i,...row
  }));
}
const choice=(prompt,options,answer,hint,explanation)=>({type:'choice',prompt,options,answer,hint,explanation});
const number=(prompt,answer,unit,hint,explanation,extra={})=>({type:'number',prompt,answer,unit,hint,explanation,...extra});
const picture=(prompt,options,answer,hint,explanation)=>({type:'shape',prompt,options,answer,hint,explanation});
const truth=(prompt,answer,hint,explanation)=>({type:'boolean',prompt,options:['Đúng','Sai'],answer:answer?0:1,hint,explanation});
const match=(options)=>({type:'match',prompt:'Ghép từng hình với đúng tên của hình.',options,answer:null,
  hint:'Em đếm cạnh và quan sát đường cong.',explanation:'Mỗi hình cần ghép với tên tương ứng của nó.'});
station(0,'4',[
  choice('Tam giác có mấy cạnh?',['2','3','4'],1,'Em đếm các đoạn thẳng quanh hình.','Tam giác có ba cạnh.'),
  picture('Em chọn hình có ba cạnh.',[0,1,6],0,'Em tìm hình có ba đỉnh.','Tam giác có ba cạnh và ba đỉnh.'),
  truth('Tổng ba góc trong tam giác bằng 180°.',true,'Em thử ghép ba góc thành một góc bẹt.','Tổng ba góc của tam giác bằng 180°.'),
  number('Tam giác có các cạnh 3 cm, 4 cm, 5 cm. Chu vi là bao nhiêu?',12,'cm','Em cộng ba cạnh.','3 + 4 + 5 = 12 cm.'),
  match([0,1,2]),
  number('Một lá cờ tam giác có đáy 8 cm, cao 4 cm. Diện tích là bao nhiêu?',16,'cm²','Em lấy đáy nhân chiều cao rồi chia hai.','8 × 4 : 2 = 16 cm².',{context:true})
]);
station(1,'3',[
  choice('Hình vuông có đặc điểm nào?',['Bốn cạnh bằng nhau, bốn góc vuông','Chỉ có ba cạnh','Không có góc'],0,'Em quan sát cả cạnh và góc.','Hình vuông có bốn cạnh bằng nhau và bốn góc vuông.'),
  picture('Em chọn hình vuông.',[2,1,3],1,'Em tìm hình có bốn cạnh bằng nhau và bốn góc vuông.','Hình vuông có bốn cạnh bằng nhau và bốn góc vuông.'),
  truth('Chu vi hình vuông bằng cạnh nhân 4.',true,'Em đếm số cạnh bằng nhau.','Chu vi hình vuông bằng cạnh × 4.'),
  number('Hình vuông cạnh 7 cm có chu vi bao nhiêu?',28,'cm','Em nhân cạnh với 4.','7 × 4 = 28 cm.'),
  match([1,3,5]),
  number('Một viên gạch vuông cạnh 5 cm. Diện tích viên gạch là bao nhiêu?',25,'cm²','Em lấy cạnh nhân cạnh.','5 × 5 = 25 cm².',{context:true,grade:'4'})
]);
station(2,'3',[
  choice('Hình chữ nhật có mấy góc vuông?',['2','3','4'],2,'Em quan sát từng đỉnh.','Hình chữ nhật có bốn góc vuông.'),
  picture('Em chọn hình chữ nhật có chiều dài và chiều rộng khác nhau.',[0,2,6],2,'Em tìm hình có bốn góc vuông và hai cạnh dài hơn hai cạnh kia.','Hình chữ nhật này có hai cạnh dài và hai cạnh rộng.'),
  truth('Hai cạnh đối diện của hình chữ nhật bằng nhau.',true,'Em so sánh từng cặp cạnh đối diện.','Hai cặp cạnh đối diện bằng nhau.'),
  number('Hình chữ nhật dài 8 cm, rộng 3 cm. Chu vi là bao nhiêu?',22,'cm','Em cộng dài và rộng rồi nhân hai.','(8 + 3) × 2 = 22 cm.'),
  match([2,0,6]),
  number('Nền phòng dài 6 m, rộng 4 m. Diện tích nền là bao nhiêu?',24,'m²','Em nhân chiều dài với chiều rộng.','6 × 4 = 24 m².',{context:true,grade:'4'})
]);
station(3,'4',[
  choice('Hình thoi có mấy cạnh bằng nhau?',['2','3','4'],2,'Em so sánh độ dài bốn cạnh.','Hình thoi có bốn cạnh bằng nhau.'),
  picture('Em chọn hình thoi không phải hình vuông.',[3,1,0],3,'Em tìm bốn cạnh bằng nhau và góc không vuông.','Hình thoi được minh họa có bốn cạnh bằng nhau.'),
  truth('Diện tích hình thoi bằng tích hai đường chéo chia hai.',true,'Em thử chia hình theo hai đường chéo.','S = m × n : 2.'),
  number('Hình thoi có hai đường chéo 8 cm và 6 cm. Diện tích là bao nhiêu?',24,'cm²','Em nhân hai đường chéo rồi chia hai.','8 × 6 : 2 = 24 cm².'),
  match([3,4,1]),
  number('Một miếng bìa hình thoi có cạnh 9 cm. Chu vi là bao nhiêu?',36,'cm','Em có bốn cạnh bằng nhau.','9 × 4 = 36 cm.',{context:true})
]);
station(4,'4',[
  choice('Hình bình hành có mấy cặp cạnh đối diện song song?',['Một cặp','Hai cặp','Không có'],1,'Em nhìn hướng của các cạnh đối diện.','Hình bình hành có hai cặp cạnh đối diện song song.'),
  picture('Em chọn hình bình hành có hai cặp cạnh song song.',[5,4,0],4,'Em quan sát hai cặp cạnh đối diện.','Hình bình hành có hai cặp cạnh đối diện song song.'),
  truth('Diện tích hình bình hành bằng đáy nhân chiều cao.',true,'Em thử cắt một tam giác ở bên rồi chuyển sang bên kia.','S = đáy × chiều cao.'),
  number('Hình bình hành có đáy 9 cm, cao 4 cm. Diện tích là bao nhiêu?',36,'cm²','Em nhân đáy với chiều cao.','9 × 4 = 36 cm².'),
  match([4,2,5]),
  number('Một mảnh bìa hình bình hành có hai cạnh kề 7 cm và 5 cm. Chu vi là bao nhiêu?',24,'cm','Em cộng hai cạnh kề rồi nhân hai.','(7 + 5) × 2 = 24 cm.',{context:true})
]);
station(5,'5',[
  choice('Hai đáy của hình thang có quan hệ gì?',['Song song','Vuông góc','Luôn bằng nhau'],0,'Em kéo dài hai đáy trong tưởng tượng.','Hai đáy của hình thang song song.'),
  picture('Em chọn hình thang có hai đáy dài ngắn khác nhau.',[1,5,6],5,'Em tìm hình có hai cạnh đáy song song và khác độ dài.','Hình thang này có hai đáy song song.'),
  truth('Diện tích hình thang bằng tổng hai đáy nhân chiều cao rồi chia hai.',true,'Em thử ghép hai hình thang bằng nhau.','S = (đáy lớn + đáy bé) × cao : 2.'),
  number('Hình thang có hai đáy 12 cm, 8 cm và cao 5 cm. Diện tích là bao nhiêu?',50,'cm²','Em cộng hai đáy, nhân cao rồi chia hai.','(12 + 8) × 5 : 2 = 50 cm².'),
  match([5,0,4]),
  number('Một khung vườn hình thang có bốn cạnh 10 m, 6 m, 5 m, 5 m. Cần rào bao nhiêu mét?',26,'m','Em cộng độ dài cả bốn cạnh.','10 + 6 + 5 + 5 = 26 m.',{context:true})
]);
station(6,'5',[
  choice('Đường kính bằng bao nhiêu lần bán kính?',['1 lần','2 lần','4 lần'],1,'Em nhìn hai bán kính thẳng hàng qua tâm.','Đường kính bằng hai lần bán kính.'),
  picture('Em chọn hình tròn.',[3,0,6],6,'Em tìm hình có đường bao cong đều.','Hình tròn có đường bao là đường tròn.'),
  truth('Khi dùng 3,14, chu vi hình tròn bằng đường kính nhân 3,14.',true,'Em nhớ quy tắc tính chu vi hình tròn.','C = d × 3,14.'),
  number('Hình tròn có đường kính 10 cm. Chu vi là bao nhiêu? Lấy 3,14.',31.4,'cm','Em lấy đường kính nhân 3,14.','10 × 3,14 = 31,4 cm.'),
  match([6,3,2]),
  number('Một bánh xe có bán kính 5 cm. Diện tích hình tròn là bao nhiêu? Lấy 3,14.',78.5,'cm²','Em nhân bán kính với chính nó rồi nhân 3,14.','5 × 5 × 3,14 = 78,5 cm².',{context:true})
]);
export const practiceBank=bank;
export function isCorrect(question,answer){
  if(question.type==='match')return question.options.every(id=>Number(answer?.[id])===id&&answer?.[id]!==undefined);
  if(question.type==='number'){
    const text=String(answer??'').trim().replace(',','.');
    if(!/^\d+(?:\.\d+)?$/.test(text))return false;
    return Math.abs(Number(text)-question.answer)<1e-8;
  }
  return answer!==null&&answer!==undefined&&Number(answer)===question.answer;
}
const earlyPrompts=[
  ['Em chọn hình có ba cạnh.','Tam giác có ba cạnh.'],
  ['Em chọn hình có bốn cạnh bằng nhau và bốn góc vuông.','Hình vuông có bốn cạnh bằng nhau và bốn góc vuông.'],
  ['Em chọn hình chữ nhật.','Hình chữ nhật có bốn góc vuông và hai cặp cạnh đối diện bằng nhau.'],
  ['Em chọn hình thoi có bốn cạnh bằng nhau và không có góc vuông.','Hình thoi có bốn cạnh bằng nhau.'],
  ['Em chọn hình bình hành không có góc vuông.','Hình bình hành có hai cặp cạnh đối diện song song.'],
  ['Em chọn hình thang có hai đáy dài khác nhau.','Hai đáy của hình thang song song.'],
  ['Em chọn hình tròn.','Hình tròn có đường bao cong đều.']
];
earlyPrompts.forEach(([prompt,explanation],i)=>{
  bank.push({id:'s'+i+'q6',station:i,topic:shapeNames[i],grade:'1',level:'Nhận biết',visual:i,type:'shape',
    prompt,options:[i,(i+1)%7,(i+3)%7],answer:i,hint:'Em quan sát đường bao và các cạnh của từng hình.',explanation});
  bank.push({id:'s'+i+'q7',station:i,topic:shapeNames[i],grade:'2',level:'Thông hiểu',visual:i,type:'boolean',
    prompt:i===6?'Đường bao hình tròn là đường cong.':'Hình '+['tam giác','vuông','chữ nhật','thoi','bình hành','thang'][i]+' có các cạnh là đoạn thẳng.',
    options:['Đúng','Sai'],answer:0,hint:'Em dùng ngón tay lần theo đường bao của hình.',explanation});
});

station(7,'5',[
  choice('Hình lập phương có bao nhiêu mặt?',['4','6','8'],1,'Em đếm cả mặt trên và mặt dưới.','Hình lập phương có 6 mặt vuông.'),
  truth('Các cạnh của hình lập phương bằng nhau.',true,'Em so sánh các cạnh.','Hình lập phương có 12 cạnh bằng nhau.'),
  number('Đáy hình lập phương có cạnh 4 cm. Chu vi đáy là bao nhiêu?',16,'cm','Đáy là hình vuông.','4 × 4 = 16 cm.'),
  number('Hình lập phương cạnh 3 cm có diện tích toàn phần bao nhiêu?',54,'cm²','Em tính diện tích một mặt rồi nhân 6.','6 × 3 × 3 = 54 cm².'),
  number('Hình lập phương cạnh 5 cm có thể tích bao nhiêu?',125,'cm³','Em nhân cạnh ba lần.','5 × 5 × 5 = 125 cm³.'),
  number('Một hộp lập phương cạnh 2 dm có diện tích toàn phần bao nhiêu?',24,'dm²','Có 6 mặt vuông bằng nhau.','6 × 2 × 2 = 24 dm².',{context:true})
]);
station(8,'5',[
  choice('Hình hộp chữ nhật có bao nhiêu cạnh?',['6','8','12'],2,'Em đếm các cạnh ở đáy, mặt trên và các cạnh đứng.','4 + 4 + 4 = 12 cạnh.'),
  truth('Hình hộp chữ nhật có ba cặp mặt đối diện bằng nhau.',true,'Em so sánh các mặt đối diện.','Hình hộp chữ nhật có ba cặp mặt đối diện bằng nhau.'),
  number('Đáy hình hộp chữ nhật dài 8 cm, rộng 3 cm. Chu vi đáy là bao nhiêu?',22,'cm','Em tính chu vi hình chữ nhật.','2 × (8 + 3) = 22 cm.'),
  number('Hình hộp chữ nhật dài 4 cm, rộng 3 cm, cao 2 cm. Diện tích toàn phần là bao nhiêu?',52,'cm²','Em cộng diện tích ba cặp mặt.','2 × (4 × 3 + 4 × 2 + 3 × 2) = 52 cm².'),
  number('Hình hộp chữ nhật dài 6 cm, rộng 4 cm, cao 3 cm. Thể tích là bao nhiêu?',72,'cm³','Em nhân dài, rộng và cao.','6 × 4 × 3 = 72 cm³.'),
  number('Một hộp dài 5 dm, rộng 2 dm, cao 3 dm. Thể tích là bao nhiêu?',30,'dm³','Em lấy diện tích đáy nhân chiều cao.','5 × 2 × 3 = 30 dm³.',{context:true})
]);