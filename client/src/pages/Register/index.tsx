import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HiChatAlt2 } from 'react-icons/hi';
import FormSuccess from '../../components/loading/FormSuccess';
import Divider from './components/Divider';
import RegisterForm from './components/RegisterForm';

const Register = () => {
  const [isFormOpen, setIsFormOpen] = useState<boolean>(true);

  return (
    <div className="h-[100dvh] overflow-y-auto bg-gradient-to-br from-neutral-50 via-neutral-100 to-neutral-200 dark:from-neutral-900 dark:via-neutral-950 dark:to-black">
      <div className="min-h-full flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-neutral-900/95 shadow-2xl shadow-indigo-500/10 backdrop-blur-md px-3 py-8 text-white">
          {
            isFormOpen
              ?
              <>
                <div className="flex flex-col items-center pb-2">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <HiChatAlt2 className="text-white text-3xl" />
                  </div>
                  <h1 className="text-2xl font-semibold mt-4">Create your account</h1>
                </div>
                <RegisterForm setIsFormOpen={setIsFormOpen} />
                <div className="text-center mb-3">
                  <Divider />
                  <Link className="text-neutral-200 hover:text-white duration-200" to="/login">Have an account? Login</Link>
                </div>
              </>
              :
              <FormSuccess message="Account created" redirectTo="login" />
          }
        </div>
      </div>
    </div>
  );
};

export default Register;
