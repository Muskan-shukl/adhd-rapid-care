import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Login submitted:', form);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-wrap justify-center overflow-x-hidden">
      {/* Left Side: Blue BG with White Login Card */}
      <div className="w-full lg:w-1/2 min-w-[1024p] flex-none bg-blue-600 flex justify-end py-8">
        <form
          onSubmit={handleSubmit}
          className="max-w-xl w-full bg-white shadow-xl p-8 flex flex-col justify-center min-h-[600px]"
        >
          <div className="px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-center">Login</h2>
            <p className="text-gray-600 text-sm mb-6 text-center">Start your ADHD assessment journey online</p>

            {/* Email Input */}
            <div className="mt-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                id="email"
                placeholder="john@email.com"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-md placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>

            {/* Password Input */}
            <div className="mt-4">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                name="password"
                id="password"
                placeholder="Your Password"
                value={form.password}
                onChange={handleChange}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-md placeholder-gray-400 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>

            <div className="w-full pt-2">
              <button
                type="submit"
                className="w-full flex justify-center py-2.5 px-4 mt-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out"
              >
                Login
              </button>
            </div>

            <p className="text-center text-sm mt-4 text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-600 hover:underline font-medium">Sign up</Link>
            </p>
          </div>
        </form>
      </div>

      {/* Right Side: Info Card */}
      <div className="w-full lg:w-1/2 min-w-[1024px] flex-none bg-gray-200 flex items-left py-8">
        <div className="bg-blue-600 text-white shadow-xl p-9 max-w-xl w-full min-h-[600px]">
          <div className="flex flex-col justify-center h-full">
            {/* Profile Image */}
            <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-white/30 shadow-lg mb-6 mx-auto">
              <img src="/images/signup2.jfif" alt="Doctor" className="w-full h-full object-cover" />
            </div>

            {/* Heading */}
            <h2 className="text-2xl font-bold text-center mb-3">Welcome to ADHDRapidCare</h2>
            <p className="text-base text-white/90 text-center mb-8">Your journey to better mental health starts here</p>

            {/* Feature List */}
            <div className="space-y-6 text-left w-full max-w-sm mx-auto">
              {/* Feature 1 */}
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-blue-500 backdrop-blur-md rounded-md flex items-center justify-center">
                  <img src="/images/SVG1.png" alt="Brain icon" className="w-5 h-5 object-contain" />
                </div>
                <div>
                  <p className="text-base font-semibold">AI-Powered Diagnosis</p>
                  <p className="text-sm text-white/80">Advanced technology meets clinical expertise</p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-blue-500 backdrop-blur-md rounded-md flex items-center justify-center">
                  <img src="/images/SVG 2.png" alt="Brain icon" className="w-5 h-5 object-contain" />
                </div>
                <div>
                  <p className="text-base font-semibold">Licensed Medical Professionals</p>
                  <p className="text-sm text-white/80">Care from certified healthcare providers</p>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-blue-500 backdrop-blur-md rounded-md flex items-center justify-center">
                  <img src="/images/SVG 3.png" alt="Brain icon" className="w-5 h-5 object-contain" />
                </div>
                <div>
                  <p className="text-base font-semibold">Personalized Care Plans</p>
                  <p className="text-sm text-white/80">Tailored treatment for your unique needs</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
