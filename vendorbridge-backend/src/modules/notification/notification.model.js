import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'VENDOR_REGISTRATION',
        'VENDOR_STATUS_CHANGE',
        'RFQ_INVITATION',
        'QUOTATION_SUBMITTED',
        'QUOTATION_SHORTLISTED',
        'APPROVAL_REQUESTED',
        'APPROVAL_DECISION',
        'PO_ISSUED',
        'INVOICE_GENERATED',
        'INVOICE_SENT',
        'INVOICE_PAID',
        'SYSTEM',
      ],
    },
    message: {
      type: String,
      required: true,
    },
    relatedEntity: {
      type: {
        type: String,
        enum: ['User', 'Vendor', 'RFQ', 'Quotation', 'Approval', 'PurchaseOrder', 'Invoice'],
      },
      id: {
        type: mongoose.Schema.Types.ObjectId,
      },
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ userRef: 1, isRead: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
