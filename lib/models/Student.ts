import mongoose, { Schema, Document, Model } from "mongoose"

export interface IStudent extends Document {
  username: string
  password: string
}

const StudentSchema = new Schema<IStudent>({
  username: { type: String, required: true },
  password: { type: String, required: true },
})

export const Student: Model<IStudent> =
  (mongoose.models.Student as Model<IStudent>) ||
  mongoose.model<IStudent>("Student", StudentSchema)