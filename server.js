import 'dotenv/config';
import {app} from './backend/app.js';
import {connectDatabase} from './backend/config/database.js';
import {seed} from './backend/services/platform.js';
try {
  await connectDatabase();
  if(process.env.SEED_DEMO==='true')await seed();
  const port=Number(process.env.PORT||3001);
  app.listen(port,'127.0.0.1',()=>console.log('GeoMath API: http://127.0.0.1:'+port));
} catch(error) {
  console.error('Không thể khởi động MongoDB. Kiểm tra MONGODB_URI và dịch vụ MongoDB.');
  process.exitCode=1;
}
