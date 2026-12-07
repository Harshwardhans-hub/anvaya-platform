const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const AlumniProfile = require('../models/AlumniProfile');
const MentorshipRequest = require('../models/MentorshipRequest');
const Opportunity = require('../models/Opportunity');
const Event = require('../models/Event');
const Resource = require('../models/Resource');
const Recommendation = require('../models/Recommendation');
const AIModelRegistry = require('../models/AIModelRegistry');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');

const logAdminAction = async (adminId, action, targetType, targetId, details) => {
  await AuditLog.create({
    admin: adminId,
    action,
    targetType,
    targetId,
    details,
  });
};

/**
 * GET /api/admin/stats
 */
const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      studentCount,
      alumniCount,
      pendingVerifications,
      mentorshipTotal,
      acceptedMentorships,
      opportunityCount,
      eventCount,
      resourceCount,
      recommendationCount,
      aiModels,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'alumni' }),
      User.countDocuments({ role: 'alumni', verificationStatus: 'pending' }),
      MentorshipRequest.countDocuments(),
      MentorshipRequest.countDocuments({ status: 'accepted' }),
      Opportunity.countDocuments(),
      Event.countDocuments(),
      Resource.countDocuments(),
      Recommendation.countDocuments(),
      AIModelRegistry.find().lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        studentCount,
        alumniCount,
        pendingVerifications,
        mentorshipTotal,
        acceptedMentorships,
        opportunityCount,
        eventCount,
        resourceCount,
        recommendationCount,
        aiModels,
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, message: 'Server error loading admin statistics' });
  }
};

/**
 * GET /api/admin/users
 */
const getUsers = async (req, res) => {
  try {
    const query = {};
    if (req.query.role && ['student', 'alumni', 'admin'].includes(req.query.role)) {
      query.role = req.query.role;
    }
    if (
      req.query.verificationStatus &&
      ['pending', 'verified', 'rejected'].includes(req.query.verificationStatus)
    ) {
      query.verificationStatus = req.query.verificationStatus;
    }

    const users = await User.find(query).sort({ createdAt: -1 }).lean();
    const userIds = users.map((u) => u._id);

    const [studentProfiles, alumniProfiles] = await Promise.all([
      StudentProfile.find({ user: { $in: userIds } }).lean(),
      AlumniProfile.find({ user: { $in: userIds } }).lean(),
    ]);

    const sMap = new Map(studentProfiles.map((p) => [String(p.user), p]));
    const aMap = new Map(alumniProfiles.map((p) => [String(p.user), p]));

    const enriched = users.map((u) => ({
      ...u,
      profile: u.role === 'alumni' ? aMap.get(String(u._id)) || null : sMap.get(String(u._id)) || null,
    }));

    res.status(200).json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error listing users' });
  }
};

/**
 * PUT /api/admin/users/:id/verify
 */
const verifyUserAccount = async (req, res) => {
  try {
    const { decision, note } = req.body; // 'verified' or 'rejected'
    if (!['verified', 'rejected'].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: 'Decision must be "verified" or "rejected"',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isVerified = decision === 'verified';
    user.verificationStatus = decision;
    await user.save();

    await logAdminAction(
      req.user._id,
      decision === 'verified' ? 'VERIFY_USER' : 'REJECT_USER',
      'User',
      user._id,
      `${decision} account for ${user.name} (${user.email})${note ? ` — ${note}` : ''}`
    );

    await Notification.create({
      recipient: user._id,
      sender: req.user._id,
      type: decision === 'verified' ? 'account_verified' : 'account_rejected',
      title:
        decision === 'verified'
          ? 'Institutional Account Verified'
          : 'Account Verification Update',
      message:
        decision === 'verified'
          ? 'An administrator has verified your institutional account.'
          : `Your verification status was updated to rejected.${note ? ` Note: ${note}` : ''}`,
      relatedId: user._id,
    });

    res.status(200).json({
      success: true,
      message: `Account marked as ${decision}`,
      data: user.toSafeObject(),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error updating verification' });
  }
};

/**
 * GET /api/admin/content
 */
const getAllModerationContent = async (req, res) => {
  try {
    const [opportunities, events, resources] = await Promise.all([
      Opportunity.find().sort({ createdAt: -1 }).populate('postedBy', 'name email role').lean(),
      Event.find().sort({ createdAt: -1 }).populate('createdBy', 'name email role').lean(),
      Resource.find().sort({ createdAt: -1 }).populate('uploadedBy', 'name email role').lean(),
    ]);

    res.status(200).json({
      success: true,
      data: { opportunities, events, resources },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error loading moderation queue' });
  }
};

/**
 * PUT /api/admin/content/:kind/:id
 */
const moderateContent = async (req, res) => {
  try {
    const { kind, id } = req.params;
    const { isApproved } = req.body;
    const modelMap = { opportunity: Opportunity, event: Event, resource: Resource };
    const Model = modelMap[kind];
    if (!Model) {
      return res.status(400).json({ success: false, message: 'Invalid content kind' });
    }

    const updated = await Model.findByIdAndUpdate(
      id,
      { $set: { isApproved: Boolean(isApproved) } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    await logAdminAction(
      req.user._id,
      isApproved ? 'APPROVE_CONTENT' : 'HIDE_CONTENT',
      kind,
      updated._id,
      `${isApproved ? 'Approved' : 'Hidden'} ${kind}: ${updated.title}`
    );

    res.status(200).json({ success: true, message: 'Content status updated', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error moderating content' });
  }
};

/**
 * GET /api/admin/recommendations
 */
const getAdminRecommendations = async (req, res) => {
  try {
    const recs = await Recommendation.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('user', 'name email role')
      .lean();
    res.status(200).json({ success: true, count: recs.length, data: recs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching recommendations' });
  }
};

/**
 * PUT /api/admin/recommendations/:id
 */
const reviewRecommendation = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid recommendation status' });
    }
    const rec = await Recommendation.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!rec) {
      return res.status(404).json({ success: false, message: 'Recommendation not found' });
    }

    await logAdminAction(
      req.user._id,
      `RECOMMENDATION_${status.toUpperCase()}`,
      'Recommendation',
      rec._id,
      `Set recommendation (${rec.type}: ${rec.targetTitle}) status to ${status}`
    );

    res.status(200).json({ success: true, data: rec });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error updating recommendation' });
  }
};

/**
 * GET /api/admin/audit-logs
 */
const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .sort({ createdAt: -1 })
      .limit(60)
      .populate('admin', 'name email')
      .lean();
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error loading audit logs' });
  }
};

module.exports = {
  getAdminStats,
  getUsers,
  verifyUserAccount,
  getAllModerationContent,
  moderateContent,
  getAdminRecommendations,
  reviewRecommendation,
  getAuditLogs,
};
