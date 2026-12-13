import {
    Mic,
    MicOff,
    Video,
    VideoOff,
    Volume2,
    VolumeX,
    PhoneOff,
    Maximize,
    Minimize,
} from "lucide-react";


import { useCallControls } from "../hooks/useCallControls";
import type {VideoCallModalProps} from "../types/call.ts";
import {useTranslation} from "react-i18next";



export const VideoCallModal = ({
                                   localStream,
                                   remoteStream,
                                   username,
                                   currentUsername,
                                   callStatus,
                                   duration,
                                   isMicOn,
                                   isCameraOn,
                                   isSpeakerOn,
                                   isRemoteCameraOn,
                                   onToggleMic,
                                   onToggleCamera,
                                   onToggleSpeaker,
                                   onEndCall,
                               }: VideoCallModalProps) => {
    const {
        containerRef,
        isFullscreen,
        showControls,
        toggleFullscreen,
        handleActivity,
    } = useCallControls();
    const { t } = useTranslation();

    const buttonStyle = `
        grid size-11 place-items-center rounded-full
        bg-white/15 text-white transition
        hover:bg-white/25 active:scale-95
        sm:size-12
    `;

    const disabledStyle = `
        grid size-11 place-items-center rounded-full
        bg-white text-gray-900 transition
        hover:bg-gray-200 active:scale-95
        sm:size-12
    `;

    return (
        <div className="fixed inset-0 z-[100] flex items-center
            justify-center bg-black/60 p-3 backdrop-blur-sm">

            <div
                ref={containerRef}
                onPointerMove={handleActivity}
                onPointerDown={handleActivity}
                onKeyDown={handleActivity}
                role="dialog"
                aria-modal="true"
                aria-label={t("call.video_call")}
                className={`relative overflow-hidden bg-[#111118]
                    shadow-2xl ${
                    isFullscreen
                        ? "h-full w-full"
                        : "h-[75dvh] w-full max-w-4xl rounded-3xl md:aspect-video md:h-auto"
                }`}
            >
                {/* Video đối phương */}
                {remoteStream && (
                    <video
                        ref={(video) => {
                            if (video && video.srcObject !== remoteStream) {
                                video.srcObject = remoteStream;
                            }
                        }}
                        autoPlay
                        playsInline
                        muted={!isSpeakerOn}
                        className={`absolute inset-0 h-full w-full
                            object-cover ${
                            isRemoteCameraOn
                                ? "opacity-100"
                                : "opacity-0"
                        }`}
                    />
                )}

                {/* Avatar đối phương */}
                {(!remoteStream || !isRemoteCameraOn) && (
                    <div className="absolute inset-0 flex flex-col
                        items-center justify-center gap-4">

                        <div className="grid size-28 place-items-center
                            rounded-full bg-[var(--accent)]
                            text-5xl font-semibold text-white">
                            {username.charAt(0).toUpperCase()}
                        </div>

                        <h2 className="text-xl font-semibold text-white">
                            {username}
                        </h2>

                        {callStatus !== "connected" && (
                            <p className="animate-pulse text-sm text-white/70">
                                {callStatus === "calling"
                                    ? t("call.calling")
                                    : t("call.connecting")}
                            </p>
                        )}

                        {callStatus === "connected" &&
                            !isRemoteCameraOn && (
                                <VideoOff
                                    size={22}
                                    className="text-white/50"
                                />
                            )}
                    </div>
                )}

                {/* Tên và thời gian */}
                <div className="absolute left-5 top-5 flex
                    items-center gap-3 rounded-full
                    bg-black/40 px-4 py-2 text-sm
                    text-white backdrop-blur-md">

                    <span className="font-medium">
                        {username}
                    </span>

                    {callStatus === "connected" && (
                        <>
                            <span className="size-2 rounded-full
                                bg-emerald-400" />

                            <span className="text-xs tabular-nums
                                text-white/80">
                                {duration}
                            </span>
                        </>
                    )}
                </div>

                {/* Camera cá nhân */}
                <div className="absolute right-4 top-4
                    aspect-video w-1/4 overflow-hidden
                    rounded-2xl border border-white/20
                    bg-gray-800 shadow-xl">

                    {isCameraOn ? (
                        <video
                            ref={(video) => {
                                if (
                                    video &&
                                    video.srcObject !== localStream
                                ) {
                                    video.srcObject = localStream;
                                }
                            }}
                            autoPlay
                            muted
                            playsInline
                            className="h-full w-full -scale-x-100
                                object-cover"
                        />
                    ) : (
                        <div className="flex h-full items-center
                            justify-center">

                            <span className="grid size-10 place-items-center
                                rounded-full bg-[var(--accent)]
                                font-semibold text-white">

                                {currentUsername.charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}

                    {!isMicOn && (
                        <div className="absolute bottom-2 right-2
                            rounded-full bg-black/50 p-1.5 text-white">
                            <MicOff size={14} />
                        </div>
                    )}
                </div>

                {/* Thanh điều khiển */}
                <div
                    className={`absolute inset-x-0 bottom-0
                        flex justify-center bg-gradient-to-t
                        from-black/60 to-transparent pb-6 pt-16
                        transition-all duration-300
                        focus-within:translate-y-0 focus-within:opacity-100
                        focus-within:pointer-events-auto ${
                        showControls || callStatus !== "connected"
                            ? "translate-y-0 opacity-100"
                            : "pointer-events-none translate-y-4 opacity-0"
                    }`}
                >
                    <div className="flex items-center gap-2
                        rounded-full border border-white/10
                        bg-black/40 p-2.5 backdrop-blur-xl
                        sm:gap-3">

                        {/* Micro */}
                        <button
                            type="button"
                            onClick={onToggleMic}
                            className={isMicOn ? buttonStyle : disabledStyle}
                            title={isMicOn ? t("call.mic_off") : t("call.mic_on")}
                        >
                            {isMicOn
                                ? <Mic size={21} />
                                : <MicOff size={21} />}
                        </button>

                        {/* Camera */}
                        <button
                            type="button"
                            onClick={onToggleCamera}
                            className={
                                isCameraOn ? buttonStyle : disabledStyle
                            }
                            title={isCameraOn ? "Tắt camera" : "Bật camera"}
                        >
                            {isCameraOn
                                ? <Video size={21} />
                                : <VideoOff size={21} />}
                        </button>

                        {/* Kết thúc */}
                        <button
                            type="button"
                            onClick={onEndCall}
                            title={t("call.end")}
                            className="grid h-12 w-16 place-items-center
                                rounded-full bg-red-500 text-white
                                transition hover:bg-red-600
                                active:scale-95"
                        >
                            <PhoneOff size={23} />
                        </button>

                        {/* Loa */}
                        <button
                            type="button"
                            onClick={onToggleSpeaker}
                            className={
                                isSpeakerOn ? buttonStyle : disabledStyle
                            }
                            title={isSpeakerOn ? t("call.speaker_off") : t("call.speaker_on")}
                        >
                            {isSpeakerOn
                                ? <Volume2 size={21} />
                                : <VolumeX size={21} />}
                        </button>

                        {/* Toàn màn hình */}
                        <button
                            type="button"
                            onClick={toggleFullscreen}
                            className={buttonStyle}
                            title={
                                isFullscreen
                                    ? t("call.exit_fullscreen")
                                    : t("call.fullscreen")
                            }
                        >
                            {isFullscreen
                                ? <Minimize size={20} />
                                : <Maximize size={20} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};