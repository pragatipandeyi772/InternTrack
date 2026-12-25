import mongoose from "mongoose";
import Application from "../models/Application.js";

const allowedFields = ["company", "role", "location", "status", "appliedDate", "jobUrl", "notes"];

export async function getApplications(req, res, next) {
  try {
    const { search = "", status = "" } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search.trim()) {
      const safeSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { company: { $regex: safeSearch, $options: "i" } },
        { role: { $regex: safeSearch, $options: "i" } },
        { location: { $regex: safeSearch, $options: "i" } }
      ];
    }
    const applications = await Application.find(filter).sort({ appliedDate: -1, createdAt: -1 });
    res.json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    next(error);
  }
}

export async function getApplicationById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });
    res.json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
}

export async function createApplication(req, res, next) {
  try {
    const application = await Application.create(req.body);
    res.status(201).json({ success: true, message: "Application created.", data: application });
  } catch (error) {
    next(error);
  }
}

export async function updateApplication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([key]) => allowedFields.includes(key))
    );
    const application = await Application.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });
    res.json({ success: true, message: "Application updated.", data: application });
  } catch (error) {
    next(error);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });
    res.json({ success: true, message: "Application deleted." });
  } catch (error) {
    next(error);
  }
}

export async function getStats(req, res, next) {
  try {
    const [total, grouped] = await Promise.all([
      Application.countDocuments(),
      Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
    ]);
    const byStatus = Object.fromEntries(grouped.map((item) => [item._id, item.count]));
    res.json({ success: true, data: { total, byStatus } });
  } catch (error) {
    next(error);
  }
}
