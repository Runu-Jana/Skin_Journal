import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { saveSkinScore } from '../utils/db';
import { useOffline } from '../contexts/OfflineContext';
import { calculateDay, generateId } from '../utils/helpers';
import { TrendingUp, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const QUESTIONS = [
  { key: 'texture', label: 'Skin Texture', question: 'How smooth is your skin texture?' },
  { key: 'pigmentation', label: 'Pigmentation', question: 'How even is your skin tone?' },
  { key: 'brightness', label: 'Brightness', question: 'How bright and radiant is your skin?' },
  { key: 'breakouts', label: 'Breakouts', question: 'How clear is your skin from breakouts?' },
];

const SCALE_LABELS = ['Very Poor', 'Poor', 'Fair', 'Good', 'Excellent'];

export default function SkinScoreScreen() {
  const { patient } = useAuth();
  const { isOnline, queueForSync } = useOffline();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const day = calculateDay(patient?.startDate);

  const handleAnswer = (key, value) => {
    setAnswers({ ...answers, [key]: value });
  };

  const calculateTotal = () =>
    Object.values(answers).reduce((a, b) => (b === null || b === undefined ? a : a + b), 0);

  const allAnswered = QUESTIONS.every(q => answers[q.key] !== undefined && answers[q.key] !== null);

  const handleSubmit = async () => {
    if (!allAnswered) return;

    setIsSubmitting(true);
    const total = calculateTotal();
    const scoreData = {
      id: generateId(),
      patientId: patient?.id,
      patientEmail: patient?.email,
      date: new Date().toISOString(),
      day,
      ...answers,
      totalScore: total,
      synced: false,
    };

    await saveSkinScore(scoreData);
    if (isOnline) queueForSync('skinScore', scoreData);
    setIsSubmitting(false);
    setShowResults(true);
  };

  if (showResults) {
    return (
      <ResultsScreen
        answers={answers}
        totalScore={calculateTotal()}
        onRetake={() => {
          setShowResults(false);
          setAnswers({});
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf8f5] via-[#f0f4ea]/5 to-[#faf8f5] px-6 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Skin Assessment</h1>
          <p className="text-lg text-gray-600">Day {day} of your skincare journey</p>
        </motion.div>

        {/* Questions Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8"
        >
          {QUESTIONS.map((q, idx) => (
            <motion.div
              key={q.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8"
            >
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{q.label}</h3>
                <p className="text-gray-600 text-sm">{q.question}</p>
              </div>

              {/* 5-Point Scale */}
              <div className="space-y-3">
                {[0, 1, 2, 3, 4].map((value) => (
                  <motion.button
                    key={value}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(q.key, value)}
                    className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                      answers[q.key] === value
                        ? 'border-[#c44033] bg-[#c44033] text-white shadow-lg'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{SCALE_LABELS[value]}</span>
                      <span className="text-sm opacity-75">{value}/4</span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Score Display */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 mb-8 text-center"
        >
          <p className="text-gray-600 mb-4">Current Total Score</p>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="text-5xl font-bold text-[#c44033]">
              {calculateTotal()}
            </div>
            <span className="text-gray-600">/ 16</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(calculateTotal() / 16) * 100}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-[#c44033] to-[#a03328]"
            />
          </div>
        </motion.div>

        {/* Action Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || isSubmitting}
            className="w-full bg-[#c44033] text-white py-4 px-6 rounded-xl font-semibold hover:bg-[#a03328] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <TrendingUp className="w-5 h-5" />
                <span>See My Score</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </motion.div>
      </div>
    </div>
  );
}

// Results Screen Component
const ResultsScreen = ({ answers, totalScore, onRetake }) => {
  const navigate = useNavigate();

  const getScoreLabel = (score) => {
    if (score >= 14) return 'Excellent';
    if (score >= 10) return 'Good';
    if (score >= 6) return 'Fair';
    return 'Needs Improvement';
  };

  const getScoreColor = (score) => {
    if (score === null || score === undefined) return 'text-gray-400';
    if (score >= 3) return 'text-green-600';
    if (score >= 2) return 'text-blue-600';
    return 'text-red-600';
  };

  const formatKey = (key) => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#faf8f5] via-[#f0f4ea]/5 to-[#faf8f5] px-6 py-8">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-24 h-24 mx-auto rounded-full bg-gradient-to-r from-[#c44033]/20 to-[#a03328]/80 flex flex-col items-center justify-center text-white shadow-xl"
            >
              <span className="text-4xl font-bold">{totalScore}</span>
              <span className="text-sm mt-2">{getScoreLabel(totalScore)}</span>
            </motion.div>
            <p className="text-gray-600 mt-4">Your skin assessment is complete!</p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            {QUESTIONS.map((q) => (
              <div key={q.key} className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">{q.label}</h4>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 text-sm">Score:</span>
                  <span className={`font-bold ${getScoreColor(answers[q.key])}`}>
                    {answers[q.key]}/4
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4">
            <button
              onClick={onRetake}
              className="flex-1 bg-gray-200 text-gray-800 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-colors"
            >
              Retake Assessment
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex-1 bg-[#c44033] text-white py-3 px-6 rounded-xl font-semibold hover:bg-[#a03328] transition-colors shadow-lg"
            >
              Continue to Home
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
