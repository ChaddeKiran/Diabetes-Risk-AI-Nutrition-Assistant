import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mealsAPI } from '../services/api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';
import Footer from '../components/Footer';

const MealHistory = () => {
  const [meals, setMeals] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchMeals();
  }, []);

  const fetchMeals = async () => {
    try {
      setLoading(true);
      const response = await mealsAPI.getAll({ limit: 100 });
      const fetchedMeals = response.data.meals;

      // Sort by date
      const sortedMeals = fetchedMeals.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );

      setMeals(sortedMeals);

      // Prepare chart data - group by date
      const groupedByDate = {};
      sortedMeals.forEach((meal) => {
        const date = new Date(meal.createdAt).toLocaleDateString();
        if (!groupedByDate[date]) {
          groupedByDate[date] = { date, calories: 0, sugar: 0, count: 0 };
        }
        groupedByDate[date].calories += meal.calories;
        groupedByDate[date].sugar += meal.sugar;
        groupedByDate[date].count += 1;
      });

      const chartDataArray = Object.values(groupedByDate).slice(-14); // Last 14 days
      setChartData(chartDataArray);
    } catch (err) {
      setError('Failed to load meals');
    } finally {
      setLoading(false);
    }
  };

  const getImpactColor = (impact) => {
    switch (impact?.toLowerCase()) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'moderate':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/meals/add')}
              className="text-primary-600 hover:text-primary-700 px-4 py-2"
            >
              Add Meal
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-gray-800 px-4 py-2"
            >
              Dashboard
            </button>
          </div>
        </div>
      </nav>

      <div className="flex-grow container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-800">Meal History</h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {meals.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600 mb-4">No meals logged yet.</p>
            <button
              onClick={() => navigate('/meals/add')}
              className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition"
            >
              Add Your First Meal
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Charts */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4 text-gray-800">
                Calories & Sugar Trends (Last 14 Days)
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-600 mb-2">Calories per Day</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="calories"
                        stroke="#0ea5e9"
                        strokeWidth={2}
                        name="Calories"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-600 mb-2">Sugar per Day (g)</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="sugar" fill="#f97316" name="Sugar (g)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Meals List */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4 text-gray-800">Recent Meals</h3>
              <div className="space-y-4">
                {meals.map((meal) => (
                  <div
                    key={meal.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="font-semibold text-gray-800">{meal.mealType}</span>
                        <span className="ml-2 text-sm text-gray-500">
                          {new Date(meal.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getImpactColor(meal.impact)}`}
                      >
                        {meal.impact}
                      </span>
                    </div>
                    <p className="text-gray-700 mb-3">{meal.mealText}</p>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-sm">
                      <div>
                        <span className="text-gray-600">Calories:</span>
                        <span className="ml-1 font-semibold">{meal.calories.toFixed(0)}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Carbs:</span>
                        <span className="ml-1 font-semibold">{meal.carbs.toFixed(1)}g</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Protein:</span>
                        <span className="ml-1 font-semibold">{meal.protein.toFixed(1)}g</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Fat:</span>
                        <span className="ml-1 font-semibold">{meal.fat.toFixed(1)}g</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Sugar:</span>
                        <span className="ml-1 font-semibold">{meal.sugar.toFixed(1)}g</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Fiber:</span>
                        <span className="ml-1 font-semibold">{meal.fiber.toFixed(1)}g</span>
                      </div>
                    </div>
                    {meal.notes && (
                      <div className="mt-2 p-2 bg-blue-50 rounded text-sm text-gray-700">
                        <strong>AI Recommendation:</strong> {meal.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default MealHistory;

