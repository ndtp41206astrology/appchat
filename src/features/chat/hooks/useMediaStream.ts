import { useCallback, useEffect, useRef, useState } from "react";

export const useMediaStream = () => {
    const streamRef = useRef<MediaStream | null>(null);
    const requestRef = useRef(0);

    const [localStream, setLocalStream] =
        useState<MediaStream | null>(null);

    const [mediaError, setMediaError] = useState("");
    const [isOpening, setIsOpening] = useState(false);

    const stopMedia = useCallback(() => {
        requestRef.current++;

        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => {
                track.stop();

                console.log(
                    "Đã dừng thiết bị:",
                    track.kind,
                    track.readyState,
                );
            });
        }

        streamRef.current = null;

        setLocalStream(null);
        setIsOpening(false);
        setMediaError("");
    }, []);

    const startMedia = async () => {
        if (streamRef.current) return streamRef.current;
        if (isOpening) return null;

        const requestId = ++requestRef.current;

        setMediaError("");
        setIsOpening(true);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
            });

            if (requestId !== requestRef.current) {
                stream.getTracks().forEach((track) => track.stop());
                return null;
            }

            streamRef.current = stream;
            setLocalStream(stream);

            return stream;
        } catch (error) {
            if (requestId !== requestRef.current) return null;

            console.error("Camera error:", error);

            if (error instanceof DOMException) {
                switch (error.name) {
                    case "NotAllowedError":
                        setMediaError("Bạn chưa cấp quyền camera hoặc micro.");
                        break;

                    case "NotFoundError":
                        setMediaError("Không tìm thấy camera hoặc micro.");
                        break;

                    case "NotReadableError":
                        setMediaError("Camera hoặc micro đang bận hoặc gặp lỗi.");
                        break;

                    case "AbortError":
                        setMediaError("Quá trình mở thiết bị bị gián đoạn.");
                        break;

                    default:
                        setMediaError(error.message);
                }
            } else {
                setMediaError("Không thể truy cập camera hoặc micro.");
            }

            return null;

        } finally {
            if (requestId === requestRef.current) {
                setIsOpening(false);
            }
        }
    };

    useEffect(() => {
        return () => {
            requestRef.current++;

            streamRef.current?.getTracks().forEach((track) => {
                track.stop();
            });
        };
    }, []);

    return {
        localStream,
        startMedia,
        stopMedia,
        mediaError,
        isOpening,
    };
};