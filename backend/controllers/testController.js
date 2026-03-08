import TestSession from '../models/TestSession.js';
import { generateMCQs, getPerformanceAnalysis } from '../utils/llm.js';
import { AppError } from '../middleware/errorHandler.js';

const TOPICS = ['DSA', 'DBMS', 'Operating Systems', 'Computer Networks', 'Backend', 'React'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const startTest = async (req, res, next) => {
  try {
    const { topic, difficulty } = req.body;
    if (!TOPICS.includes(topic) || !DIFFICULTIES.includes(difficulty)) {
      throw new AppError('Invalid topic or difficulty.', 400);
    }
    const questions = await generateMCQs(topic, difficulty);
    const session = await TestSession.create({
      userId: req.user._id,
      topic,
      difficulty,
      questions,
    });
    res.status(201).json({
      sessionId: session._id,
      topic: session.topic,
      difficulty: session.difficulty,
      questions: session.questions.map((q) => ({
        question: q.question,
        options: q.options,
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const submitTest = async (req, res, next) => {
  try {
    const { sessionId, userAnswers } = req.body;
    if (!sessionId || !Array.isArray(userAnswers)) {
      throw new AppError('sessionId and userAnswers array required.', 400);
    }
    const session = await TestSession.findOne({
      _id: sessionId,
      userId: req.user._id,
    });
    if (!session) {
      throw new AppError('Test session not found.', 404);
    }
    if (session.score !== null) {
      throw new AppError('Test already submitted.', 400);
    }
    let correct = 0;
    for (let i = 0; i < session.questions.length; i++) {
      if (session.questions[i].correctAnswer === userAnswers[i]) {
        correct++;
      }
    }
    const score = correct;
    session.userAnswers = userAnswers;
    session.score = score;
    const analysis = await getPerformanceAnalysis(session.topic, score);
    session.performanceAnalysis = analysis;
    await session.save();
    const questionsWithAnswers = session.questions.map((q, i) => ({
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      userAnswer: userAnswers[i],
      explanation: q.explanation,
    }));
    res.json({
      sessionId: session._id,
      score,
      total: session.questions.length,
      performanceAnalysis: analysis,
      questions: questionsWithAnswers,
    });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const sessions = await TestSession.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select('topic difficulty score createdAt')
      .lean();
    res.json({ history: sessions });
  } catch (error) {
    next(error);
  }
};

export const getSessionById = async (req, res, next) => {
  try {
    const session = await TestSession.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();
    if (!session) {
      throw new AppError('Test session not found.', 404);
    }
    res.json(session);
  } catch (error) {
    next(error);
  }
};
