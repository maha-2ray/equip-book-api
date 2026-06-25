import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
  itemId: mongoose.Types.ObjectId;
  userId: string;
  userName: string;
  quantity: number;
  startDate: Date;
  endDate: Date;
  status: 'pending' | 'approved' | 'rejected' | 'returned';
  purpose: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    itemId: { type: Schema.Types.ObjectId, ref: 'Item', required: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'returned'],
      default: 'pending',
    },
    purpose: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

BookingSchema.index({ itemId: 1, startDate: 1, endDate: 1 });
BookingSchema.index({ userId: 1, startDate: 1 });

export default mongoose.model<IBooking>('Booking', BookingSchema);
