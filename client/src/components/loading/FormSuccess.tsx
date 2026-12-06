import { FC } from 'react';
import { FaRegCheckCircle } from 'react-icons/fa';

type Props = {
    message: string;
    redirectTo: string;
}

const FormSuccess: FC<Props> = ({ message, redirectTo }) => {
    return (
        <div className='w-full min-h-[320px] flex flex-col justify-center items-center text-white duration-200'>
            <FaRegCheckCircle className='text-8xl mx-auto mb-6 text-indigo-400' />
            <h3 className='text-3xl font-semibold my-3'>{message}</h3>
            <p className='text-lg text-center text-neutral-300'>Taking you to the {redirectTo} page...</p>
        </div>
    )
}

export default FormSuccess;
