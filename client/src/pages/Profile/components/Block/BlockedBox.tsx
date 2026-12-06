import { FC } from "react";
import { Toaster } from "react-hot-toast";
import { BiBlock } from "react-icons/bi";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { useNavigate } from "react-router-dom";
import IconButton from "../../../../components/buttons/IconButton";

import useBlockStatus from "../../../../hooks/useBlockStatus";
import { toastApi } from "../../../../utils/apiResult";

type Props = {
    blocked: User;
}

const BlockedBox: FC<Props> = ({ blocked }) => {
    const navigate = useNavigate();
    const { isPending, isBlocked, addBlock, removeBlock } = useBlockStatus(blocked.id);

    const handleBlock = async () => {
        const result = await addBlock();
        toastApi(result, 'User blocked successfully.');
    };

    const handleUnblock = async () => {
        const result = await removeBlock();
        toastApi(result, 'User unblocked successfully.');
    };

    return (
        <>
            <div className="flex p-3 items-center">
                <LazyLoadImage
                    onClick={() => navigate('/profile', { state: { userId: blocked.id } })}
                    src={blocked.image}
                    alt='blocked'
                    effect="blur"
                    className="w-20 h-20 rounded-full object-cover cursor-pointer md:block hidden"
                />
                <p
                    onClick={() => navigate('/profile', { state: { userId: blocked.id } })}
                    className="ml-3 text-xl font-semibold cursor-pointer">
                    {blocked.username}
                </p>
                <div className="w-1/2 flex ml-auto">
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
            </div>
            <Toaster />
        </>
    )
}

export default BlockedBox;