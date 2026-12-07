const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });

const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const AlumniProfile = require('../models/AlumniProfile');
const Opportunity = require('../models/Opportunity');
const Event = require('../models/Event');
const Resource = require('../models/Resource');
const AIModelRegistry = require('../models/AIModelRegistry');

async function seedAll() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: 'anvaya' });
    console.log('Connected to MongoDB (anvaya).');

    // 1. Seed Admin account
    let admin = await User.findOne({ $or: [{ email: 'admin@gmail.com' }, { email: 'admin@anvaya.edu' }] });
    if (!admin) {
      admin = await User.create({
        name: 'Department Admin',
        email: 'admin@gmail.com',
        password: 'admin@123',
        role: 'admin',
        isVerified: true,
        verificationStatus: 'verified',
        emailVerified: true,
      });
      console.log('Created Admin: admin@gmail.com / admin@123');
    } else {
      admin.email = 'admin@gmail.com';
      admin.password = 'admin@123';
      await admin.save();
      console.log('Updated Admin: admin@gmail.com / admin@123');
    }

    // 2. Seed Demo Student
    let student = await User.findOne({ email: 'aarav.student@anvaya.edu' });
    if (!student) {
      student = await User.create({
        name: 'Aarav Patel',
        email: 'aarav.student@anvaya.edu',
        password: 'Password@123',
        role: 'student',
        isVerified: true,
        verificationStatus: 'verified',
        emailVerified: true,
      });
      await StudentProfile.create({
        user: student._id,
        rollNo: '0827CS231045',
        department: 'Computer Science and Engineering',
        branch: 'CSE',
        academicYear: '3rd Year',
        gender: 'Male',
        skills: ['React', 'Node.js', 'Python', 'System Design'],
        interests: ['Full-Stack Development', 'Cloud Architecture', 'FAANG Interview Prep'],
        careerGoals: 'Software Engineer at a top product company',
        bio: '3rd year CSE undergraduate interested in distributed backends and React.',
        githubUrl: 'https://github.com/anvaya-demo',
        linkedinUrl: 'https://linkedin.com/in/anvaya-demo',
      });
      console.log('Created Demo Student: aarav.student@anvaya.edu / Password@123');
    }

    // Ensure existing seeded alumni are verified
    await User.updateMany(
      { role: 'alumni', email: /@alumni\.anvaya\.edu$/i },
      { $set: { isVerified: true, verificationStatus: 'verified', emailVerified: true } }
    );

    const priya = await User.findOne({ email: 'priya.sharma@alumni.anvaya.edu' });
    const rohan = await User.findOne({ email: 'rohan.verma@alumni.anvaya.edu' });
    const divya = await User.findOne({ email: 'divya.iyer@alumni.anvaya.edu' });
    const posterId = priya?._id || admin._id;

    // 3. Seed Opportunities
    if ((await Opportunity.countDocuments()) === 0) {
      await Opportunity.insertMany([
        {
          title: 'Software Engineering Intern (Backend & Cloud)',
          type: 'Internship',
          company: 'Google India',
          location: 'Bengaluru, Karnataka',
          description:
            '6-month engineering internship building scalable microservices in Go and Node.js with mentorship from senior engineers.',
          applyLink: 'https://careers.google.com/students/',
          skills: ['Go', 'Node.js', 'Kubernetes', 'System Design'],
          postedBy: priya?._id || posterId,
          isActive: true,
          isApproved: true,
        },
        {
          title: 'Junior Cloud & .NET Developer',
          type: 'Job',
          company: 'Microsoft',
          location: 'Hyderabad, Telangana',
          description:
            'Full-time SDE-1 opportunity working on Azure cloud infrastructure, TypeScript APIs, and distributed telemetry.',
          applyLink: 'https://careers.microsoft.com/',
          skills: ['TypeScript', 'Azure', 'C#', 'GraphQL'],
          postedBy: rohan?._id || posterId,
          isActive: true,
          isApproved: true,
        },
        {
          title: 'Applied AI / Machine Learning Intern',
          type: 'Internship',
          company: 'Infosys Labs',
          location: 'Pune, Maharashtra (Hybrid)',
          description:
            'Research & engineering internship working on NLP, TF-IDF retrieval, and PyTorch model deployment.',
          applyLink: 'https://www.infosys.com/careers/',
          skills: ['Python', 'PyTorch', 'NLP', 'Machine Learning'],
          postedBy: divya?._id || posterId,
          isActive: true,
          isApproved: true,
        },
      ]);
      console.log('Seeded 3 demo Opportunities.');
    }

    // 4. Seed Technical Events
    if ((await Event.countDocuments()) === 0) {
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const twoWeeks = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      await Event.insertMany([
        {
          title: 'Cracking System Design & FAANG Interviews',
          type: 'Webinar',
          date: nextWeek,
          time: '5:00 PM IST',
          mode: 'online',
          meetingLink: 'https://meet.google.com/anvaya-system-design',
          location: 'Online (Google Meet)',
          speakerBio: 'Priya Sharma — Senior Software Engineer at Google India (Batch 2019)',
          description:
            'Deep dive into scalable architectures, caching, load balancing, and real campus-to-FAANG interview strategies.',
          createdBy: priya?._id || posterId,
          isActive: true,
          isApproved: true,
        },
        {
          title: 'Hands-on Workshop: Applied ML & TF-IDF Pipelines',
          type: 'Workshop',
          date: twoWeeks,
          time: '3:00 PM IST',
          mode: 'in-person',
          location: 'CSE Seminar Hall, AITR Indore',
          speakerBio: 'Divya Iyer — AI / ML Engineer at Infosys Labs (Batch 2022)',
          description:
            'Build end-to-end text vectorization and recommendation pipelines in Python with Scikit-learn.',
          createdBy: divya?._id || posterId,
          isActive: true,
          isApproved: true,
        },
      ]);
      console.log('Seeded 2 demo Events.');
    }

    // 5. Seed Educational Resources
    if ((await Resource.countDocuments()) === 0) {
      await Resource.insertMany([
        {
          title: 'System Design Interview Roadmap (2026 Edition)',
          type: 'Link',
          description:
            'Structured guide covering load balancers, consistent hashing, database sharding, and real interview case studies.',
          url: 'https://github.com/donnemartin/system-design-primer',
          tags: ['System Design', 'Backend', 'Interviews'],
          uploadedBy: priya?._id || posterId,
          isApproved: true,
        },
        {
          title: 'React 19 & Frontend Architecture Checklist',
          type: 'Link',
          description:
            'Curated frontend best practices covering hooks, performance profiling, and accessible component design.',
          url: 'https://react.dev/learn',
          tags: ['React', 'Frontend', 'Performance'],
          uploadedBy: posterId,
          isApproved: true,
        },
        {
          title: 'Scikit-learn TF-IDF & NLP Tutorial',
          type: 'Video',
          description:
            'Official Scikit-learn text feature extraction documentation and walkthrough for ML recommendations.',
          url: 'https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction',
          tags: ['Python', 'Machine Learning', 'TF-IDF'],
          uploadedBy: divya?._id || posterId,
          isApproved: true,
        },
      ]);
      console.log('Seeded 3 demo Educational Resources.');
    }

    // 6. Ensure AIModelRegistry entry
    await AIModelRegistry.findOneAndUpdate(
      { modelName: 'ANVAYA-TFIDF-Cosine-v1' },
      {
        $setOnInsert: {
          modelName: 'ANVAYA-TFIDF-Cosine-v1',
          algorithm: 'TF-IDF Vectorization + Cosine Similarity (Scikit-learn)',
          description:
            'Computes TF-IDF vectors (unigrams & bigrams, English stop-words removed) and cosine similarity across student and alumni/content profiles.',
          minThreshold: 0.001,
          ngramRange: '(1, 2)',
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );

    console.log('Full database seeding completed!');
  } catch (error) {
    console.error('Seed all failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAll();
