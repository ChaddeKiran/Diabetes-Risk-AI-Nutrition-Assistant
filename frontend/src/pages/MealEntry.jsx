import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mealsAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Footer from '../components/Footer';

const MealEntry = () => {
  const [formData, setFormData] = useState({
    mealType: 'Breakfast',
    mealText: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await mealsAPI.add(formData);
      navigate('/meals');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add meal. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <nav className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-primary-600">
            Diabetes Risk & AI Nutrition Assistant
          </h1>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-gray-800 px-4 py-2"
          >
            Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="flex-grow container mx-auto px-4 py-8 max-w-2xl">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Add Meal</h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Meal Type *
            </label>
            <select
              name="mealType"
              value={formData.mealType}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Snack">Snack</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              What did you eat? *
            </label>
            <textarea
              name="mealText"
              value={formData.mealText}
              onChange={handleChange}
              required
              rows="6"
              placeholder="Describe your meal in detail. For example: 'Grilled chicken breast (200g), brown rice (1 cup), steamed broccoli (150g), and a side salad with olive oil dressing'"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Be as specific as possible for better nutrition analysis
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 rounded-md font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <LoadingSpinner size="sm" />
                Analyzing with AI...
              </span>
            ) : (
              'Analyze & Save Meal'
            )}
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default MealEntry;

