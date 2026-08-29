import mongoose from 'mongoose';

const quotationItemSchema = new mongoose.Schema(
  {
    itemName: {
      type: String,
      required: true,
      trim: true,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0, 'Unit price cannot be negative'],
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    lineTotal: {
      type: Number,
      required: true,
      min: [0, 'Line total cannot be negative'],
    },
  },
  { _id: true }
);

const quotationSchema = new mongoose.Schema(
  {
    rfqRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'RFQ',
      required: true,
      index: true,
    },
    vendorRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
      index: true,
    },
    items: {
      type: [quotationItemSchema],
      required: true,
      validate: [
        (val) => Array.isArray(val) && val.length > 0,
        'Quotation must contain at least one line item',
      ],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0, 'Total amount cannot be negative'],
    },
    deliveryTimelineDays: {
      type: Number,
      required: [true, 'Delivery timeline in days is required'],
      min: [1, 'Delivery timeline must be at least 1 day'],
    },
    notes: {
      type: String,
      default: '',
    },
    attachments: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['submitted', 'revised', 'shortlisted', 'rejected'],
      default: 'submitted',
      index: true,
    },
    version: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

quotationSchema.index({ rfqRef: 1, vendorRef: 1 }, { unique: true });

export const Quotation = mongoose.model('Quotation', quotationSchema);
