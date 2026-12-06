import moment from 'moment';
import { FC, useEffect, useState } from 'react'
import { HiOutlineChevronDown, HiUser, HiX } from 'react-icons/hi';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { useSelector } from 'react-redux';

import { updateMessage } from '../../../services/messageService';
import { RootState } from '../../../redux/store';

type Props = {
    message: Message;
    grouped?: boolean;
}

const Message: FC<Props> = ({ message, grouped = false }) => {
    const user = useSelector((state: RootState) => state.auth.user);
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [deleted, setDeleted] = useState(false);
    const [preview, setPreview] = useState<string | null>(null);

    const isMine = message.userId === user?.id;
    const isDeleted = deleted || message.text === 'This message has been deleted.';

    useEffect(() => {
        if (!preview) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setPreview(null);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [preview]);

    const handleDelete = async () => {
        const messageDoc = {
            images: null,
            text: 'This message has been deleted.'
        }
        await updateMessage(message.id, messageDoc);
        setDeleted(true);
        setIsOpen(false);
    }

    return (
        <div className={`flex w-full ${grouped ? 'mb-1' : 'mb-6'} ${isMine ? 'justify-end' : 'justify-start'}`}>
            {!isMine && (
                grouped
                    ? <div className="w-8 mr-3 shrink-0" />
                    : (
                        <div className="flex-shrink-0 mr-3 mt-auto mb-5">
                            {message.user?.image ? (
                                <LazyLoadImage
                                    src={message.user.image}
                                    alt="avatar"
                                    className="w-8 h-8 rounded-full object-cover shadow-sm bg-neutral-800"
                                    effect="blur"
                                />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-neutral-700 border border-neutral-600 flex items-center justify-center text-neutral-400">
                                    <HiUser className="text-xl" />
                                </div>
                            )}
                        </div>
                    )
            )}

            <div className={`relative max-w-[75%] flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                {isMine && !isDeleted && (
                    <div className='mb-1'>
                        {
                            isOpen ? (
                                <div className='p-2 bg-neutral-800 border border-neutral-700 shadow-xl rounded-lg flex items-center gap-3'>
                                    <span className='text-sm text-neutral-300 font-medium'>Delete?</span>
                                    <button type='button' onClick={handleDelete} className='text-rose-500 hover:text-rose-400 text-sm font-semibold transition-colors'>Yes</button>
                                    <button type='button' onClick={() => setIsOpen(false)} className='text-neutral-400 hover:text-neutral-300 text-sm transition-colors'>No</button>
                                </div>
                            ) : (
                                <button type='button' aria-label='Delete message' onClick={() => setIsOpen(true)} className='bg-neutral-800 p-2 rounded-full border border-neutral-700 hover:bg-neutral-700 text-neutral-300 shadow-md transition-all active:scale-95'>
                                    <HiOutlineChevronDown className='text-lg' />
                                </button>
                            )
                        }
                    </div>
                )}

                {!isMine && !grouped && message.user?.username && (
                    <span className="text-[13px] text-neutral-400 mb-1 ml-1 font-medium">{message.user.username}</span>
                )}

                <div className={`
                    flex flex-col px-4 py-3 shadow-md border transition-colors duration-300
                    ${isMine 
                        ? 'bg-indigo-600 text-white rounded-2xl rounded-br-sm border-indigo-500/50' 
                        : 'bg-white dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100 rounded-2xl rounded-bl-sm border-black/5 dark:border-neutral-700/50'
                    }
                `}>
                    {message.images && message.images.length > 0 && !isDeleted && (
                        <div className="flex flex-col gap-2 mb-2">
                            {message.images.map((image: string, index) => (
                                <button type='button' key={index} onClick={() => setPreview(image)} className='block'>
                                    <LazyLoadImage
                                        className='max-w-full h-auto max-h-64 object-cover rounded-xl shadow-sm'
                                        effect='blur'
                                        src={image}
                                        alt="attachment"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                    
                    <p className={`text-[15px] leading-relaxed break-words ${isDeleted ? 'italic opacity-60' : ''}`}>
                        {isDeleted ? 'This message has been deleted.' : message.text}
                    </p>
                </div>

                <span className="text-[11px] text-neutral-500 mt-1.5 mx-1 font-medium">
                    {moment(message.createdAt).isSame(Date.now(), 'day')
                        ? moment(message.createdAt).format('HH:mm')
                        : moment(message.createdAt).format('DD MMM HH:mm')}
                </span>
            </div>

            {isMine && (
                grouped
                    ? <div className="w-8 ml-3 shrink-0" />
                    : (
                        <div className="flex-shrink-0 ml-3 mt-auto mb-5">
                            {user?.image ? (
                                <LazyLoadImage
                                    src={user.image}
                                    alt="avatar"
                                    className="w-8 h-8 rounded-full object-cover shadow-sm border border-indigo-500/30"
                                    effect="blur"
                                />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-indigo-700/50 border border-indigo-500 flex items-center justify-center text-indigo-200">
                                    <HiUser className="text-xl" />
                                </div>
                            )}
                        </div>
                    )
            )}

            {preview && (
                <div
                    className='fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4'
                    onClick={() => setPreview(null)}
                >
                    <button
                        type='button'
                        aria-label='Close image'
                        className='absolute top-4 right-4 text-white bg-neutral-800 rounded-full p-2'
                        onClick={() => setPreview(null)}
                    >
                        <HiX className='text-2xl' />
                    </button>
                    <img
                        src={preview}
                        alt='attachment'
                        className='max-h-[90vh] max-w-full object-contain'
                        onClick={(event) => event.stopPropagation()}
                    />
                </div>
            )}
        </div>
    )
}

export default Message;
