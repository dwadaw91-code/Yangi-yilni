(() => {
    let gesture = null;
    let suppressClickUntil = 0;

    function videoFromEvent(event) {
        return event.composedPath().find(
            (target) => target instanceof HTMLVideoElement && target.classList.contains("result__video")
        );
    }

    function startGesture(event, input, x, y) {
        const video = videoFromEvent(event);
        const swiper = video?.closest(".result__slider")?.swiper;
        if (!swiper || (input === "touch" && event.touches.length !== 1)) return;

        gesture = {
            input,
            swiper,
            startX: x,
            startY: y,
            isHorizontal: false,
            wasMovable: swiper.allowTouchMove
        };
        swiper.allowTouchMove = false;
    }

    function moveGesture(event, input, x, y) {
        if (!gesture || gesture.input !== input) return;

        const deltaX = x - gesture.startX;
        const deltaY = y - gesture.startY;
        if (!gesture.isHorizontal && Math.abs(deltaX) > 12 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
            gesture.isHorizontal = true;
        }

        if (gesture.isHorizontal) {
            event.preventDefault();
            event.stopPropagation();
        }
    }

    function endGesture(input) {
        if (!gesture || gesture.input !== input) return;

        const current = gesture;
        gesture = null;
        current.swiper.allowTouchMove = current.wasMovable;

        if (current.isHorizontal) {
            suppressClickUntil = Date.now() + 500;
            if (current.startX > current.lastX) current.swiper.slideNext();
            else current.swiper.slidePrev();
        }
    }

    document.addEventListener("touchstart", (event) => {
        const touch = event.touches[0];
        if (touch) startGesture(event, "touch", touch.clientX, touch.clientY);
    }, { capture: true, passive: true });

    document.addEventListener("touchmove", (event) => {
        const touch = event.touches[0];
        if (!touch || !gesture || gesture.input !== "touch") return;
        gesture.lastX = touch.clientX;
        moveGesture(event, "touch", touch.clientX, touch.clientY);
    }, { capture: true, passive: false });

    document.addEventListener("touchend", () => endGesture("touch"), true);
    document.addEventListener("touchcancel", () => endGesture("touch"), true);

    document.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse") {
            startGesture(event, "mouse", event.clientX, event.clientY);
        }
    }, true);

    document.addEventListener("pointermove", (event) => {
        if (gesture?.input !== "mouse") return;
        gesture.lastX = event.clientX;
        moveGesture(event, "mouse", event.clientX, event.clientY);
    }, { capture: true, passive: false });

    document.addEventListener("pointerup", () => endGesture("mouse"), true);
    document.addEventListener("pointercancel", () => endGesture("mouse"), true);

    document.addEventListener("click", (event) => {
        if (Date.now() < suppressClickUntil && videoFromEvent(event)) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    }, true);
})();
