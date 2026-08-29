import mongoose from 'mongoose';

const rfqItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specification: {
      type: String,
      default: '',
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    unit: {
      type: String,
      required: true,
      default: 'Units',
    },
  },
  { _id: true }
);

const rfqSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'RFQ title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    items: {
      type: [rfqItemSchema],
      required: true,
      validate: [
        (val) => Array.isArray(val) && val.length > 0,
        'RFQ must contain at least one line item',
      ],
    },
    attachments: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
      required: [true, 'Submission deadline is required'],
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'cancelled'],
      default: 'draft',
      index: true,
    },
    createdByRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    invitedVendorRefs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vendor',
        index: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const RFQ = mongoose.model('RFQ', rfqSchema);
