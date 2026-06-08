import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'salon-secret-key';
const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ limit: '10mb', extended: true }));

  // --- API ROUTES ---

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: 'Forbidden' });
      req.user = user;
      next();
    });
  };

  // Auth Endpoints
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { email, password, name, role, specialty } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = await prisma.user.create({
        data: { 
          email, 
          password: hashedPassword, 
          name, 
          role: role || 'CLIENT' 
        }
      });

      if (role === 'EMPLOYEE') {
        await prisma.employee.create({
          data: {
            userId: user.id,
            specialty: specialty || '',
            bio: ''
          }
        });
      }

      res.status(201).json({ message: 'User created', userId: user.id });
    } catch (error) {
      console.error(error);
      res.status(400).json({ error: 'Email already exists or invalid data' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET);
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, email: user.email } });
  });

  app.get('/api/auth/me', authenticateToken, async (req: any, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    res.json(user);
  });

  // Services
  app.get('/api/services', async (req, res) => {
    const services = await prisma.service.findMany();
    res.json(services);
  });

  app.post('/api/services', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Admins only' });
    try {
      const service = await prisma.service.create({ data: req.body });
      res.json(service);
    } catch (error) {
      res.status(500).json({ error: 'Creation failed' });
    }
  });

  app.patch('/api/services/:id', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Admins only' });
    try {
      const service = await prisma.service.update({
        where: { id: req.params.id },
        data: req.body
      });
      res.json(service);
    } catch (error) {
      res.status(500).json({ error: 'Update failed' });
    }
  });

  // Employees
  app.patch('/api/employees/me', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'EMPLOYEE' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    try {
      const { specialty, bio, profileImage } = req.body;
      // Use upsert to create the profile if it doesn't exist (common for admins)
      const employee = await prisma.employee.upsert({
        where: { userId: req.user.id },
        update: { specialty, bio, profileImage },
        create: { 
          userId: req.user.id,
          specialty: specialty || '',
          bio: bio || '',
          profileImage: profileImage || ''
        }
      });
      res.json(employee);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  app.get('/api/employees', async (req, res) => {
    const employees = await prisma.employee.findMany({ 
      include: { 
        user: true, 
        schedules: true,
        portfolio: {
          orderBy: { createdAt: 'desc' }
        }
      } 
    });
    res.json(employees);
  });

  app.get('/api/employees/:id', async (req, res) => {
    try {
      const employee = await prisma.employee.findUnique({
        where: { id: req.params.id },
        include: { 
          user: true, 
          schedules: true,
          portfolio: {
            orderBy: { createdAt: 'desc' },
            take: 12
          },
          reviews: {
            include: { client: true },
            orderBy: { createdAt: 'desc' },
            take: 10
          }
        }
      });
      if (!employee) return res.status(404).json({ error: 'Employee not found' });
      res.json(employee);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch employee' });
    }
  });

  app.patch('/api/employees/:id', authenticateToken, async (req: any, res) => {
    try {
      const { name, specialty, bio, profileImage } = req.body;
      const targetEmployee = await prisma.employee.findUnique({ where: { id: req.params.id } });
      
      if (!targetEmployee) return res.status(404).json({ error: 'Employee not found' });

      // RBAC: Admin can edit anyone. Employees can only edit themselves.
      if (req.user.role !== 'ADMIN' && targetEmployee.userId !== req.user.id) {
        return res.status(403).json({ error: 'Unauthorized. Admins only or your own profile.' });
      }

      const employee = await prisma.employee.update({
        where: { id: req.params.id },
        data: {
          specialty,
          bio,
          profileImage,
          user: name ? {
            update: { name }
          } : undefined
        },
        include: { user: true }
      });
      res.json(employee);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Update failed' });
    }
  });

  // Appointments
  app.get('/api/appointments', authenticateToken, async (req: any, res) => {
    const where: any = {};
    if (req.user.role === 'CLIENT') where.clientId = req.user.id;
    if (req.user.role === 'EMPLOYEE') {
       const employee = await prisma.employee.findUnique({ where: { userId: req.user.id } });
       if (employee) where.employeeId = employee.id;
    }
    const appointments = await prisma.appointment.findMany({
      where,
      include: { client: true, employee: { include: { user: true } }, service: true, review: true },
      orderBy: { dateTime: 'asc' }
    });
    res.json(appointments);
  });

  app.post('/api/appointments', authenticateToken, async (req: any, res) => {
    try {
      const { dateTime, serviceId, employeeId, notes, location, latitude, longitude } = req.body;
      const apptDate = new Date(dateTime);

      // Simple conflict check: Check if employee has another appointment within the same hour
      const conflict = await prisma.appointment.findFirst({
        where: {
          employeeId,
          dateTime: {
            gte: new Date(apptDate.getTime() - 15 * 60000), // 15 mins before
            lte: new Date(apptDate.getTime() + 15 * 60000)  // 15 mins after
          },
          status: { not: 'CANCELLED' }
        }
      });

      if (conflict) {
        return res.status(400).json({ error: 'Employee already has an appointment at this time' });
      }

      const appointment = await prisma.appointment.create({
        data: {
          dateTime: apptDate,
          clientId: req.user.id,
          employeeId,
          serviceId,
          notes,
          location,
          latitude,
          longitude,
          status: 'PENDING'
        }
      });
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ error: 'Creation failed' });
    }
  });

  app.patch('/api/appointments/:id', authenticateToken, async (req: any, res) => {
    try {
      const { status, dateTime, serviceId, employeeId, notes, location, latitude, longitude } = req.body;
      
      // SELECT * FROM appointment WHERE id = ? // req.params.id 
      const existingAppt = await prisma.appointment.findUnique({ 
        where: { id: req.params.id },
        include: { client: true }
      });

      if (!existingAppt) return res.status(404).json({ error: 'Appointment not found' });

      // RBAC: 
      // - ADMIN can do anything.
      // - CLIENT can only update their own appointments.
      // - EMPLOYEE can ONLY change the status.
      
      if (req.user.role === 'CLIENT' && existingAppt.clientId !== req.user.id) {
        return res.status(403).json({ error: 'Not authorized to modify this appointment' });
      }

      if (req.user.role === 'EMPLOYEE' && (dateTime || serviceId || employeeId)) {
        return res.status(403).json({ error: 'Employees can only update appointment status and location' });
      }

      // conflict check: Check if employee has another appointment within 15 mins
      // SELECT * FROM appointment WHERE employeeId = ? AND dateTime >  ?
      // AND ?

      const conflict = await prisma.appointment.findFirst({
        where: {
          employeeId: employeeId || existingAppt.employeeId,
          dateTime: {
            gte: new Date((dateTime ? new Date(dateTime).getTime() : existingAppt.dateTime.getTime()) - 15 * 60000),
            lte: new Date((dateTime ? new Date(dateTime).getTime() : existingAppt.dateTime.getTime()) + 15 * 60000)
          },
          status: { not: 'CANCELLED' },
          id: { not: req.params.id }
        }
      });

      if (conflict) {
        return res.status(400).json({ error: 'Employee already has an appointment at this time' });
      }

      const updateData: any = {};
      
      if (req.user.role === 'EMPLOYEE') {
        if (status) updateData.status = status;
        if (location !== undefined) updateData.location = location;
        if (latitude !== undefined) updateData.latitude = latitude;
        if (longitude !== undefined) updateData.longitude = longitude;
      } else {
        if (status) updateData.status = status;
        if (dateTime) updateData.dateTime = new Date(dateTime);
        if (serviceId) updateData.serviceId = serviceId;
        if (employeeId) updateData.employeeId = employeeId;
        if (notes !== undefined) updateData.notes = notes;
        if (location !== undefined) updateData.location = location;
        if (latitude !== undefined) updateData.latitude = latitude;
        if (longitude !== undefined) updateData.longitude = longitude;
      }

      const appointment = await prisma.appointment.update({
        where: { id: req.params.id },
        data: updateData
      });
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ error: 'Update failed' });
    }
  });

  // Reviews
  app.post('/api/reviews', authenticateToken, async (req: any, res) => {
    try {
      const { rating, comment, appointmentId } = req.body;
      
      const appointment = await prisma.appointment.findUnique({
        where: { id: appointmentId },
        include: { review: true }
      });

      if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
      if (appointment.clientId !== req.user.id) return res.status(403).json({ error: 'Not your appointment' });
      if (appointment.status !== 'COMPLETED') return res.status(400).json({ error: 'Can only review completed appointments' });
      if (appointment.review) return res.status(400).json({ error: 'Already reviewed' });

      const review = await prisma.review.create({
        data: {
          rating,
          comment,
          appointmentId,
          clientId: req.user.id,
          employeeId: appointment.employeeId
        }
      });

      res.status(201).json(review);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Failed to create review' });
    }
  });

  app.post('/api/employees/me/portfolio', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'EMPLOYEE' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    try {
      const { imageUrl, description } = req.body;
      const employee = await prisma.employee.findUnique({ where: { userId: req.user.id } });
      if (!employee) return res.status(404).json({ error: 'Employee profile not found' });

      const item = await prisma.portfolioItem.create({
        data: {
          imageUrl,
          description,
          employeeId: employee.id
        }
      });
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ error: 'Failed to add portfolio item' });
    }
  });

  app.delete('/api/employees/me/portfolio/:id', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'EMPLOYEE' && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    try {
      const item = await prisma.portfolioItem.findUnique({ where: { id: req.params.id } });
      const employee = await prisma.employee.findUnique({ where: { userId: req.user.id } });
      
      if (!item || !employee || item.employeeId !== employee.id) {
        return res.status(403).json({ error: 'Unauthorized to delete this item' });
      }

      await prisma.portfolioItem.delete({ where: { id: req.params.id } });
      res.json({ message: 'Deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete item' });
    }
  });

  // Dashboard Stats (Admin Only)
  app.get('/api/dashboard/stats', authenticateToken, async (req: any, res) => {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Admins only' });
    const totalAppointments = await prisma.appointment.count();
    const totalRevenue = await prisma.appointment.aggregate({
      where: { status: 'COMPLETED' },
      _count: { id: true }
    });

    // Manually calculate revenue from services for completed appointments in SQLite
    const completedAppointments = await prisma.appointment.findMany({
      where: { status: 'COMPLETED' },
      include: { service: true }
    });
    
    const revenue = completedAppointments.reduce((sum, appt) => sum + appt.service.price, 0);

    const totalClients = await prisma.user.count({ where: { role: 'CLIENT' } });
    const totalEmployees = await prisma.employee.count();

    // Calculate monthly stats for the last 6 months
    const monthlyStats = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
      
      const count = await prisma.appointment.count({
        where: {
          dateTime: { gte: start, lte: end },
          status: { not: 'CANCELLED' }
        }
      });
      
      monthlyStats.push({
        name: start.toLocaleString('es-ES', { month: 'short' }).toUpperCase().replace('.', ''),
        count
      });
    }

    res.json({
      totalAppointments,
      totalRevenue: revenue,
      totalClients,
      totalEmployees,
      monthlyStats
    });
  });

  // --- VITE MIDDLEWARE ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
