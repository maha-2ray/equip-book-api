import mongoose, { Document } from 'mongoose';
export interface IItem extends Document {
    name: string;
    description: string;
    category: 'laptop' | 'camera' | 'room' | 'other';
    imageUrl: string;
    totalQuantity: number;
    availableQuantity: number;
    specs: Record<string, string>;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IItem, {}, {}, {}, mongoose.Document<unknown, {}, IItem> & IItem & {
    _id: mongoose.Types.ObjectId;
}, any>;
export default _default;
//# sourceMappingURL=Item.d.ts.map