import { Fragment, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import moment from 'moment';

import PageInfo from '../../components/layout/ContentArea/PageInfo';
import Spinner from '../../components/loading/Spinner';
import useChatScroll from '../../hooks/useChatScroll';
import socket, { connectSocket } from '../../lib/socket';
import { markChannelOpened } from '../../redux/features/channelSlice';
import { RootState } from '../../redux/store';
import { getChannel } from '../../services/channelService';
import { getMessagesByChannel } from '../../services/messageService';
import ChatInput from './components/ChatInput';
import Message from './components/Message';

const dayLabel = (value: string | Date) => {
  const day = moment(value);
  if (day.isSame(moment(), 'day')) return 'Today';
  if (day.isSame(moment().subtract(1, 'day'), 'day')) return 'Yesterday';
  return day.format('DD MMM');
};

const Chat = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch();
  const location = useLocation();

  const [channel, setChannel] = useState<Channel>();
  const [messages, setMessages] = useState<Message[]>();
  const [isPending, setIsPending] = useState<boolean>(false);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const ref = useChatScroll(messages);

  useEffect(() => {
    if (!location.state?.channelId || !user?.id) return;
    let active = true;
    setIsPending(true);

    const load = async () => {
      try {
        const [channelResult, messageResult] = await Promise.all([
          getChannel(location.state?.channelId),
          getMessagesByChannel(location.state?.channelId)
        ]);
        if (!active) return;
        setChannel(channelResult.channel);
        setMessages(Array.isArray(messageResult) ? messageResult : []);
      } finally {
        if (active) setIsPending(false);
      }
    };

    load();
    dispatch(markChannelOpened({
      channelId: location.state.channelId,
      at: new Date().toISOString()
    }));
    return () => {
      active = false;
    };
  }, [location.state?.channelId, user?.id, dispatch]);

  useEffect(() => {
    if (!channel?.id) return;
    connectSocket();
    socket.emit('join', channel.id);

    const onChat = (data: Message & { channelId?: string }) => {
      if (data.channelId !== channel.id) return;
      dispatch(markChannelOpened({
        channelId: channel.id,
        at: new Date().toISOString()
      }));
      setTypingUser((current) => (data.userId === user?.id ? current : null));
      setMessages((prev) => {
        const list = prev ?? [];
        if (data.id && list.some((item) => item.id === data.id)) return list;
        return [...list, data];
      });
    };

    const onTyping = (data: { channelId: string; userId: string; username: string }) => {
      if (data.channelId !== channel.id || data.userId === user?.id) return;
      setTypingUser(data.username);
    };

    const onStopTyping = (data: { channelId: string; userId: string }) => {
      if (data.channelId !== channel.id || data.userId === user?.id) return;
      setTypingUser(null);
    };

    socket.on('chat', onChat);
    socket.on('typing', onTyping);
    socket.on('stopTyping', onStopTyping);

    return () => {
      socket.off('chat', onChat);
      socket.off('typing', onTyping);
      socket.off('stopTyping', onStopTyping);
    };
  }, [channel?.id, user?.id, dispatch]);

  return (
    <section className='h-full flex flex-col overflow-hidden'>
      <PageInfo
        isChannel={true}
        name={
          channel?.name ? channel?.name :
            (
              channel?.participants[0].username === user?.username
                ?
                channel?.participants[1].username
                :
                channel?.participants[0].username
            )
        }
        participants={channel?.name ? channel?.participants : null}
        image={
          channel?.name
            ?
            channel.image
            :
            (
              channel?.participants[0].username === user?.username
                ?
                channel?.participants[1].image
                :
                channel?.participants[0].image
            )
        }
      />
      <div ref={ref} className='flex-1 overflow-y-auto p-4 scroll-smooth scrollbar-hide'>
        {
          !isPending
            ?
            (messages && messages.length > 0)
              ?
              messages.map((message, index) => {
                const previous = messages[index - 1];
                const showDate = !previous || !moment(message.createdAt).isSame(previous.createdAt, 'day');
                const grouped = !!previous && previous.userId === message.userId && !showDate;
                return (
                  <Fragment key={message.id}>
                    {showDate && (
                      <div className='flex justify-center my-4'>
                        <span className='text-xs text-neutral-500 bg-neutral-200/80 dark:bg-neutral-800 px-3 py-1 rounded-full'>
                          {dayLabel(message.createdAt)}
                        </span>
                      </div>
                    )}
                    <Message message={message} grouped={grouped} />
                  </Fragment>
                );
              })
              :
              <p className='bg-neutral-800/80 border border-neutral-700/50 p-4 m-4 rounded-xl text-center text-sm text-neutral-400 shadow-inner'>Send a message to start chatting.</p>
            :
            <Spinner size='lg' />
        }
        {typingUser && (
          <div className="flex w-full mb-6 justify-start fade-in-up">
            <div className="flex-shrink-0 mr-3 mt-auto mb-5">
              <div className="w-8 h-8 rounded-full bg-neutral-700 border border-neutral-600 flex items-center justify-center text-neutral-400 shadow-sm text-xs font-semibold">
                {typingUser.slice(0, 1).toUpperCase()}
              </div>
            </div>
            <div className="relative group max-w-[75%] flex flex-col items-start">
              <div className="flex items-center gap-1.5 px-4 py-4 shadow-md border bg-neutral-800 rounded-2xl rounded-bl-sm border-neutral-700/50">
                <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
              <span className="text-[11px] text-neutral-500 mt-1.5 mx-1 font-medium">{typingUser} is typing...</span>
            </div>
          </div>
        )}
      </div>
      <ChatInput channelId={channel?.id!} />
    </section>
  )
}

export default Chat;
