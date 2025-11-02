import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { assessmentAPI, mealsAPI } from '../services/api';
import { removeAuthToken } from '../utils/auth';
import LoadingSpinner from '../components/LoadingSpinner';
import Footer from '../components/Footer';

const Dashboard = () => {
  const [assessment, setAssessment] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [assessmentRes, summaryRes] = await Promise.all([
        assessmentAPI.getLatest().catch(() => ({ data: { assessment: null } })),
        mealsAPI.getSummary().catch(() => ({ data: { summary: { calories: 0, sugar: 0, mealCount: 0 } } })),
      ]);

      setAssessment(assessmentRes.data.assessment);
      setSummary(summaryRes.data.summary);
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    navigate('/');
  };

  const getRiskColor = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'low':
        return 'bg-green-100 text-green-800 border-green-400';
      case 'moderate':
        return 'bg-yellow-100 text-yellow-800 border-yellow-400';
      case 'high':
        return 'bg-red-100 text-red-800 border-red-400';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary-600">
            Diabetes Risk & AI Nutrition Assistant
          </h1>
          <button
            onClick={handleLogout}
            className="text-gray-600 hover:text-gray-800 px-4 py-2"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="flex-grow container mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {!assessment ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Welcome!</h2>
            <p className="text-gray-600 mb-6">
              Complete the health assessment to get your diabetes risk analysis.
            </p>
            <button
              onClick={() => navigate('/questionnaire')}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
            >
              Take Assessment
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Risk Summary Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Risk Assessment</h2>
                <span
                  className={`px-4 py-2 rounded-full border font-semibold ${getRiskColor(assessment.riskLevel)}`}
                >
                  {assessment.riskLevel || 'Pending'}
                </span>
              </div>

              {assessment.aiReason && (
                <div className="mt-4 space-y-2">
                  <div className="text-gray-700 whitespace-pre-line">
                    {assessment.aiReason}
                  </div>
                </div>
              )}

              <div className="mt-4 flex gap-4">
                <button
                  onClick={() => navigate('/questionnaire')}
                  className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition"
                >
                  Retake Assessment
                </button>
              </div>
            </div>

            {/* Today's Nutrition Summary */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">Today's Nutrition</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Calories</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {summary?.calories?.toFixed(0) || 0}
                  </p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Total Sugar (g)</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {summary?.sugar?.toFixed(1) || 0}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                Meals logged today: {summary?.mealCount || 0}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                onClick={() => navigate('/meals/add')}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition text-left"
              >
                <div className="text-3xl mb-2">🍎</div>
                <h3 className="font-semibold text-gray-800">Add Meal</h3>
                <p className="text-sm text-gray-600">Log and analyze a meal</p>
              </button>

              <button
                onClick={() => navigate('/meals')}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition text-left"
              >
                <div className="text-3xl mb-2">📊</div>
                <h3 className="font-semibold text-gray-800">View Meals</h3>
                <p className="text-sm text-gray-600">See meal history & charts</p>
              </button>

              <button
                onClick={() => navigate('/chat')}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition text-left"
              >
                <div className="text-3xl mb-2">💬</div>
                <h3 className="font-semibold text-gray-800">AI Chat</h3>
                <p className="text-sm text-gray-600">Get lifestyle guidance</p>
              </button>

              <button
                onClick={() => navigate('/questionnaire')}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition text-left"
              >
                <div className="text-3xl mb-2">🩺</div>
                <h3 className="font-semibold text-gray-800">Retake Test</h3>
                <p className="text-sm text-gray-600">Update your assessment</p>
              </button>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;

