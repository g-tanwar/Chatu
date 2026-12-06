import { FC } from 'react';
import { Toaster } from 'react-hot-toast';
import { AiFillStar } from 'react-icons/ai';
import { BiBlock } from 'react-icons/bi';
import { IoPersonAdd, IoPersonRemove } from 'react-icons/io5';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { useSelector } from 'react-redux';

import IconButton from '../../../components/buttons/IconButton';
import useBlockStatus from '../../../hooks/useBlockStatus';
import useFriendStatus from '../../../hooks/useFriendStatus';
import { RootState } from '../../../redux/store';
import { setRequest } from '../../../services/userService';
import { toastApi } from '../../../utils/apiResult';

type Props = {
  participant: User;
  isAdmin: boolean;
}

const Participant: FC<Props> = ({ participant, isAdmin }) => {
  const user = useSelector((state: RootState) => state.auth.user);
  const { isFriend, removeFriend } = useFriendStatus(participant.id);
  const { isBlocked, isPending, addBlock, removeBlock } = useBlockStatus(participant.id);

  const handleRequest = async () => {
    const result = await setRequest(user?.id!, participant?.id, true);
    toastApi(result, 'Request sent successfully.');
  }

  const handleRemove = async () => {
    const result = await removeFriend();
    toastApi(result, 'Friend removed successfully.');
  }

  const handleBlock = async () => {
    const result = await addBlock();
    toastApi(result, 'User blocked successfully.');
  }

  const handleUnblock = async () => {
    const result = await removeBlock();
    toastApi(result, 'User unblocked successfully.');
  }

  return (
    <div className='flex items-center py-6 w-full'>
      <LazyLoadImage src={participant.image} alt='participant' effect='blur' className='rounded-full w-16 mr-3' />
      <p className='text-2xl'>{participant.username}</p>
      {
        isAdmin && <AiFillStar className='ml-2 text-xl' />
      }
      {
        user?.id !== participant?.id
        &&
        <div className="w-1/2 flex ml-auto">
          {
            isFriend
              ?
              <IconButton
                Icon={IoPersonRemove}
                text='Remove'
                type='button'
                handleClick={handleRemove}
                isTextCanClosed
                isPending={isPending}
              />
              :
              <>
                <IconButton
                  Icon={IoPersonAdd}
                  text='Add'
                  type='button'
                  handleClick={handleRequest}
                  isTextCanClosed
                  isPending={isPending}
                />
              </>
          }
          {
            isBlocked
              ?
              <IconButton
                isTextCanClosed
                Icon={BiBlock}
                text='Unblock'
                type="button"
                handleClick={handleUnblock}
                isPending={isPending}
              />
              :
              <IconButton
                isTextCanClosed
                Icon={BiBlock}
                text='Block'
                type="button"
                handleClick={handleBlock}
                isPending={isPending}
              />
          }
        </div>
      }
      <Toaster />
    </div>
  )
}

export default Participant;