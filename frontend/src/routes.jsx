import Home from "../components/Home"
import React from "react";
import Login from "../components/Login";
import SignUp from "../components/SignUp";
import Chat from "../components/Chat";

const routes = [
    {
        path: "/",
        element: <Home/>,
    },
    {
        path: "/login",
        element: <Login/>,
    },
    {
        path: "/signup",
        element: <SignUp/>,
    },
    {
        path: "/chat",
        element: <Chat/>
    }
]

export default routes;