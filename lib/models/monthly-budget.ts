import mongoose, { Document, Model, Schema } from "mongoose";
import type { MonthlyBudgetBase } from "@/lib/types/monthly-budget";

export interface MonthlyBudgetDocument extends MonthlyBudgetBase, Document {
  createdAt: Date;
  updatedAt: Date;
}

type MonthlyBudgetModel = Model<MonthlyBudgetDocument>;

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

const MonthlyBudgetSchema = new Schema<
  MonthlyBudgetDocument,
  MonthlyBudgetModel
>(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    month: {
      type: String,
      required: true,
      trim: true,
      match: MONTH_REGEX,
    },
    categoryId: {
      type: String,
      default: null,
      index: true,
    },
    limitCents: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

MonthlyBudgetSchema.index({ userId: 1, month: 1, categoryId: 1 }, { unique: true });

MonthlyBudgetSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    const withId = ret as {
      _id?: { toString: () => string };
      id?: string;
    };

    if (withId._id) {
      withId.id = withId._id.toString();
      delete withId._id;
    }

    return withId;
  },
});

export const MonthlyBudget =
  (mongoose.models.MonthlyBudget as MonthlyBudgetModel | undefined) ||
  mongoose.model<MonthlyBudgetDocument, MonthlyBudgetModel>(
    "MonthlyBudget",
    MonthlyBudgetSchema
  );

export default MonthlyBudget;
