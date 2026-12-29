import 'dotenv/config';
import mongoose from 'mongoose';
import {User,Student,Class} from '../backend/models/index.js';
const profiles=[
  {id:'teacher-demo',name:'Giáo viên',role:'teacher'},
  {id:'student-1',name:'Minh Anh',role:'student'},
  {id:'student-2',name:'Bảo Nam',role:'student'},
  {id:'student-3',name:'Khánh Linh',role:'student'},
  {id:'admin-demo',name:'Quản trị viên',role:'admin'}
];
try{
  await mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/geomath',{serverSelectionTimeoutMS:5000});
  for(const p of profiles){
    await User.updateOne({id:p.id},{$setOnInsert:p},{upsert:true});
    if(p.role==='student')await Student.updateOne({userId:p.id},{$setOnInsert:{userId:p.id}},{upsert:true});
  }
  await Class.updateOne({id:'class-1'},{$setOnInsert:{name:'Lớp 4A',teacher:'teacher-demo',students:['student-1','student-2','student-3']}},{upsert:true});
  const saved=await User.find({id:{$in:profiles.map(p=>p.id)}}).select('name role -_id').lean();
  console.log('Hồ sơ demo:',saved.map(p=>p.name+' ('+p.role+')').join(', '));
}catch(error){
  console.error('Không thể tạo hồ sơ. Kiểm tra MongoDB trong .env.');
  process.exitCode=1;
}finally{await mongoose.disconnect()}
