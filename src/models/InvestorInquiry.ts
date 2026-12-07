import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A strategic investor inquiry. This is a CONTACT record only — a message of
 * interest that Morph Tees follows up on directly. It deliberately collects no
 * payment and constitutes no securities offering; keeping the manufacturing
 * retainer separate from any equity/dividend offering (which may require
 * securities-law compliance) is called out in the client's brief.
 */
const InvestorInquirySchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: null, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, index: true },
    organization: { type: String, default: '' },
    phone: { type: String, default: '' },
    /** Rough interest range, for context only — never charged. */
    range: { type: String, default: '' },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['new', 'reviewing', 'contacted', 'closed'],
      default: 'new',
      index: true,
    },
  },
  { timestamps: true },
);

export type InvestorInquiryDoc = InferSchemaType<typeof InvestorInquirySchema>;

export const InvestorInquiry: Model<InvestorInquiryDoc> =
  (models.InvestorInquiry as Model<InvestorInquiryDoc>) ??
  model<InvestorInquiryDoc>('InvestorInquiry', InvestorInquirySchema);
