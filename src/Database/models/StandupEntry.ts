import mongoose, { Schema, Document } from "mongoose";

export interface IStandupEntry extends Document {
  user: mongoose.Types.ObjectId;
  team: mongoose.Types.ObjectId;
  date: Date;
  yesterdayWork: string;
  todayPlan: string;
  blockers: string;
  aiAnalysis?: {
    keyTasks: string[];
    isVague: boolean;
    vagueSuggestions: string[];
    emotionalTone: "frustrated" | "overwhelmed" | "positive" | "neutral" | "stressed";
    summary: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const StandupEntrySchema = new Schema<IStandupEntry>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    team: {
      type: Schema.Types.ObjectId,
      ref: "Team",
    },
    date: {
      type: Date,
      default: Date.now,
    },
    yesterdayWork: {
      type: String,
      trim: true,
    },
    todayPlan: {
      type: String,
      trim: true,
    },
    blockers: {
      type: String,
      trim: true,
      default: "None",
    },
    aiAnalysis: {
      keyTasks: [String],
      isVague: Boolean,
      vagueSuggestions: [String],
      emotionalTone: {
        type: String,
        enum: ["frustrated", "overwhelmed", "positive", "neutral", "stressed"],
      },
      summary: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries (non-unique to allow multiple standups per day)
StandupEntrySchema.index({ user: 1, team: 1, date: 1 });

export const StandupEntry = mongoose.model<IStandupEntry>(
  "StandupEntry",
  StandupEntrySchema
);

