import axiosWithAuth from "../utils/axiosWithAuth";

export const getChannel = async (id: string) => {
    try {
        const { data } = await axiosWithAuth.get(`/channels/${id}`);

        const participants:string[]=[];

        if (Array.isArray(data?.participants)) {
            data.participants.forEach((participant: User | string) => {
                participants.push(typeof participant === 'string' ? participant : participant.id);
            });
        }

        return {
            channel:data,
            participants
        };
    } catch (error: any) {
        return {
            channel: undefined,
            participants: [],
            message: error.response?.data?.message || 'Channel not found.'
        };
    }
}

export const getChannelsByUser = async (id: string) => {
    try {
        const { data } = await axiosWithAuth.get(`/channels/user/${id}`);
        return data;
    } catch (error: any) {
        return error.response?.data || { channels: [], lastMessages: [], message: 'Something went wrong.' };
    }
}

export const createChannel = async (channel:any) => {
    try {
        const { data } = await axiosWithAuth.post('/channels', channel);
        return data;
    } catch (error: any) {
        return error.response?.data || { statusCode: '500', message: 'Something went wrong.' };
    }
}

export const updateChannel = async (id: string, channel: any) => {
    try {
        const { data } = await axiosWithAuth.put(`/channels/${id}`, channel);
        return data;
    } catch (error: any) {
        return error.response?.data || { statusCode: '500', message: 'Something went wrong.' };
    }
}

export const deleteChannel = async (id: string) => {
    try {
        const { data } = await axiosWithAuth.delete(`/channels/${id}`);
        return data;
    } catch (error: any) {
        return error.response?.data || { statusCode: '500', message: 'Something went wrong.' };
    }
}