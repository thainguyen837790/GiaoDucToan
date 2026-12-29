import {User,Student,Class,Assignment,Question,Submission,SubmissionArchive,LearningProgress,Practice,PracticeAttempt} from '../models/index.js';
import {practiceBank,isCorrect} from '../../shared/practiceBank.js';
import {assignmentCorrect} from '../../shared/assignmentAnswer.js';
import {randomUUID} from 'node:crypto';
export function text(value){
  if(typeof value!=='string'||!value.trim()||value.trim().length>500)throw Error('Thông tin không hợp lệ');
  return value.trim();
}
export async function seed(){
  if(await User.countDocuments())return;
  const users=await User.insertMany([
    {id:'teacher-demo',name:'Giáo viên',role:'teacher'},
    {id:'student-1',name:'Minh Anh',role:'student'},
    {id:'student-2',name:'Bảo Nam',role:'student'},
    {id:'student-3',name:'Khánh Linh',role:'student'},
    {id:'admin-demo',name:'Quản trị viên',role:'admin'}
  ]);
  await Student.insertMany(users.filter(u=>u.role==='student').map(u=>({userId:u.id})));
  await Class.create({id:'class-1',name:'Lớp 4A',code:'LOP4A001',teacher:'teacher-demo',students:['student-1','student-2','student-3']});
}
export async function snapshot(){
  const [profiles,classes,assignments,questions,results,progress,practice,attempts,students]=await Promise.all([
    User.find().lean(),Class.find().lean(),Assignment.find().lean(),Question.find().lean(),
    Submission.find().lean(),LearningProgress.find().lean(),Practice.find().lean(),PracticeAttempt.find().lean(),Student.find().lean()
  ]);
  const byId=new Map(questions.map(q=>[q.id,q]));
  return {profiles,classes,students,assignments:assignments.map(a=>({...a,questions:a.questions.map(id=>byId.get(id)).filter(Boolean)})),results,progress,practice,attempts};
}
export async function register(body){
  const name=text(body.name),role=body.role==='teacher'?'teacher':'student';
  if(await User.exists({name,role}))throw Error('Hồ sơ đã tồn tại');
  const user=await User.create({name,role});
  if(role==='student')await Student.create({userId:user.id});
  return user;
}
export async function findProfile(body){
  const user=await User.findOne({name:text(body.name),role:body.role}).lean();
  if(!user)throw Error('Không tìm thấy hồ sơ demo');
  return user;
}
export async function updateProfile(id,body){
  const user=await User.findOneAndUpdate({id},{name:text(body.name)},{returnDocument:'after'});
  if(!user)throw Error('Không tìm thấy hồ sơ');
  return user;
}
export async function createClass(body){
  return Class.create({name:text(body.name),code:randomUUID().slice(0,8).toUpperCase(),teacher:body.teacher||'teacher-demo',students:[]});
}
export async function joinClass(body){
  const code=text(body.code).toUpperCase();
  const group=await Class.findOne({code}).lean();
  if(!group)throw Error('Không tìm thấy lớp với mã này.');
  return addMember({classId:group.id,student:body.student});
}
export async function addMember(body){
  if(!await User.exists({id:body.student,role:'student'}))throw Error('Không tìm thấy học sinh');
  const item=await Class.findOneAndUpdate({id:body.classId},{$addToSet:{students:body.student}},{returnDocument:'after'});
  if(!item)throw Error('Không tìm thấy lớp');
  return item;
}
export async function updateClass(id,body){
  const c=await Class.findOneAndUpdate({id},{name:text(body.name)},{returnDocument:'after'});
  if(!c)throw Error('Không tìm thấy lớp');
  return c;
}
export async function deleteClass(id){
  const c=await Class.findOneAndDelete({id});
  if(!c)throw Error('Không tìm thấy lớp');
  return {id};
}
export async function removeMember(body){
  const c=await Class.findOneAndUpdate({id:body.classId},{$pull:{students:body.student}},{returnDocument:'after'});
  if(!c)throw Error('Không tìm thấy lớp');
  return c;
}
export async function saveStudent(body){
  let user;
  if(body.id){
    user=await User.findOneAndUpdate({id:body.id,role:'student'},{name:text(body.name)},{returnDocument:'after'});
    if(!user)throw Error('Không tìm thấy học sinh');
  }else{
    user=await User.create({name:text(body.name),role:'student'});
  }
  await Student.findOneAndUpdate({userId:user.id},{$set:{notes:typeof body.notes==='string'?body.notes.slice(0,2000):''}},{upsert:true});
  if(body.classId)await addMember({classId:body.classId,student:user.id});
  return user;
}
export async function deleteStudent(id){
  if(await Assignment.exists({students:id})||await Submission.exists({student:id})||await Practice.exists({student:id})||await PracticeAttempt.exists({student:id}))
    throw Error('Học sinh đã có bài hoặc kết quả. Hãy gỡ khỏi lớp để giữ lịch sử.');
  await Promise.all([User.deleteOne({id,role:'student'}),Student.deleteOne({userId:id}),Class.updateMany({},{$pull:{students:id}}),LearningProgress.deleteMany({student:id})]);
  return {id};
}
export async function saveAssignment(body,existing){
  if(!Array.isArray(body.questions)||!body.questions.length)throw Error('Cần có câu hỏi');
  const questions=body.questions.map(q=>{
    const common={text:text(q.text),solution:typeof q.solution==='string'?q.solution.trim().slice(0,500):'',
      ...(Number.isInteger(q.shape)&&q.shape>=0&&q.shape<7?{shape:q.shape}:{}),
      ...(Array.isArray(q.drawing)?{drawing:q.drawing}: {})};
    if(q.type==='written')return {...common,type:'written',options:[]};
    if(q.type==='number'){
      if(q.answer===''||!Number.isFinite(Number(q.answer)))throw Error('Đáp án số không hợp lệ');
      return {...common,type:'number',options:[],answer:Number(q.answer)};
    }
    if(q.type==='match'){
      if(!Array.isArray(q.options)||q.options.length<2||!Array.isArray(q.answer)||q.answer.length!==q.options.length)throw Error('Cặp ghép không hợp lệ');
      return {...common,type:'match',options:q.options.map(text),answer:q.answer.map(text)};
    }
    if(q.type==='boolean')return {...common,type:'boolean',options:['Đúng','Sai'],answer:q.answer===1?1:0};
    if(!Array.isArray(q.options)||q.options.length<2||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)throw Error('Đáp án không hợp lệ');
    return {...common,type:'choice',options:q.options.map(text),answer:q.answer};
  });
  const students=Array.isArray(body.students)?[...new Set(body.students)]:[];
  const count=await User.countDocuments({id:{$in:students},role:'student'});
  if(!students.length||count!==students.length)throw Error('Chọn học sinh hợp lệ');
  const values={title:text(body.title),topic:text(body.topic),grade:text(body.grade),level:text(body.level),deadline:text(body.deadline),students,
    instructions:typeof body.instructions==='string'?body.instructions.trim().slice(0,500):'',notebookEnabled:body.notebookEnabled!==false};
  const a=existing?await Assignment.findOne({id:existing}):new Assignment({...values,teacher:body.teacher||'teacher-demo'});
  if(!a)throw Error('Không tìm thấy bài tập');
  if(existing&&await Submission.exists({assignment:existing}))throw Error('Bài đã có lượt nộp, không thể sửa câu hỏi');
  const created=await Question.insertMany(questions.map(q=>({...q,assignment:a.id})));
  const old=existing?[...a.questions]:[];
  Object.assign(a,values,{questions:created.map(q=>q.id)});
  await a.save();
  if(old.length)await Question.deleteMany({id:{$in:old}});
  return {...a.toObject(),questions:created};
}
export async function deleteAssignment(id){
  const a=await Assignment.findOneAndDelete({id});
  if(!a)throw Error('Không tìm thấy bài tập');
  await Promise.all([Question.deleteMany({assignment:id}),Submission.deleteMany({assignment:id}),LearningProgress.deleteMany({assignment:id})]);
  return {id};
}
export async function assignmentAction(id,body){
  const a=await Assignment.findOne({id});
  if(!a)throw Error('Không tìm thấy bài');
  if(body.action==='deadline'){a.deadline=text(body.deadline);return a.save()}
  if(!a.students.includes(body.student))throw Error('Học sinh không thuộc bài');
  if(body.action==='remind'){
    a.reminders={...(a.reminders||{}),[body.student]:new Date().toISOString()};
    a.markModified('reminders');return a.save();
  }
  if(body.action==='retry'){
    const r=await Submission.findOne({assignment:id,student:body.student}).lean();
    if(!r)throw Error('Chưa có bài nộp');
    await SubmissionArchive.create({submission:r,date:new Date()});
    await Submission.deleteOne({id:r.id});
    await LearningProgress.deleteMany({assignment:id,student:body.student});
    return {ok:true};
  }
  throw Error('Thao tác không hợp lệ');
}
export async function updateProgress(body){
  if(!await Assignment.exists({id:body.assignment,students:body.student}))throw Error('Bài tập không hợp lệ');
  return LearningProgress.findOneAndUpdate({assignment:body.assignment,student:body.student},
    {$set:{answers:body.answers||{},flags:Array.isArray(body.flags)?body.flags:[],strokes:Array.isArray(body.strokes)?body.strokes:[]},$setOnInsert:{started:Date.now()}},{upsert:true,returnDocument:'after'});
}
export async function submit(body){
  const a=await Assignment.findOne({id:body.assignment,students:body.student}).lean();
  if(!a)throw Error('Bài tập không hợp lệ');
  if(await Submission.exists({assignment:a.id,student:body.student}))throw Error('Bài đã được nộp');
  const qs=await Question.find({id:{$in:a.questions}}).lean(),map=new Map(qs.map(q=>[q.id,q]));
  if(!Array.isArray(body.answers)||body.answers.length!==a.questions.length)throw Error('Thiếu câu trả lời');
  let score=0,pending=false;
  a.questions.forEach((id,i)=>{
    const q=map.get(id),v=body.answers[i];
    if(!q)throw Error('Câu hỏi không hợp lệ');
    if(q.type==='written'){
      if(v!==null&&v!==undefined&&typeof v!=='string')throw Error('Đáp án không hợp lệ');
      if(typeof v==='string'&&v.trim())pending=true;
    }else if(['number','match'].includes(q.type)){
      if(assignmentCorrect(q,v))score++;
    }else{
      if(v!==null&&v!==undefined&&(!Number.isInteger(v)||v<0||v>=q.options.length))throw Error('Đáp án không hợp lệ');
      if(q.answer===v)score++;
    }
  });
  const p=await LearningProgress.findOne({assignment:a.id,student:body.student}).lean();
  return Submission.create({assignment:a.id,student:body.student,answers:body.answers,score,total:a.questions.length,pending,date:new Date(),duration:p?Math.round((Date.now()-p.started)/1000):0});
}
export async function gradeSubmission(id,body){
  const r=await Submission.findOne({id});
  if(!r)throw Error('Không tìm thấy bài nộp');
  const a=await Assignment.findOne({id:r.assignment}).lean();
  const qs=await Question.find({id:{$in:a.questions}}).lean(),map=new Map(qs.map(q=>[q.id,q]));
  let score=0,pending=false;
  const manual={};
  a.questions.forEach((id,i)=>{
    const q=map.get(id),v=r.answers[i];
    if(q?.type==='written'){
      if(typeof v==='string'&&v.trim()){
        if(body.manual?.[i]===true||body.manual?.[i]===false){manual[i]=body.manual[i];if(manual[i])score++}
        else pending=true;
      }
    }else if(q&&assignmentCorrect(q,v))score++;
  });
  Object.assign(r,{score,pending,manual,feedback:typeof body.feedback==='string'?body.feedback.trim().slice(0,1000):''});
  return r.save();
}
export async function savePractice(b){
  if(!Number.isFinite(b.score)||!Number.isFinite(b.total)||b.total<=0||b.score<0||b.score>b.total)throw Error('Kết quả không hợp lệ');
  if(b.clientId){
    const existing=await Practice.findOne({clientId:b.clientId,student:b.student});
    if(existing)return existing;
  }
  return Practice.create({student:b.student,score:b.score,total:b.total,date:new Date(),
    clientId:typeof b.clientId==='string'?b.clientId:undefined,
    station:Number.isInteger(b.station)&&b.station>=0&&b.station<7?b.station:undefined,
    questionIds:Array.isArray(b.questionIds)?b.questionIds:[]});
}
export async function savePracticeAttempt(b){
  const q=practiceBank.find(q=>q.id===b.question);
  if(!q||!await User.exists({id:b.student,role:'student'}))throw Error('Câu luyện tập không hợp lệ');
  const correct=isCorrect(q,b.answer);
  if(b.clientId){
    const existing=await PracticeAttempt.findOne({clientId:b.clientId,student:b.student});
    if(existing)return existing;
  }
  return PracticeAttempt.create({student:b.student,question:q.id,answer:b.answer,correct,
    clientId:typeof b.clientId==='string'?b.clientId:undefined,attempt:Number(b.attempt)||1,date:new Date()});
}
