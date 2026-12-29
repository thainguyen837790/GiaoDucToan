import assert from 'node:assert/strict';
import {shapes,measure,calculate} from './src/geometry.js';
import {roundedAngles,shapeType,triangleKind,layoutLabels,snapTriangle} from './src/labLayout.js';
import {defaults,solveLesson,parseMeasure} from './src/calculatorLesson.js';
import {buildDiagram,alongPolygon} from './src/calculatorDiagram.js';
import {solids,solidDefaults,solidFaces,projectSolid,drawProject,groundPoint,drawnBase} from './src/solidGeometry.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
near(solids[0].measure({a:3})[0],54);
near(solids[0].measure({a:3})[1],27);
near(solids[1].measure({a:2,b:3,h:4})[1],24);
for(let i=0;i<solids.length;i++){
  const dimensions=solidDefaults(i),[area,volume]=solids[i].measure(dimensions);
  assert.ok(area>0&&volume>0);
  if(i===6)continue;
  const faces=solidFaces(i,dimensions);
  for(const yaw of [0,.65,Math.PI])for(const pitch of [0,.36,1.2]){
    const visible=projectSolid(faces,yaw,pitch);
    assert.ok(visible.length>0);
    assert.ok(visible.every(f=>f.vertices.flat().every(Number.isFinite)&&Number.isFinite(f.light)));
  }
}
for(const [x,z] of [[0,0],[3,-4],[-2,5]]){
  const p=groundPoint(drawProject([x,0,z]));near(p[0],x);near(p[1],z);
}
const cube=drawnBase(0,[0,0],[3,5]);near(cube.dimensions.a,5);
const box=drawnBase(1,[0,0],[3,-5]);near(box.dimensions.a,3);near(box.dimensions.b,5);
console.log('Solid geometry tests passed.');
near(calculate(1,{a:5}).area,25);
near(calculate(2,{a:8,b:4}).perimeter,24);
near(calculate(0,{a:3,b:4,c:5}).area,6);
near(calculate(3,{a:5,h:4}).area,20);
near(calculate(4,{a:8,b:5,h:4}).area,32);
near(calculate(5,{a:14,b:6,c:5,d:5,h:3}).area,30);
near(calculate(6,{r:5}).area,25*Math.PI);
assert.throws(()=>calculate(0,{a:1,b:2,c:5}));
for(let i=0;i<shapes.length;i++)assert.ok(measure(shapes[i].points,i===6).area>0);
for(let i=0;i<shapes.length;i++)assert.equal(shapeType(shapes[i].points,i===6),i);
assert.equal(triangleKind([[0,0],[100,0],[50,86.6]]),'đều');
assert.equal(triangleKind([[0,0],[100,0],[50,60]]),'cân');
assert.equal(triangleKind(snapTriangle([[0,0],[100,0],[51,87]],2,4),.000001),'đều');
assert.equal(triangleKind(snapTriangle([[0,0],[100,0],[51,60]],2,4),.000001),'cân');
for(const scale of [.6,1,1.4]){
  const m=measure(shapes[0].points);
  assert.equal(roundedAngles(m.angles).reduce((s,n)=>s+n,0),180);
  const layout=layoutLabels(shapes[0].points,{scale,bounds:[70,0,530,340]});
  assert.equal(layout.labels.filter(l=>l.kind==='angle').length,3);
  assert.equal(layout.labels.filter(l=>l.kind==='side').length,3);
}
for(let shape=0;shape<7;shape++)for(const mode of ['p','s']){
  const raw=defaults(shape,mode),lesson=solveLesson(shape,mode,raw),diagram=buildDiagram(shape,mode,raw);
  assert.ok(lesson.value>0);
  assert.ok(diagram.circle||diagram.points.every(p=>p.every(Number.isFinite)));
  assert.equal(Object.keys(diagram.controls).length,Object.keys(raw).length);
  if(!diagram.circle)assert.ok(alongPolygon(diagram.points,.5).point.every(Number.isFinite));
}
near(solveLesson(6,'p',{d:'10'}).value,31.4);
near(solveLesson(6,'s',{r:'5'}).value,78.5);
near(solveLesson(0,'s',{a:'8',h:'4'}).value,16);
near(solveLesson(3,'s',{m:'8',n:'6'}).value,24);
assert.equal(parseMeasure('1,5'),1.5);
for(const x of ['0','-2','abc',''])assert.equal(parseMeasure(x),null);
assert.throws(()=>solveLesson(0,'p',{a:'1',b:'2',c:'3'}));
assert.throws(()=>solveLesson(5,'p',{a:'14',b:'8',c:'1',d:'1'}));
console.log('Geometry tests passed.');
import {practiceBank,shapeNames,isCorrect} from './shared/practiceBank.js';
import {assignmentCorrect,assignmentAnswerText} from './shared/assignmentAnswer.js';
import {workbook} from './src/excel.js';
assert.equal(new Set(practiceBank.map(q=>q.id)).size,practiceBank.length);
assert.equal(shapeNames.length,9);
for(let i=0;i<shapeNames.length;i++)assert.ok(practiceBank.some(q=>q.station===i));
for(const type of ['choice','number','shape','match','boolean'])assert.ok(practiceBank.some(q=>q.type===type));
for(const q of practiceBank){
  const answer=q.type==='match'?Object.fromEntries(q.options.map(id=>[id,id])):q.answer;
  assert.ok(isCorrect(q,answer),q.id);
  assert.equal(isCorrect(q,null),false,q.id);
}
assert.ok(isCorrect(practiceBank.find(q=>q.id==='s6q3'),'31,4'));
console.log('Practice bank tests passed.');
assert.ok(assignmentCorrect({type:'number',answer:3.14},'3,14'));
assert.ok(!assignmentCorrect({type:'number',answer:3.14},'3,15'));
assert.ok(assignmentCorrect({type:'match',answer:['A','B']},['A','B']));
assert.ok(!assignmentCorrect({type:'match',answer:['A','B']},['B','A']));
assert.ok(assignmentCorrect({type:'boolean',answer:0},0));
assert.equal(assignmentAnswerText({type:'choice',options:['A','B']},1),'B');
const xlsx=new Uint8Array(await workbook([['Họ tên','Điểm'],['Minh Anh','9']]).arrayBuffer());
assert.equal(new DataView(xlsx.buffer).getUint32(0,true),0x04034b50);
assert.ok(new TextDecoder().decode(xlsx).includes('Minh Anh'));
console.log('Assignment and workbook tests passed.');

import {solidLesson,solidLessonDefaults} from './src/solidLessons.js';
for(const index of [0,1])for(const mode of ['p','s','v']){
  const lesson=solidLesson(index,mode,solidLessonDefaults(index));
  assert.ok(lesson.value>0&&lesson.formula&&lesson.unit);
}
near(solidLesson(0,'p',{a:3}).value,12);
near(solidLesson(0,'s',{a:3}).value,54);
near(solidLesson(0,'v',{a:3}).value,27);
near(solidLesson(1,'p',{a:4,b:3,h:2}).value,14);
near(solidLesson(1,'s',{a:4,b:3,h:2}).value,52);
near(solidLesson(1,'v',{a:4,b:3,h:2}).value,24);
assert.throws(()=>solidLesson(1,'s',{a:4,b:0,h:2}));
console.log('Solid lesson tests passed.');
