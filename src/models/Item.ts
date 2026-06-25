import mongoose, { Schema, Document } from 'mongoose';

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

const ItemSchema = new Schema<IItem>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['laptop', 'camera', 'room', 'other'],
      required: true,
    },
    imageUrl: { type: String, default: '' },
    totalQuantity: { type: Number, required: true, min: 1 },
    availableQuantity: { type: Number, required: true, min: 0 },
    specs: { type: Map, of: String, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model<IItem>('Item', ItemSchema);
