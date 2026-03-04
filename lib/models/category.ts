import mongoose, { Document, Model, Schema } from "mongoose";
import type { CategoryBase } from "@/lib/types/category";

export interface CategoryDocument extends CategoryBase, Document {
  createdAt: Date;
  updatedAt: Date;
}

type CategoryModel = Model<CategoryDocument>;

const MAX_NAME_LENGTH = 80;

function toSlug(value: string): string {
  const normalized = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  const slug = normalized
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || "category";
}

const CategorySchema = new Schema<CategoryDocument, CategoryModel>(
  {
    userId: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: MAX_NAME_LENGTH,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    color: {
      type: String,
      default: null,
    },
    icon: {
      type: String,
      default: null,
    },
    isArchived: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

CategorySchema.index({ userId: 1, slug: 1 }, { unique: true });

CategorySchema.pre("validate", function preValidate() {
  if (this.name) {
    this.name = this.name.trim();
  }

  if (!this.slug && this.name) {
    this.slug = toSlug(this.name);
  } else if (this.slug) {
    this.slug = toSlug(this.slug);
  }
});

CategorySchema.set("toJSON", {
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

export const Category =
  (mongoose.models.Category as CategoryModel | undefined) ||
  mongoose.model<CategoryDocument, CategoryModel>("Category", CategorySchema);

export default Category;
