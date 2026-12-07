const { spawn } = require('child_process');
const path = require('path');
const StudentProfile = require('../models/StudentProfile');
const AlumniProfile = require('../models/AlumniProfile');
const Opportunity = require('../models/Opportunity');
const Event = require('../models/Event');
const Resource = require('../models/Resource');
const AIModelRegistry = require('../models/AIModelRegistry');
const Recommendation = require('../models/Recommendation');

const PYTHON_SCRIPT = path.join(__dirname, '../../ml/recommender.py');

/**
 * Invokes the Python Scikit-learn TF-IDF + Cosine Similarity microservice.
 */
const runPythonRecommender = (payload) =>
  new Promise((resolve, reject) => {
    const pyCmd =
      process.env.PYTHON_BIN || (process.platform === 'win32' ? 'python' : 'python3');
    const proc = spawn(pyCmd, [PYTHON_SCRIPT], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';

    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error('Python ML recommender timed out'));
    }, 15000);

    proc.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    proc.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    proc.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        return reject(new Error(stderr || `Python recommender exited with code ${code}`));
      }
      try {
        resolve(JSON.parse(stdout));
      } catch (err) {
        reject(new Error(`Invalid JSON from recommender.py: ${err.message}`));
      }
    });

    proc.stdin.write(JSON.stringify(payload));
    proc.stdin.end();
  });

const ensureRegistryEntry = async () => {
  await AIModelRegistry.findOneAndUpdate(
    { modelName: 'ANVAYA-TFIDF-Cosine-v1' },
    {
      $setOnInsert: {
        modelName: 'ANVAYA-TFIDF-Cosine-v1',
        algorithm: 'TF-IDF Vectorization + Cosine Similarity (Scikit-learn)',
        description:
          'Computes TF-IDF vectors (unigrams & bigrams, English stop-words removed) over student skills/interests/goals/branch and matches against alumni, jobs, events, and resources.',
        minThreshold: 0.001,
        ngramRange: '(1, 2)',
        isActive: true,
      },
    },
    { upsert: true, new: true }
  );
};

// Deterministic fallback if Python runtime is unavailable
const fallbackScoreAlumni = (studentProfile, alumniProfile) => {
  const toSet = (arr) =>
    new Set((Array.isArray(arr) ? arr : []).map((s) => String(s).trim().toLowerCase()).filter(Boolean));
  const sSkills = toSet(studentProfile?.skills);
  const aSkills = toSet(alumniProfile?.skills);
  let score = 0;
  const reasons = [];
  const shared = [...sSkills].filter((s) => aSkills.has(s));
  if (shared.length > 0 && sSkills.size > 0) {
    const pts = Math.min(50, Math.round((shared.length / sSkills.size) * 50));
    score += pts;
    reasons.push(`Shared skills: ${shared.slice(0, 4).join(', ')}`);
  }
  return { score, reasons };
};

const syncRecommendations = async (studentUserId, type, scoredItems, titleLookup) => {
  if (!scoredItems.length) return new Map();

  const existingDocs = await Recommendation.find({
    user: studentUserId,
    type,
    targetId: { $in: scoredItems.map((s) => s.id) },
  }).lean();

  const existingByTarget = new Map(existingDocs.map((d) => [String(d.targetId), d]));
  const ops = [];

  for (const item of scoredItems) {
    if (item.score <= 0) continue;
    const prev = existingByTarget.get(String(item.id));
    if (prev && (prev.status === 'Rejected' || prev.status === 'Dismissed')) {
      continue;
    }
    ops.push({
      updateOne: {
        filter: { user: studentUserId, type, targetId: item.id },
        update: {
          $set: {
            targetTitle: titleLookup.get(String(item.id)) || '',
            score: item.score,
            reason: item.reasons?.[0] || 'Profile similarity match',
            reasons: item.reasons || [],
          },
          $setOnInsert: { status: 'Approved' },
        },
        upsert: true,
      },
    });
  }

  if (ops.length > 0) {
    await Recommendation.bulkWrite(ops, { ordered: false });
  }

  const refreshed = await Recommendation.find({
    user: studentUserId,
    type,
    targetId: { $in: scoredItems.map((s) => s.id) },
  }).lean();

  return new Map(refreshed.map((d) => [String(d.targetId), d]));
};

