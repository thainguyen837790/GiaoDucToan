import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'geomath_dev_secret_key_change_in_prod';

function signToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { role, fullName, username, email, classCode, password, confirm } = req.body;

    if (!fullName?.trim() || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ họ tên và mật khẩu.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu cần tối thiểu 6 ký tự.' });
    }
    if (confirm !== undefined && password !== confirm) {
      return res.status(400).json({ error: 'Mật khẩu nhập lại chưa khớp.' });
    }

    const userRole = role === 'teacher' ? 'teacher' : 'student';
    // Lưu định danh vào cột email (unique): học sinh dùng username (lowercase), giáo viên dùng email
    const identifier = (userRole === 'teacher' ? email : username)?.trim().toLowerCase();

    if (!identifier) {
      return res.status(400).json({
        error: userRole === 'teacher' ? 'Vui lòng nhập email.' : 'Vui lòng nhập tên đăng nhập.',
      });
    }

    const existing = await prisma.user.findUnique({ where: { email: identifier } });
    if (existing) {
      return res.status(409).json({
        error: userRole === 'teacher' ? 'Email này đã được đăng ký.' : 'Tên đăng nhập này đã tồn tại.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: fullName.trim(),
        email: identifier,
        password: hashedPassword,
        role: userRole,
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    // Nếu là học sinh, tự động tạo hồ sơ Student và thêm vào lớp nếu mã lớp hợp lệ
    if (userRole === 'student') {
      await prisma.student.create({
        data: {
          userId: user.id,
          notes: classCode ? `Mã lớp: ${classCode.trim()}` : null,
        },
      });
    }

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Không thể tạo tài khoản. Vui lòng thử lại.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { identifier, username, email, password, role } = req.body;
    const loginId = (identifier || username || email || '').trim().toLowerCase();

    if (!loginId || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên đăng nhập/email và mật khẩu.' });
    }

    const user = await prisma.user.findUnique({ where: { email: loginId } });
    if (!user || !user.password) {
      return res.status(401).json({ error: 'Tài khoản hoặc mật khẩu không chính xác.' });
    }

    if (role && role !== 'admin' && user.role !== role) {
      return res.status(403).json({
        error: `Tài khoản này không thuộc vai trò ${role === 'teacher' ? 'Giáo viên' : 'Học sinh'}.`,
      });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Tài khoản hoặc mật khẩu không chính xác.' });
    }

    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    const token = signToken(safeUser);
    return res.json({ token, user: safeUser });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Không thể đăng nhập. Vui lòng thử lại.' });
  }
});

export default router;