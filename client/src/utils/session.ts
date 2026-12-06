import Cookies from 'js-cookie';
import { disconnectSocket } from '../lib/socket';
import { logOut } from '../redux/features/authSlice';

export const endSession = (dispatch: (action: ReturnType<typeof logOut>) => void) => {
  Cookies.remove('access_token');
  disconnectSocket();
  dispatch(logOut());
};
