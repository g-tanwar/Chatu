import { PayloadAction, createSlice } from '@reduxjs/toolkit';

const OPENED_KEY = 'channel_opened_at';

function readOpened(): Record<string, string> {
  try {
    const stored = JSON.parse(localStorage.getItem(OPENED_KEY) || '{}');
    return stored && typeof stored === 'object' ? stored : {};
  } catch {
    return {};
  }
}

var initialState = {
  selectedChannel: '',
  openedAt: readOpened() as Record<string, string>,
  refresh: false
};

export const channelSlice = createSlice({
  name: 'channel',
  initialState,
  reducers: {
    markChannelOpened: (state, action: PayloadAction<{ channelId: string; at: string }>) => {
      state.selectedChannel = action.payload.channelId;
      state.openedAt[action.payload.channelId] = action.payload.at;
      localStorage.setItem(OPENED_KEY, JSON.stringify(state.openedAt));
    },
    setSelectedChannel: (state, action: PayloadAction<any>) => {
      state.selectedChannel = action.payload.channelId;
    },
    setRefresh: (state) => {
      state.refresh = !state.refresh;
    }
  }
});

export const { markChannelOpened, setSelectedChannel, setRefresh } = channelSlice.actions;
export default channelSlice.reducer;
