import mongoose, { Schema, Document } from "mongoose";

export interface IAISummary extends Document {
  team: mongoose.Types.ObjectId;
  date: Date;
  summary: string;
  keyHighlights: string[];
  commonBlockers: string[];
  collaborationSuggestions: Array<{
    members: string[];
    reason: string;
  }>;
  risks: Array<{
    description: string;
    severity: "low" | "medium" | "high";
  }>;
  standupEntries: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const AISummarySchema = new Schema<IAISummary>(
  {
    team: {
      type: Schema.Types.ObjectId,
      ref: "Team",
    },
    date: {
      type: Date,
      default: Date.now,
    },
    summary: {
      type: String,
      trim: true,
    },
    keyHighlights: [
      {
        type: String,
        trim: true,
      },
    ],
    commonBlockers: [
      {
        type: String,
        trim: true,
      },
    ],
    collaborationSuggestions: [
      {
        members: [String],
        reason: String,
      },
    ],
    risks: [
      {
        description: String,
        severity: {
          type: String,
          enum: ["low", "medium", "high"],
        },
      },
    ],
    standupEntries: [
      {
        type: Schema.Types.ObjectId,
        ref: "StandupEntry",
      },
    ],
  },
  {
    timestamps: true,
  }
);

// One summary per team per day
AISummarySchema.index({ team: 1, date: 1 }, { unique: true });

export const AISummary = mongoose.model<IAISummary>(
  "AISummary",
  AISummarySchema
);

