import { useCallback, useEffect, useRef, useState } from "react";

export const useCallControls = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    const timerRef = useRef<number | null>(null);

    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(true);

    const toggleFullscreen = async () => {
        const container = containerRef.current;

        if (!container) return;

        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            } else {
                await container.requestFullscreen();
            }
        } catch (error) {
            console.error("Không thể mở toàn màn hình:", error);
        }
    };

    const handleActivity = useCallback(() => {
        setShowControls(true);

        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current);
        }

        timerRef.current = window.setTimeout(() => {
            setShowControls(false);
        }, 3000);
    }, []);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(
                document.fullscreenElement === containerRef.current,
            );
        };

        document.addEventListener(
            "fullscreenchange",
            handleFullscreenChange,
        );

        handleActivity();

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange,
            );

            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, [handleActivity]);

    return {
        containerRef,
        isFullscreen,
        showControls,
        toggleFullscreen,
        handleActivity,
    };
};