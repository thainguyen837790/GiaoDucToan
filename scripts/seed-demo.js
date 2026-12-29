import 'dotenv/config';
import {prisma,disconnectDatabase} from '../backend/config/database.js';
import {seed} from '../backend/services/platform.js';
try{
  await seed();
  console.log('Đã tạo dữ liệu demo nếu cơ sở dữ liệu còn trống.');
}catch(error){
  console.error('Không thể tạo dữ liệu demo:',error.message);
  process.exitCode=1;
}finally{await disconnectDatabase()}
