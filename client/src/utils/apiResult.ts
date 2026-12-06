import { toast } from 'react-hot-toast';

const style = {
  backgroundColor: '#353535',
  color: '#fff'
};

type ApiResult = {
  statusCode?: string | number;
  message?: string | string[];
};

export const isOk = (result?: ApiResult, codes = ['200', '201']) =>
  !!result && codes.includes(String(result.statusCode));

export const resultMessage = (result?: ApiResult, fallback = 'Something went wrong.') => {
  if (!result?.message) return fallback;
  return Array.isArray(result.message) ? result.message.join(' ') : result.message;
};

export const toastApi = (result: ApiResult | undefined, success: string) => {
  if (isOk(result)) {
    toast.success(success, { duration: 3000, position: 'bottom-center', style });
    return true;
  }
  toast.error(resultMessage(result), { duration: 3000, position: 'bottom-center', style });
  return false;
};
