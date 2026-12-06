import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { RootState } from '../redux/store';
import { checkFriend, setFriend } from '../services/userService';

const useFriendStatus = (id: string) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [isFriend, setIsFriend] = useState<boolean>(true);
    const [isPending, setIsPending] = useState<boolean>(true);

    useEffect(() => {
        setIsPending(true);
        const fetchIsFriend = async () => {
            const result = await checkFriend(user?.id!, id);
            setIsFriend(result);
        }

        fetchIsFriend();
        setIsPending(false);
    }, [user?.id, id]);

    const addFriend = async () => {
        const result = await setFriend(user?.id!, id, true);
        if (String(result?.statusCode) === '200') setIsFriend(true);
        return result;
    }

    const removeFriend = async () => {
        const result = await setFriend(user?.id!, id, false);
        if (String(result?.statusCode) === '200') setIsFriend(false);
        return result;
    }

    return { isPending, isFriend, addFriend, removeFriend };
}

export default useFriendStatus;