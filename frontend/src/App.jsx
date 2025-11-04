import React from "react"
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext"
import { ChatProvider } from "./context/ChatContext"
import routes from "./routes";


const router = createBrowserRouter(routes);
const App = () => {
  return (
    <AuthProvider>
      <ChatProvider>
        <RouterProvider router={router} />
      </ChatProvider>
    </AuthProvider>
  )
}

export default App