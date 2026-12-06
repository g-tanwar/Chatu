import { io, Socket } from 'socket.io-client';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '../utils/constants';

const socket: Socket = io(API_BASE_URL || 'http://localhost:5001', {
  autoConnect: false,
  auth: (cb) => {
    cb({ token: Cookies.get('access_token') });
  }
});

export const connectSocket = () => {
  const token = Cookies.get('access_token');
  if (!token) return socket;
  socket.auth = { token };
  if (!socket.connected) socket.connect();
  return socket;
};

export const disconnectSocket = () => {
  if (socket.connected) socket.disconnect();
};

export default socket;