/**
 * GET /api/recommendations/alumni
 * Student-only ranked alumni mentor recommendations via Python TF-IDF + Cosine Similarity.
 */
const getAlumniRecommendations = async (req, res) => {
  try {
    const studentUserId = req.user._id;
    const studentProfile = await StudentProfile.findOne({ user: studentUserId }).lean();

    if (!studentProfile) {
      return res.status(200).json({
        success: true,
        count: 0,
        total: 0,
        currentPage: 1,
        totalPages: 1,
        studentProfileComplete: false,
        message: 'Complete your student profile to receive personalised mentor recommendations.',
        data: [],
        discoveryData: [],
      });
    }

    const hasSkills = Array.isArray(studentProfile.skills) && studentProfile.skills.length > 0;
    const hasInterests = Array.isArray(studentProfile.interests) && studentProfile.interests.length > 0;
    const hasGoals = typeof studentProfile.careerGoals === 'string' && studentProfile.careerGoals.trim().length > 0;
    const studentProfileComplete = hasSkills || hasInterests || hasGoals;

    const allAlumni = await AlumniProfile.find({})
      .populate('user', 'name avatar role isVerified')
      .lean();

    const eligibleAlumni = allAlumni.filter(
      (a) => a.user !== null && a.user._id.toString() !== studentUserId.toString()
    );

    if (eligibleAlumni.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        total: 0,
        currentPage: 1,
        totalPages: 1,
        studentProfileComplete,
        data: [],
        discoveryData: [],
      });
    }

    await ensureRegistryEntry();

    let mlScores = [];
    let algorithmUsed = 'TF-IDF Vectorization + Cosine Similarity (Scikit-learn)';
    try {
      const mlResult = await runPythonRecommender({
        student: studentProfile,
        alumni: eligibleAlumni.map((a) => ({
          _id: String(a._id),
          skills: a.skills,
          expertise: a.expertise,
          company: a.company,
          designation: a.designation,
          branch: a.branch,
          department: a.department,
          bio: a.bio,
        })),
      });
      mlScores = mlResult.mentors || [];
    } catch (mlErr) {
      console.warn('Python recommender fallback triggered:', mlErr.message);
      algorithmUsed = 'Fallback Weighted Overlap';
      mlScores = eligibleAlumni.map((a) => {
        const fb = fallbackScoreAlumni(studentProfile, a);
        return { id: String(a._id), raw_score: fb.score / 100, score: fb.score, reasons: fb.reasons };
      });
    }

    const scoreMap = new Map(mlScores.map((m) => [String(m.id), m]));
    const titleLookup = new Map(
      eligibleAlumni.map((a) => [String(a._id), `${a.user?.name} — ${a.designation} @ ${a.company}`])
    );

    const recDocMap = await syncRecommendations(studentUserId, 'Mentor', mlScores, titleLookup);

    const scored = eligibleAlumni
      .map((alumni) => {
        const ml = scoreMap.get(String(alumni._id)) || { score: 0, reasons: [] };
        const recDoc = recDocMap.get(String(alumni._id));
        if (recDoc && (recDoc.status === 'Rejected' || recDoc.status === 'Dismissed')) {
          return null;
        }
        return {
          ...alumni,
          recommendationId: recDoc?._id || null,
          score: ml.score,
          reasons: ml.reasons || [],
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);

    const personalisedScored = scored.filter((a) => a.score > 0);
    const discoveryScored = scored.filter((a) => a.score === 0);

    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 6));
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const skip = (page - 1) * limit;
    const total = personalisedScored.length;
    const paginated = personalisedScored.slice(skip, skip + limit);

    const shapeItem = ({ user, score, reasons, recommendationId, ...profile }) => ({
      _id: profile._id,
      recommendationId,
      score,
      reasons,
      user: {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
        isVerified: user.isVerified,
      },
      company: profile.company,
      designation: profile.designation,
      experience: profile.experience,
      skills: profile.skills,
      expertise: profile.expertise,
      bio: profile.bio,
      location: profile.location,
      graduationYear: profile.graduationYear,
      availableForMentorship: profile.availableForMentorship,
    });

    const data = paginated.map(shapeItem);
    const discoveryData = discoveryScored.slice(0, 3).map(shapeItem);

    return res.status(200).json({
      success: true,
      algorithm: algorithmUsed,
      count: data.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit) || 1,
      studentProfileComplete,
      discoveryCount: discoveryScored.length,
      data,
      discoveryData,
    });
  } catch (error) {
    console.error('Error computing alumni recommendations:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error generating recommendations',
    });
  }
};

