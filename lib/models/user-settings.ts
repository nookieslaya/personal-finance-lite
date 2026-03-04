import mongoose, { Document, Model, Schema } from "mongoose";
import type { UserSettingsBase } from "@/lib/types/user-settings";

export interface UserSettingsDocument extends UserSettingsBase, Document {
  createdAt: Date;
  updatedAt: Date;
}

type UserSettingsModel = Model<UserSettingsDocument>;

const UserSettingsSchema = new Schema<UserSettingsDocument, UserSettingsModel>(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true,
    },
    defaultCurrency: {
      type: String,
      required: true,
      default: "USD",
      uppercase: true,
      minlength: 3,
      maxlength: 3,
      trim: true,
    },
    locale: {
      type: String,
      required: true,
      default: "en-US",
      trim: true,
    },
    timeZone: {
      type: String,
      required: true,
      default: "UTC",
      trim: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

UserSettingsSchema.set("toJSON", {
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

export const UserSettings =
  (mongoose.models.UserSettings as UserSettingsModel | undefined) ||
  mongoose.model<UserSettingsDocument, UserSettingsModel>(
    "UserSettings",
    UserSettingsSchema
  );

export default UserSettings;
