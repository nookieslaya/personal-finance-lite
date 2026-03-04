export interface UserSettingsBase {
  userId: string;
  defaultCurrency: string;
  locale: string;
  timeZone: string;
}

export interface UserSettingsEntity extends UserSettingsBase {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UpsertUserSettingsInput {
  userId: string;
  defaultCurrency?: string;
  locale?: string;
  timeZone?: string;
}
