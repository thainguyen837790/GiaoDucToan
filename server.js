import 'dotenv/config';
import {app} from './backend/app.js';
import {connectDatabase} from './backend/config/database.js';
import {seed} from './backend/services/platform.js';
try {
  await connectDatabase();
  if(process.env.SEED_DEMO==='true')await seed();
  const port=Number(process.env.PORT||3001);
  app.listen(port,process.env.HOST||'0.0.0.0',()=>console.log('GeoMath API: http://127.0.0.1:'+port));
} catch(error) {
  console.error('Không thể khởi động PostgreSQL. Kiểm tra DATABASE_URL và kết nối cơ sở dữ liệu.');
  process.exitCode=1;
}
