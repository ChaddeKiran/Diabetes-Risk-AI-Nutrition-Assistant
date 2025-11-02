import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import Footer from '../components/Footer';

const Chat = () => {
  const [chats, setChats] = useState([]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState('');
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chats]);

  const fetchChatHistory = async () => {
    try {
      setLoadingHistory(true);
      const response = await chatAPI.getHistory({ limit: 50 });
      const sortedChats = response.data.chats.sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
      setChats(sortedChats);
    } catch (err) {
      setError('Failed to load chat history');
    } finally {
      setLoadingHistory(false);
    }
  };

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!question.trim() || loading) return;

    const userQuestion = question.trim();
    setQuestion('');
    setError('');

    // Add user question to chat immediately
    const userChat = {
      id: Date.now(),
      question: userQuestion,
      answer: '',
      createdAt: new Date().toISOString(),
      isLoading: true,
    };
    setChats((prev) => [...prev, userChat]);

    try {
      setLoading(true);
      const response = await chatAPI.send(userQuestion);

      // Update chat with AI response
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === userChat.id
            ? {
                ...response.data.chat,
                isLoading: false,
              }
            : chat
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get response. Please try again.');
      // Remove failed chat
      setChats((prev) => prev.filter((chat) => chat.id !== userChat.id));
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

      <div className="flex-grow flex flex-col container mx-auto px-4 py-4 max-w-4xl">
        <h2 className="text-3xl font-bold mb-4 text-gray-800">AI Health Chat Assistant</h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-grow bg-white rounded-lg shadow-md p-4 mb-4 overflow-y-auto" style={{ maxHeight: '60vh' }}>
          {loadingHistory ? (
            <div className="flex items-center justify-center h-full">
              <LoadingSpinner size="md" />
            </div>
          ) : chats.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <p className="text-lg mb-2">👋 Start a conversation</p>
                <p className="text-sm">Ask me about diabetes management, nutrition, or lifestyle tips.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {chats.map((chat) => (
                <div key={chat.id} className="space-y-2">
                  {/* User Question */}
                  <div className="flex justify-end">
                    <div className="bg-primary-600 text-white rounded-lg px-4 py-2 max-w-[80%]">
                      <p className="text-sm font-medium mb-1">You</p>
                      <p className="text-sm whitespace-pre-wrap">{chat.question}</p>
                    </div>
                  </div>

                  {/* AI Answer */}
                  {chat.answer && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 text-gray-800 rounded-lg px-4 py-2 max-w-[80%]">
                        <p className="text-sm font-medium mb-1">AI Assistant</p>
                        {chat.isLoading ? (
                          <div className="flex items-center gap-2">
                            <LoadingSpinner size="sm" />
                            <span className="text-sm">Thinking...</span>
                          </div>
                        ) : (
                          <p className="text-sm whitespace-pre-wrap">{chat.answer}</p>
                        )}
                      </div>
                    </div>
                  )}
                  {chat.isLoading && !chat.answer && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 text-gray-800 rounded-lg px-4 py-2 max-w-[80%]">
                        <p className="text-sm font-medium mb-1">AI Assistant</p>
                        <div className="flex items-center gap-2">
                          <LoadingSpinner size="sm" />
                          <span className="text-sm">Thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about diabetes management, nutrition, or lifestyle..."
            disabled={loading}
            className="flex-grow px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <LoadingSpinner size="sm" /> : 'Send'}
          </button>
        </form>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-gray-700">
          <strong>Note:</strong> This AI assistant provides general lifestyle and nutrition guidance only. 
          It is not a substitute for professional medical advice. Please consult a healthcare professional 
          for medical concerns.
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Chat;

