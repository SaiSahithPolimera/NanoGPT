import React from "react"
import { Link } from 'react-router-dom'
import { useAuth } from '../src/context/AuthContext'

const Home = () => {
  const { isAuthenticated, logout } = useAuth()

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-black p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-black">NanoGPT</h1>
          <div className="space-x-4">
            {isAuthenticated ? (
              <>
                <Link 
                  to="/chat" 
                  className="text-black hover:text-gray-700 font-medium"
                >
                  Chat
                </Link>
                <button 
                  onClick={logout}
                  className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="text-black hover:text-gray-700 font-medium px-4 py-2"
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className="bg-black hover:bg-gray-800 text-white px-4 py-2 rounded"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-black mb-6">
            NanoGPT
          </h1>
          <p className="text-xl text-black mb-12 max-w-3xl mx-auto">
            Chat with AI
          </p>
          
          <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
            {isAuthenticated ? (
              <Link 
                to="/chat" 
                className="inline-block bg-black hover:bg-gray-800 text-white font-bold py-4 px-8 rounded text-lg"
              >
                Start Chatting
              </Link>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className="inline-block bg-white hover:bg-gray-100 text-black font-bold py-4 px-8 rounded text-lg border-2 border-black"
                >
                  Login
                </Link>
                <Link 
                  to="/signup" 
                  className="inline-block bg-black hover:bg-gray-800 text-white font-bold py-4 px-8 rounded text-lg"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home