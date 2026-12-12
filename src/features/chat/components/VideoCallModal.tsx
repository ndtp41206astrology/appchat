import { PhoneOff } from "lucide-react";
import type {VideoCallModalProps} from "../types/call.ts";



export const VideoCallModal = ({
                                   localStream,
                                   remoteStream,
                                   username,
                                   callStatus,
                                   onEndCall,
                               }: VideoCallModalProps) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center
            justify-center bg-black/60 p-4 backdrop-blur-sm">

            <div className="relative h-[75dvh] w-full max-w-4xl
                overflow-hidden rounded-3xl bg-gray-950
                shadow-2xl md:aspect-video md:h-auto">

                {/* Camera đối phương */}
                {remoteStream ? (
                    <video
                        ref={(video) => {
                            if (video && video.srcObject !== remoteStream) {
                                video.srcObject = remoteStream;
                            }
                        }}
                        autoPlay
                        playsInline
                        controls
                        className="absolute inset-0 h-full
                            w-full object-cover"
                    />
                ) : (
                    <div className="absolute inset-0 flex flex-col
                        items-center justify-center gap-3">

                        <div className="grid size-24 place-items-center
                            rounded-full bg-[var(--accent)]
                            text-4xl font-semibold text-white">
                            {username.charAt(0).toUpperCase()}
                        </div>

                        <h2 className="text-xl font-semibold text-white">
                            {username}
                        </h2>

                        <p className="animate-pulse text-sm text-gray-300">
                            {callStatus === "calling"
                                ? "Đang gọi..."
                                : "Đang kết nối..."}
                        </p>
                    </div>
                )}

                {/* Tên người đang gọi */}
                <div className="absolute left-5 top-5
                    rounded-full bg-black/40 px-4 py-2
                    text-sm font-medium text-white">
                    {username}
                </div>

                {/* Camera của mình */}
                <video
                    ref={(video) => {
                        if (video && video.srcObject !== localStream) {
                            video.srcObject = localStream;
                        }
                    }}
                    autoPlay
                    muted
                    playsInline
                    className="absolute right-4 top-4
                        aspect-video w-1/4 -scale-x-100
                        rounded-2xl border border-white/20
                        object-cover shadow-lg"
                />

                {/* Kết thúc cuộc gọi */}
                <div className="absolute inset-x-0 bottom-12
                    flex justify-center">

                    <button
                        type="button"
                        onClick={onEndCall}
                        aria-label="Kết thúc cuộc gọi"
                        className="grid size-14 place-items-center
                            rounded-full bg-red-500 text-white
                            transition hover:scale-110 hover:bg-red-600"
                    >
                        <PhoneOff size={24} />
                    </button>

                </div>
            </div>
        </div>
    );
};