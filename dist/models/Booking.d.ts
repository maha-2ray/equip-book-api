import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IBooking, {}, {}, {}, mongoose.Document<unknown, {}, IBooking> & IBooking & {
    _id: mongoose.Types.ObjectId;
}, any>;
export default _default;
//# sourceMappingURL=Booking.d.ts.map