/**
 * GET /api/recommendations/all
 * Returns multi-entity recommendations (Jobs, Events, Resources) via Python TF-IDF engine.
 */
const getAllEntityRecommendations = async (req, res) => {
  try {
    const studentUserId = req.user._id;
    const studentProfile = await StudentProfile.findOne({ user: studentUserId }).lean();
    if (!studentProfile) {
      return res.status(200).json({
        success: true,
        data: { jobs: [], events: [], resources: [] },
      });
    }

    const [jobs, events, resources] = await Promise.all([
      Opportunity.find({ isActive: true, isApproved: true }).populate('postedBy', 'name').lean(),
      Event.find({ isActive: true, isApproved: true }).populate('createdBy', 'name').lean(),
      Resource.find({ isApproved: true }).populate('uploadedBy', 'name').lean(),
    ]);

    await ensureRegistryEntry();

    let mlResult = { jobs: [], events: [], resources: [] };
    try {
      mlResult = await runPythonRecommender({
        student: studentProfile,
        alumni: [],
        jobs,
        events,
        resources,
      });
    } catch (err) {
      console.warn('Multi-entity Python recommender warning:', err.message);
    }

    const [jobRecDocs, eventRecDocs, resourceRecDocs] = await Promise.all([
      syncRecommendations(
        studentUserId,
        'Job',
        mlResult.jobs || [],
        new Map(jobs.map((j) => [String(j._id), `${j.title} @ ${j.company}`]))
      ),
      syncRecommendations(
        studentUserId,
        'Event',
        mlResult.events || [],
        new Map(events.map((e) => [String(e._id), e.title]))
      ),
      syncRecommendations(
        studentUserId,
        'Resource',
        mlResult.resources || [],
        new Map(resources.map((r) => [String(r._id), r.title]))
      ),
    ]);

    const attach = (items, scores, recMap) => {
      const sMap = new Map((scores || []).map((s) => [String(s.id), s]));
      return items
        .map((item) => {
          const s = sMap.get(String(item._id)) || { score: 0, reasons: [] };
          const rec = recMap.get(String(item._id));
          if (s.score <= 0 || (rec && (rec.status === 'Rejected' || rec.status === 'Dismissed'))) {
            return null;
          }
          return { ...item, recommendationId: rec?._id || null, score: s.score, reasons: s.reasons };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4);
    };

    res.status(200).json({
      success: true,
      data: {
        jobs: attach(jobs, mlResult.jobs, jobRecDocs),
        events: attach(events, mlResult.events, eventRecDocs),
        resources: attach(resources, mlResult.resources, resourceRecDocs),
      },
    });
  } catch (error) {
    console.error('Error computing multi-entity recommendations:', error);
    res.status(500).json({ success: false, message: 'Server error computing recommendations' });
  }
};

/**
 * PUT /api/recommendations/:id/dismiss
 * Student dismisses a recommendation (Report Fig 3-28).
 */
const dismissRecommendation = async (req, res) => {
  try {
    const rec = await Recommendation.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { status: 'Dismissed' } },
      { new: true }
    );
    if (!rec) {
      return res.status(404).json({ success: false, message: 'Recommendation not found' });
    }
    res.status(200).json({ success: true, message: 'Recommendation dismissed', data: rec });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error dismissing recommendation' });
  }
};

module.exports = {
  getAlumniRecommendations,
  getAllEntityRecommendations,
  dismissRecommendation,
};
