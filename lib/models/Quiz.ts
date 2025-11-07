import mongoose, { Schema, Document, Model } from "mongoose";

export interface IQuiz extends Document {
  question: string;
  options: string[];
  correctAnswer: number;
}

const quizSchema = new Schema<IQuiz>(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswer: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Quiz: Model<IQuiz> =
  mongoose.models.Quiz || mongoose.model<IQuiz>("Quiz", quizSchema);
