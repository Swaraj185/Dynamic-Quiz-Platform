import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: String,
  options: [String],
  correctAnswer: String,
  explanation: String,
}, { _id: false });

const performanceAnalysisSchema = new mongoose.Schema({
  overallAssessment: String,
  weakAreas: [String],
  improvementSuggestions: [String],
  recommendedTopics: [String],
}, { _id: false });

const testSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    topic: {
      type: String,
      required: true,
      enum: ['DSA', 'DBMS', 'Operating Systems', 'Computer Networks', 'Backend', 'React'],
    },
    difficulty: {
      type: String,
      required: true,
      enum: ['Easy', 'Medium', 'Hard'],
    },
    questions: [questionSchema],
    userAnswers: {
      type: [String],
      default: [],
    },
    score: {
      type: Number,
      default: null,
    },
    performanceAnalysis: performanceAnalysisSchema,
  },
  { timestamps: true }
);

export default mongoose.model('TestSession', testSessionSchema);
