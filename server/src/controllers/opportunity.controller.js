const mongoose = require('mongoose');
const Opportunity = require('../models/Opportunity');
const StudentProfile = require('../models/StudentProfile');
const User = require('../models/User');
const Notification = require('../models/Notification');

const isValidHttpUrl = (str) => {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * GET /api/opportunities
 */
const getOpportunities = async (req, res) => {
  try {
    const query = {};
    if (req.user?.role !== 'admin') {
      query.isApproved = true;
      query.isActive = true;
    }
    if (req.query.mine === 'true' && req.user?._id) {
      query.postedBy = req.user._id;
    }
    if (req.query.type && ['Job', 'Internship'].includes(req.query.type)) {
      query.type = req.query.type;
    }
    if (req.query.company && req.query.company.trim()) {
      query.company = { $regex: new RegExp(req.query.company.trim(), 'i') };
    }
    if (req.query.location && req.query.location.trim()) {
      query.location = { $regex: new RegExp(req.query.location.trim(), 'i') };
    }
    if (req.query.search && req.query.search.trim()) {
      const rx = new RegExp(req.query.search.trim(), 'i');
      query.$or = [
        { title: rx },
        { company: rx },
        { location: rx },
        { description: rx },
        { skills: { $in: [rx] } },
      ];
    }

    const list = await Opportunity.find(query)
      .sort({ createdAt: -1 })
      .populate('postedBy', 'name role avatar isVerified')
      .lean();

    const userIdStr = req.user?._id ? String(req.user._id) : null;
    const formatted = list.map((op) => ({
      ...op,
      applicationCount: op.applications?.length || 0,
      hasApplied: userIdStr
        ? (op.applications || []).some((a) => String(a.student) === userIdStr)
        : false,
    }));

    res.status(200).json({ success: true, count: formatted.length, data: formatted });
  } catch (error) {
    console.error('Error fetching opportunities:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving opportunities' });
  }
};

/**
 * POST /api/opportunities
 */
const createOpportunity = async (req, res) => {
  try {
    const { title, type, company, location, description, applyLink, skills } = req.body;

    if (!title?.trim() || !company?.trim() || !location?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title, company, location, and description are required',
      });
    }

    if (!applyLink || !isValidHttpUrl(applyLink.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid application URL (starting with http:// or https://)',
      });
    }

    const normalizedSkills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof skills === 'string'
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const opp = await Opportunity.create({
      title: title.trim(),
      type: type === 'Job' ? 'Job' : 'Internship',
      company: company.trim(),
      location: location.trim(),
      description: description.trim(),
      applyLink: applyLink.trim(),
      skills: normalizedSkills,
      postedBy: req.user._id,
      isActive: true,
      isApproved: true,
    });

    // Notify students
    const students = await User.find({ role: 'student' }).select('_id').lean();
    if (students.length > 0) {
      await Notification.insertMany(
        students.map((st) => ({
          recipient: st._id,
          sender: req.user._id,
          type: 'opportunity_posted',
          title: `New ${opp.type}: ${opp.title}`,
          message: `${req.user.name} posted a ${opp.type} opening at ${opp.company} (${opp.location}).`,
          relatedId: opp._id,
        }))
      );
    }

    const populated = await Opportunity.findById(opp._id).populate(
      'postedBy',
      'name role avatar isVerified'
    );

    res.status(201).json({
      success: true,
      message: 'Opportunity published successfully!',
      data: populated,
    });
  } catch (error) {
    console.error('Error creating opportunity:', error);
    res.status(500).json({ success: false, message: 'Server error publishing opportunity' });
  }
};

/**
 * POST /api/opportunities/:id/apply
 */
const applyToOpportunity = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid opportunity ID' });
    }

    const opp = await Opportunity.findById(id);
    if (!opp || !opp.isActive) {
      return res.status(404).json({ success: false, message: 'Opportunity not found or closed' });
    }

    const already = opp.applications.find(
      (a) => String(a.student) === String(req.user._id)
    );
    if (already) {
      return res.status(200).json({
        success: true,
        message: 'Application already recorded; redirecting to application link.',
        data: { applyLink: opp.applyLink, alreadyApplied: true },
      });
    }

    let resumeUrl = '';
    if (req.file) {
      resumeUrl = `/uploads/resumes/${req.file.filename}`;
    } else {
      const sp = await StudentProfile.findOne({ user: req.user._id }).select('resumeUrl').lean();
      resumeUrl = sp?.resumeUrl || '';
    }

    opp.applications.push({
      student: req.user._id,
      resumeUrl,
      note: (req.body.note || '').trim(),
    });
    await opp.save();

    res.status(201).json({
      success: true,
      message: 'Application registered successfully!',
      data: {
        opportunityId: opp._id,
        applyLink: opp.applyLink,
        resumeUrl,
      },
    });
  } catch (error) {
    console.error('Error applying to opportunity:', error);
    res.status(500).json({ success: false, message: 'Server error submitting application' });
  }
};

/**
 * DELETE /api/opportunities/:id
 */
const deleteOpportunity = async (req, res) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) {
      return res.status(404).json({ success: false, message: 'Opportunity not found' });
    }
    if (String(opp.postedBy) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to remove this listing' });
    }
    await opp.deleteOne();
    res.status(200).json({ success: true, message: 'Opportunity deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting opportunity' });
  }
};

module.exports = {
  getOpportunities,
  createOpportunity,
  applyToOpportunity,
  deleteOpportunity,
};
