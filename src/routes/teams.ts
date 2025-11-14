import express, { Router } from "express";
import z from "zod";
import { Team, User } from "../Database/models";
import { authenticate, AuthRequest } from "../middleware/auth";
import crypto from "crypto";
import mongoose from "mongoose";

const router = Router();

// Create Team Schema
const CreateTeamSchema = z.object({
  name: z.string().min(1, { message: "Team name is required" }),
  description: z.string().optional(),
});

// Join Team Schema
const JoinTeamSchema = z.object({
  code: z
    .string()
    .length(6, { message: "Team code must be exactly 6 characters" }),
});

// Generate unique 6-character team code
const generateTeamCode = (): string => {
  return crypto.randomBytes(3).toString("hex").toUpperCase();
};

// Create new team
router.post("/create", authenticate, async (req: AuthRequest, res) => {
  try {
    const validation = CreateTeamSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: validation.error.issues,
      });
    }

    const user = await User.findById(req.user?.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if user is already in a team
    if (user.team) {
      return res.status(400).json({
        error: "User is already in a team. Leave current team first.",
      });
    }

    const { name, description } = validation.data;

    // Generate unique team code
    let teamCode: string;
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      teamCode = generateTeamCode();
      const existingTeam = await Team.findOne({ code: teamCode });
      if (!existingTeam) {
        isUnique = true;
      }
      attempts++;
    }

    if (!isUnique) {
      return res.status(500).json({ error: "Failed to generate unique team code" });
    }

    // Create new team
    const userId = user._id as mongoose.Types.ObjectId;
    const team = new Team({
      name,
      description,
      code: teamCode!,
      members: [userId],
    });

    await team.save();

    // Update user's team
    user.team = team._id as mongoose.Types.ObjectId;
    await user.save();

    res.status(201).json({
      message: "Team created successfully",
      team: {
        id: String(team._id),
        name: team.name,
        description: team.description,
        code: team.code,
        members: team.members,
      },
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({ error: "Team name already exists" });
    }
    res.status(500).json({ error: "Internal server error" });
  }
});

// Join existing team
router.post("/join", authenticate, async (req: AuthRequest, res) => {
  try {
    const validation = JoinTeamSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: validation.error.issues,
      });
    }

    const user = await User.findById(req.user?.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if user is already in a team
    if (user.team) {
      return res.status(400).json({
        error: "User is already in a team. Leave current team first.",
      });
    }

    const { code } = validation.data;

    // Find team by code
    const team = await Team.findOne({ code: code.toUpperCase() });
    if (!team) {
      return res.status(404).json({ error: "Team not found" });
    }

    // Check team size limit (max 10 members)
    if (team.members.length >= 10) {
      return res.status(400).json({ error: "Team is full (max 10 members)" });
    }

    // Check if user is already a member
    const userId = user._id as mongoose.Types.ObjectId;
    if (team.members.some((memberId) => memberId.toString() === userId.toString())) {
      return res.status(400).json({ error: "User is already a member of this team" });
    }

    // Add user to team
    team.members.push(userId);
    await team.save();

    // Update user's team
    user.team = team._id as mongoose.Types.ObjectId;
    await user.save();

    res.json({
      message: "Successfully joined team",
      team: {
        id: String(team._id),
        name: team.name,
        description: team.description,
        code: team.code,
        members: team.members,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get team members
router.get("/members", authenticate, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user?.id);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User must be in a team" });
    }

    const team = await Team.findById(user.team).populate("members", "name email");
    if (!team) {
      return res.status(404).json({ error: "Team not found" });
    }

    res.json({
      team: {
        id: String(team._id),
        name: team.name,
        description: team.description,
        code: team.code,
        members: team.members.map((member: any) => ({
          id: String(member._id),
          name: member.name,
          email: member.email,
        })),
        memberCount: team.members.length,
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;


