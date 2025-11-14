import express, { Router } from "express";
import z from "zod";
import mongoose from "mongoose";
import { StandupEntry, AISummary, User, Team } from "../Database/models";
import { authenticate, AuthRequest } from "../middleware/auth";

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

    // TODO: Implement AI analysis logic here
    // For now, create a basic summary
    const summary = `Team standup summary for ${standups.length} members`;
    const keyHighlights: string[] = [];
    const commonBlockers: string[] = [];

    // Check for common blockers
    const blockersMap = new Map<string, number>();
    standups.forEach((standup) => {
      if (standup.blockers && standup.blockers !== "None") {
        blockersMap.set(
          standup.blockers,
          (blockersMap.get(standup.blockers) || 0) + 1
        );
      }
    });

    blockersMap.forEach((count, blocker) => {
      if (count > 1) {
        commonBlockers.push(blocker);
      }
    });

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
      existingSummary.standupEntries = standups.map((s) => s._id as mongoose.Types.ObjectId);
      await existingSummary.save();

      return res.json({
        message: "AI summary updated successfully",
        summary: existingSummary,
      });
    }

    // Create new summary
    const aiSummary = new AISummary({
      team: user.team,
      date: new Date(),
      summary,
      keyHighlights,
      commonBlockers,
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

