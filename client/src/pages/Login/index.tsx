import Cookies from "js-cookie";
import { useState } from "react";
import { Link } from "react-router-dom";
import { HiChatAlt2 } from "react-icons/hi";
import FormSuccess from "../../components/loading/FormSuccess";
import Divider from "../Register/components/Divider";
import LoginForm from "./components/LoginForm";
import Relogin from "./components/Relogin";

const Login = () => {
  const [isFormOpen, setIsFormOpen] = useState<boolean>(true);
  const [lastUser, setLastUser] = useState<string>(Cookies.get('last_user') || '');

  return (
    <div className="h-[100dvh] overflow-y-auto bg-gradient-to-br from-neutral-50 via-neutral-100 to-neutral-200 dark:from-neutral-900 dark:via-neutral-950 dark:to-black">
      <div className="min-h-full flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-neutral-900/95 shadow-2xl shadow-indigo-500/10 backdrop-blur-md px-3 py-10 text-white">
          {
            isFormOpen
              ?
              <>
                <div className="flex flex-col items-center pb-2">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <HiChatAlt2 className="text-white text-3xl" />
                  </div>
                  <h1 className="text-2xl font-semibold mt-4">Sign in to Threadly</h1>
                </div>
                {
                  lastUser
                    ?
                    <Relogin id={lastUser} setIsFormOpen={setIsFormOpen} setLastId={setLastUser} />
                    :
                    <LoginForm setIsFormOpen={setIsFormOpen} />
                }
                <Divider />
                <div className="text-center w-[90%] md:w-[80%] mx-auto pb-2">
                  <Link className="text-neutral-200 hover:text-white duration-200 text-lg" to="/register">Don't have an account? Register</Link>
                </div>
              </>
              :
              <FormSuccess message="Logged in" redirectTo="home" />
          }
        </div>
      </div>
    </div>
  )
}

export default Login;
