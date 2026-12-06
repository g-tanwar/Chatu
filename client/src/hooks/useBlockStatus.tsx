import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { RootState } from '../redux/store';
import { checkBlock, setBlocked } from '../services/userService';

const useBlockStatus = (id: string) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [isPending, setIsPending] = useState<boolean>(true);
    const [isBlocked, setIsBlocked] = useState<boolean>(false);

    useEffect(() => {
        setIsPending(true);
        const fetchBlocked = async () => {
            const result = await checkBlock(user?.id!, id);
            setIsBlocked(result);
        }

        fetchBlocked();
        setIsPending(false);
    }, [user?.id, id]);

    const addBlock = async () => {
        const result = await setBlocked(user?.id!, id, true);
        if (String(result?.statusCode) === '200') setIsBlocked(true);
        return result;
    };

    const removeBlock = async () => {
        const result = await setBlocked(user?.id!, id, false);
        if (String(result?.statusCode) === '200') setIsBlocked(false);
        return result;
    }

    return { isPending, isBlocked, addBlock, removeBlock };
}

export default useBlockStatus;