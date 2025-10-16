// server.js
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import httpStatus from 'http-status';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve static files from uploads directory
app.use('/uploads', express.static(uploadsDir));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, and DOCX are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Connection Error:", err));

// User Schema with admin field
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  mobile: String,
  password: String,
  isAdmin: { type: Boolean, default: false },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Job Schema
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: String,
  salary: String,
  description: String,
  requirements: [String],
  type: { type: String, enum: ['Full-time', 'Part-time', 'Contract', 'Internship'], default: 'Full-time' },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const Job = mongoose.model('Job', jobSchema);

// Job Application Schema
const applicationSchema = new mongoose.Schema({
  jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: String,
  userEmail: String,
  userMobile: String,
  resume: String, // URL or file path
  coverLetter: String,
  status: { 
    type: String, 
    enum: ['Applied', 'Shortlisted', 'Rejected', 'Interview', 'Selected'], 
    default: 'Applied' 
  },
  appliedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Application = mongoose.model('Application', applicationSchema);

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Middleware to verify admin
const authenticateAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user || !user.isAdmin) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Configure nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD
  }
});

// ============ AUTH ROUTES ============

app.post('/api/register', async (req, res) => {
  const { name, email, mobileNumber, password } = req.body;
  
  try {
    const existingUserByEmail = await User.findOne({ email });

    if (existingUserByEmail) {
      return res.status(httpStatus.CONFLICT).json({ message: "Email already registered" });
    }

    if (mobileNumber) {
      const existingUserByMobile = await User.findOne({ mobile: mobileNumber });
      if (existingUserByMobile) {
        return res.status(400).json({ message: "Mobile number already registered" });
      }
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = new User({ 
      name, 
      email, 
      mobile: mobileNumber,
      password: hashedPassword 
    });
    
    await newUser.save();
    res.status(201).json({ success: true, message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error registering user", error });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(400).json({ success: false, message: "User not found. Please register first." });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Incorrect password!" });
    }
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "24h" });
    
    res.json({ 
      success: true, 
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
});

// ============ ADMIN ROUTES ============

app.post('/api/admin/register', async (req, res) => {
  const { name, email, password } = req.body;
  
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newAdmin = new User({ 
      name, 
      email, 
      password: hashedPassword,
      isAdmin: true
    });
    
    await newAdmin.save();
    res.status(201).json({ success: true, message: "Admin registered successfully" });
  } catch (error) {
    console.error("Admin Register Error:", error);
    res.status(500).json({ success: false, message: "Error registering admin", error: error.message });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const user = await User.findOne({ email, isAdmin: true });
    
    if (!user) {
      return res.status(400).json({ success: false, message: "Admin not found or unauthorized" });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Incorrect password!" });
    }
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "24h" });
    
    res.json({ 
      success: true, 
      token,
      admin: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error("Admin Login Error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.get('/api/admin/users', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching users" });
  }
});

app.delete('/api/admin/users/:id', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting user" });
  }
});

app.patch('/api/admin/users/:id/toggle-admin', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    
    user.isAdmin = !user.isAdmin;
    await user.save();
    
    res.json({ success: true, message: "User admin status updated", user: { id: user._id, isAdmin: user.isAdmin } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating user" });
  }
});

app.get('/api/admin/stats', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ isActive: true });
    const adminUsers = await User.countDocuments({ isAdmin: true });
    
    res.json({
      success: true,
      stats: {
        totalUsers,
        totalJobs,
        activeJobs,
        adminUsers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching stats" });
  }
});

// ============ JOB ROUTES ============

// Get all active jobs (public)
app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true })
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching jobs" });
  }
});

// Get all jobs including inactive (Admin only)
app.get('/api/admin/jobs', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching jobs" });
  }
});

// Create job (Admin only)
app.post('/api/admin/jobs', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const { title, company, location, salary, description, requirements, type } = req.body;
    
    const newJob = new Job({
      title,
      company,
      location,
      salary,
      description,
      requirements,
      type,
      postedBy: req.user.userId
    });
    
    await newJob.save();
    res.status(201).json({ success: true, message: "Job created successfully", job: newJob });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error creating job" });
  }
});

// Update job (Admin only)
app.put('/api/admin/jobs/:id', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    res.json({ success: true, message: "Job updated successfully", job });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating job" });
  }
});

// Delete job (Admin only)
app.delete('/api/admin/jobs/:id', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    res.json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error deleting job" });
  }
});

// Toggle job active status (Admin only)
app.patch('/api/admin/jobs/:id/toggle-active', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    
    job.isActive = !job.isActive;
    await job.save();
    
    res.json({ success: true, message: "Job status updated", job });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating job" });
  }
});

// ============ APPLICATION ROUTES ============

// Apply for a job (User authenticated) - UPDATED TO HANDLE FILE UPLOADS
app.post('/api/apply', authenticateToken, upload.single('resume'), async (req, res) => {
  try {
    const { jobId, coverLetter, resume: resumeLink } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({ jobId, userId: req.user.userId });
    if (existingApplication) {
      return res.status(400).json({ success: false, message: "You have already applied for this job" });
    }

    // Determine resume path - either uploaded file or provided link
    let resumePath;
    if (req.file) {
      // File was uploaded
      resumePath = `/uploads/${req.file.filename}`;
    } else if (resumeLink) {
      // Link was provided
      resumePath = resumeLink;
    } else {
      return res.status(400).json({ success: false, message: "Please provide a resume (file or link)" });
    }

    const application = new Application({
      jobId,
      userId: req.user.userId,
      userName: user.name,
      userEmail: user.email,
      userMobile: user.mobile,
      resume: resumePath,
      coverLetter
    });

    await application.save();
    res.status(201).json({ success: true, message: "Application submitted successfully", application });
  } catch (error) {
    console.error("Apply error:", error);
    res.status(500).json({ success: false, message: "Error submitting application", error: error.message });
  }
});

// Get applications for a specific job (Admin only)
app.get('/api/admin/applications/:jobId', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const applications = await Application.find({ jobId: req.params.jobId })
      .populate('userId', 'name email mobile')
      .sort({ appliedAt: -1 });
    
    res.json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching applications" });
  }
});

// Get all applications (Admin only)
app.get('/api/admin/applications', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('jobId', 'title company')
      .populate('userId', 'name email mobile')
      .sort({ appliedAt: -1 });
    
    res.json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching applications" });
  }
});

// Update application status (Admin only)
app.patch('/api/admin/applications/:appId', authenticateToken, authenticateAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.appId,
      { status, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    res.json({ success: true, message: "Application status updated", application });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error updating application" });
  }
});

// Get user's applications
app.get('/api/my-applications', authenticateToken, async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user.userId })
      .populate('jobId', 'title company location salary')
      .sort({ appliedAt: -1 });
    
    res.json({ success: true, applications });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching your applications" });
  }
});

const PORT = process.env.PORT || 8083;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));