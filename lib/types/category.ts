export interface CategoryBase {
  userId: string;
  name: string;
  slug: string;
  color: string | null;
  icon: string | null;
  isArchived: boolean;
}

export interface CategoryEntity extends CategoryBase {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCategoryInput {
  userId: string;
  name: string;
  slug?: string;
  color?: string | null;
  icon?: string | null;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  color?: string | null;
  icon?: string | null;
  isArchived?: boolean;
}
