import { LazyLoadImage } from 'react-lazy-load-image-component'
import { useSelector } from 'react-redux'
import { RxDotsVertical } from 'react-icons/rx';
import { FaUserFriends } from 'react-icons/fa';
import { FiLogOut } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { IoPersonAddSharp } from 'react-icons/io5';
import { MdAddToPhotos } from 'react-icons/md';
import { BsFillSunFill, BsFillMoonFill } from 'react-icons/bs';

import { RootState } from '../../../redux/store'
import { getUser } from '../../../services/userService';
import { endSession } from '../../../utils/session';

const UserBox = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth.user);
  const [loggedUser, setLoggedUser] = useState<User>();
  const [error, setError] = useState<string>('');
  const [isDark, setIsDark] = useState(document.documentElement.classList.contains('dark'));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeAndGo = (path: string, state?: { userId?: string }) => {
    setMenuOpen(false);
    navigate(path, state ? { state } : undefined);
  };

  const toggleTheme = () => {
    document.documentElement.classList.toggle('dark');
    const currentlyDark = document.documentElement.classList.contains('dark');
    setIsDark(currentlyDark);
    localStorage.setItem('theme', currentlyDark ? 'dark' : 'light');
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const result = await getUser(user?.id!);
        setLoggedUser(result.user);
        setError('');
      } catch (e) {
        setError('Failed to load user');
        setLoggedUser(undefined);
      }
    }

    if (user?.id) fetchUser();
  }, [user?.id]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [menuOpen]);

  return (
    <div className='p-3 flex items-center relative h-22'>
      <LazyLoadImage
        onClick={() => navigate('/profile', { state: { userId: user?.id } })}
        className='w-16 h-16 object-cover rounded-full cursor-pointer'
        src={loggedUser?.image}
        alt='user-pp'
        effect='blur'
      />
      <p className='ml-3 text-lg w-32 sm:w-64 md:w-40 lg:w-52 xl:w-56 h-7 overflow-hidden'>
        {loggedUser?.username || (error ? 'Unknown user' : '...')}
      </p>
      <div className='ml-auto relative' ref={menuRef}>
        <button
          type='button'
          aria-expanded={menuOpen}
          aria-label='Account menu'
          className='cursor-pointer p-2'
          onClick={() => setMenuOpen((open) => !open)}
        >
          <RxDotsVertical className='text-2xl' />
        </button>
        {menuOpen && (
        <div className='absolute text-white w-56 bg-neutral-800 border border-neutral-900 shadow-md rounded-md z-50 right-0 top-full'>
          <button
            type='button'
            className='w-full hover:bg-neutral-700 duration-200 py-3 px-8 flex items-center'
            onClick={() => closeAndGo('/create')}
          >
            <MdAddToPhotos className='mr-3' />
            Create Channel
          </button>
          <button
            type='button'
            className='w-full hover:bg-neutral-700 duration-200 p-3 px-8 flex items-center'
            onClick={() => closeAndGo('/addfriend')}
          >
            <IoPersonAddSharp className='mr-3' />
            Add Friend
          </button>
          <button
            type='button'
            className='w-full hover:bg-neutral-700 duration-200 p-3 px-8 flex items-center'
            onClick={() => closeAndGo('/profile', { userId: user?.id })}
          >
            <FaUserFriends className='mr-3' />
            Friends
          </button>
          <button
            type='button'
            className='w-full hover:bg-neutral-600 dark:hover:bg-neutral-700 duration-200 p-3 px-8 flex items-center'
            onClick={() => {
              toggleTheme();
              setMenuOpen(false);
            }}
          >
            {isDark ? <BsFillSunFill className='mr-3' /> : <BsFillMoonFill className='mr-3' />}
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button
            type='button'
            className='w-full hover:bg-neutral-600 dark:hover:bg-neutral-700 duration-200 p-3 px-8 flex items-center'
            onClick={() => {
              setMenuOpen(false);
              endSession(dispatch);
              navigate('/login');
            }}
          >
            <FiLogOut className='mr-3' />
            Logout
          </button>
        </div>
        )}
      </div>
    </div>
  )
}

export default UserBox