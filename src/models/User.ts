import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A customer (or staff) account. Credentials auth only: the password is stored
 * as a bcrypt hash and never in clear. `role` lets a later admin phase tell
 * staff from customers; everyone self-registering is a 'customer'.
 *
 * The hash is `select: false`, so it is left out of query results unless a
 * caller explicitly asks for it (the sign-in check does). That keeps it from
 * leaking into a serialized user object by accident.
 */
const UserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'staff', 'creator'], default: 'customer', index: true },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof UserSchema>;

export const User: Model<UserDoc> =
  (models.User as Model<UserDoc>) ?? model<UserDoc>('User', UserSchema);
