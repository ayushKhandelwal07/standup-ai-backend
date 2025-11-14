import express, { Router } from "express";
import z from "zod";
import mongoose from "mongoose";
import { StandupEntry, AISummary, User, Team } from "../Database/models";
import { authenticate, AuthRequest } from "../middleware/auth";
import { analyzeIndividualStandup, analyzeTeamStandups } from "../services/aiService";

const router = Router();

// Standup Entry Schema
const StandupEntrySchema = z.object({
  yesterdayWork: z.string().min(1, { message: "Yesterday's work is required" }),
  todayPlan: z.string().min(1, { message: "Today's plan is required" }),
  blockers: z.string().optional().default("None"),
});

// Create today's standup
router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const validation = StandupEntrySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: validation.error.issues,
      });
    }

    const user = await User.findById(req.user?.id);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User must be in a team" });
    }

    const { yesterdayWork, todayPlan, blockers } = validation.data;

    // Create new standup entry (allow multiple standups per day)
    const standup = new StandupEntry({
      user: user._id,
      team: user.team,
      date: new Date(),
      yesterdayWork,
      todayPlan,
      blockers: blockers || "None",
    });

    await standup.save();

    // Trigger individual AI analysis asynchronously
    analyzeIndividualStandup({
      yesterdayWork,
      todayPlan,
      blockers: blockers || "None",
      userName: user.name,
    })
      .then((analysis) => {
        standup.aiAnalysis = analysis;
        standup.save().catch((err) => console.error("Error saving AI analysis:", err));
      })
      .catch((err) => console.error("Error in AI analysis:", err));

    res.status(201).json({
      message: "Standup entry created successfully",
      standup,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get today's standup
router.get("/today", authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User must be in a team" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    // Get the latest standup for today (most recent one)
    const standup = await StandupEntry.findOne({
      user: user._id,
      team: user.team,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    })
      .sort({ createdAt: -1 })
      .populate("user", "name email");

    if (!standup) {
      return res.status(404).json({ error: "No standup entry found for today" });
    }

    res.json({ standup });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update today's standup (only same day)
router.put("/today", authenticate, async (req: AuthRequest, res) => {
  try {
    const validation = StandupEntrySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: validation.error.issues,
      });
    }

    const user = await User.findById(req.user?.id);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User must be in a team" });
    }

    const { yesterdayWork, todayPlan, blockers } = validation.data;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    // Check if it's still today (prevent editing past standups)
    const now = new Date();
    const isToday = now >= today && now < tomorrow;

    if (!isToday) {
      return res.status(403).json({
        error: "Can only edit standup entries on the same day",
      });
    }

    // Find the latest standup for today (most recent one)
    const standup = await StandupEntry.findOne({
      user: user._id,
      team: user.team,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    }).sort({ createdAt: -1 });

    if (!standup) {
      return res.status(404).json({ error: "No standup entry found for today" });
    }

    // Update standup
    standup.yesterdayWork = yesterdayWork;
    standup.todayPlan = todayPlan;
    standup.blockers = blockers || "None";

    await standup.save();

    // Trigger individual AI analysis asynchronously after update
    analyzeIndividualStandup({
      yesterdayWork,
      todayPlan,
      blockers: blockers || "None",
      userName: user.name,
    })
      .then((analysis) => {
        standup.aiAnalysis = analysis;
        standup.save().catch((err) => console.error("Error saving AI analysis:", err));
      })
      .catch((err) => console.error("Error in AI analysis:", err));

    res.json({
      message: "Standup entry updated successfully",
      standup,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get standup history
router.get("/history", authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User must be in a team" });
    }

    const limit = parseInt(req.query.limit as string) || 10;

    const standups = await StandupEntry.find({
      user: user._id,
      team: user.team,
    })
      .sort({ date: -1 })
      .limit(limit)
      .populate("user", "name email");

    res.json({
      count: standups.length,
      standups,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get team standups for today
router.get("/team/today", authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User must be in a team" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const standups = await StandupEntry.find({
      team: user.team,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({
      count: standups.length,
      standups,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get saved team analysis for today
router.get("/team/analyze", authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User must be in a team" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    const savedAnalysis = await AISummary.findOne({
      team: user.team,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    }).sort({ createdAt: -1 });

    if (!savedAnalysis) {
      return res.status(404).json({ error: "No saved analysis found for today" });
    }

    res.json({
      summary: savedAnalysis,
    });
  } catch (error: any) {
    console.error("Error fetching saved analysis:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Generate AI analysis for team standups
router.post("/team/analyze", authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User must be in a team" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

    // Get all standups for today
    const standups = await StandupEntry.find({
      team: user.team,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    }).populate("user", "name email");

    if (standups.length === 0) {
      return res.status(400).json({
        error: "No standup entries found for today",
      });
    }

    // Prepare standups data for AI analysis
    const standupsData = standups.map((standup: any) => ({
      userName: standup.user?.name || "Unknown",
      yesterdayWork: standup.yesterdayWork,
      todayPlan: standup.todayPlan,
      blockers: standup.blockers || "None",
    }));

    // Generate AI team analysis
    const aiAnalysis = await analyzeTeamStandups(standupsData);

    const summary = aiAnalysis.summary;
    const keyHighlights = aiAnalysis.keyHighlights;
    const commonBlockers = aiAnalysis.commonBlockers;
    const collaborationSuggestions = aiAnalysis.collaborationSuggestions;
    const risks = aiAnalysis.risks;

    // Check if summary already exists
    const existingSummary = await AISummary.findOne({
      team: user.team,
      date: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    if (existingSummary) {
      // Update existing summary
      existingSummary.summary = summary;
      existingSummary.keyHighlights = keyHighlights;
      existingSummary.commonBlockers = commonBlockers;
      existingSummary.collaborationSuggestions = collaborationSuggestions;
      existingSummary.risks = risks;
      existingSummary.standupEntries = standups.map((s) => s._id as mongoose.Types.ObjectId);
      // Ensure date is normalized
      const summaryDate = new Date();
      summaryDate.setHours(0, 0, 0, 0);
      existingSummary.date = summaryDate;
      await existingSummary.save();

      return res.json({
        message: "AI summary updated successfully",
        summary: existingSummary,
      });
    }

    // Create new summary with normalized date (start of day)
    const summaryDate = new Date();
    summaryDate.setHours(0, 0, 0, 0);
    
    const aiSummary = new AISummary({
      team: user.team,
      date: summaryDate,
      summary,
      keyHighlights,
      commonBlockers,
      collaborationSuggestions,
      risks,
      standupEntries: standups.map((s) => s._id as mongoose.Types.ObjectId),
    });

    await aiSummary.save();

    res.status(201).json({
      message: "AI summary generated successfully",
      summary: aiSummary,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({ error: "Summary already exists for today" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;

