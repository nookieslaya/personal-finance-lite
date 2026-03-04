import mongoose, { Document, Model, Schema } from "mongoose";
import type { ExpenseBase } from "@/lib/types/expense";

export interface ExpenseDocument extends ExpenseBase, Document {
  createdAt: Date;
  updatedAt: Date;
}

type ExpenseModel = Model<ExpenseDocument>;

const MAX_TITLE_LENGTH = 120;

const ExpenseSchema = new Schema<ExpenseDocument, ExpenseModel>(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    categoryId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: MAX_TITLE_LENGTH,
    },
    description: {
      type: String,
      default: null,
    },
    note: {
      type: String,
      default: null,
    },
    amountCents: {
      type: Number,
      required: true,
      min: 1,
    },
    currency: {
      type: String,
      required: true,
      default: "USD",
      uppercase: true,
      minlength: 3,
      maxlength: 3,
      trim: true,
    },
    spentAt: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

ExpenseSchema.index({ userId: 1, spentAt: -1 });
ExpenseSchema.index({ userId: 1, categoryId: 1, spentAt: -1 });

ExpenseSchema.set("toJSON", {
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

export const Expense =
  (mongoose.models.Expense as ExpenseModel | undefined) ||
  mongoose.model<ExpenseDocument, ExpenseModel>("Expense", ExpenseSchema);

export default Expense;
