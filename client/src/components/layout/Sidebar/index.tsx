import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { Link, useLocation } from 'react-router-dom';

import { getChannelsByUser } from '../../../services/channelService';
import ChannelBox from './ChannelBox';
import Searchbar from './Searchbar';
import UserBox from './UserBox'
import Spinner from '../../loading/Spinner';
import socket, { connectSocket, disconnectSocket } from '../../../lib/socket';
import { setRefresh } from '../../../redux/features/channelSlice';
import { useDispatch } from 'react-redux';

const Sidebar = () => {
    const location = useLocation();
    const dispatch = useDispatch();
    const { user } = useSelector((state: RootState) => state.auth);
    const { refresh } = useSelector((state: RootState) => state.channel);
    const [channels, setChannels] = useState<Channel[]>([]);
    const [isPending, setIsPending] = useState<boolean>(true);
    const [lastMessages, setLastMessages] = useState<Message[]>([]);
    const [search, setSearch] = useState<string>('');

    useEffect(() => {
        setIsPending(true);
        const fetchChannels = async () => {
            try {
                const result = await getChannelsByUser(user?.id!);
                setChannels(result.channels || []);
                setLastMessages(result.lastMessages || []);
            } catch (err) {
                console.error('Failed to load channels:', err);
                setChannels([]);
                setLastMessages([]);
            } finally {
                setIsPending(false);
            }
        };

        if (user?.id) {
            fetchChannels();
        } else {
            setChannels([]);
            setLastMessages([]);
            setIsPending(false);
            disconnectSocket();
        }
    }, [user?.id, refresh]);

    useEffect(() => {
        if (!user?.id) return;
        connectSocket();
        const onChat = () => dispatch(setRefresh());
        socket.on('chat', onChat);
        return () => {
            socket.off('chat', onChat);
        };
    }, [user?.id, dispatch]);

    useEffect(() => {
        if (!user?.id) return;
        channels.forEach((channel) => socket.emit('join', channel.id));
    }, [channels, user?.id]);

    return (
        <aside className={
            `bg-white/60 dark:bg-black/20 backdrop-blur-md border-r border-black/5 dark:border-white/5 w-full md:w-80 lg:w-96 flex-shrink-0 flex flex-col h-full overflow-hidden transition-all duration-300
                ${location.pathname === '/home' ? 'flex' : 'hidden md:flex'} 
            `}
        >
            <UserBox />
            <Searchbar setSearch={setSearch} />
            <div className='flex-1 overflow-x-hidden overflow-y-auto scrollbar-hide pb-4'>
                {
                    isPending
                        ?
                        <div className='mt-10'>
                            <Spinner size='sm' />
                        </div>
                        :
                        (
                            channels.length > 0
                                ?
                                channels.map((channel, index) => {
                                    return (
                                        <ChannelBox
                                            key={channel.id}
                                            channel={channel}
                                            userId={user?.id!}
                                            lastMessage={lastMessages[index]}
                                            search={search}
                                        />
                                    )
                                })
                                :
                                <div className='px-4 mt-6 text-center'>
                                    <p className='text-neutral-500'>No conversations yet.</p>
                                    <div className='flex flex-col gap-2 mt-4'>
                                        <Link to='/addfriend' className='bg-indigo-600 text-white rounded-xl px-4 py-2.5 font-medium hover:bg-indigo-500'>Add a friend</Link>
                                        <Link to='/create' className='rounded-xl px-4 py-2.5 font-medium border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'>New channel</Link>
                                    </div>
                                </div>
                        )
                }
            </div>
        </aside>
    )
}

export default Sidebar;