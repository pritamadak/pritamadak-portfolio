// Universal JS for flickering grid effect
(() => {
    const flickeringGrid = document.querySelector(".flickering-grid");
    if (!flickeringGrid) return;

    // Configuration
    const perSquareSize = 2;
    const gridGap = 2;
    const speed = 0.3;
    const color = "#5B658E";
    const opacity = 0.5
    const step = perSquareSize + gridGap;

    // Canvas
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return () => {};

    // Set
    flickeringGrid.append(canvas);

    // State
    let cols, rows, squares;
    let frame = null;
    let lastTime = null;
    let visible = false;

    // Set reduced motion
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    // Function :: `draw()`
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = color;

        for (let col = 0; col < cols; col++) {
            for (let row = 0; row < rows; row++) {
                ctx.globalAlpha = squares[col * rows + row];
                ctx.fillRect(col * step, row * step, perSquareSize, perSquareSize);
            }
        }

        ctx.globalAlpha = 1;
    }

    // Resize canvas :: `resize()`
    function resize() {
        const width = flickeringGrid.clientWidth;
        const height = flickeringGrid.clientHeight;
        const dpr = devicePixelRatio || 1;

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // Calculate cols, rows, square & Draw()
        cols = Math.ceil(width / step);
        rows = Math.ceil(height / step);
        squares = Float32Array.from({ length: cols * rows }, () => Math.random() * opacity);
        draw();
    }

    // Animate grid :: `animate(params)`
    function animate(time) {
        const elapsed = lastTime === null ? 0 : (time - lastTime) / 1000;
        lastTime = time;

        const probability = speed * elapsed;
        let changed = false;

        for (let i = 0; i < squares.length; i++) {
            if (Math.random() < probability) {
                squares[i] = Math.random() * opacity;
                changed = true;
            }
        }

        if (changed) draw();
        frame = requestAnimationFrame(animate);
    }

    // Control animation :: `syncAnimation()`
    function syncAnimation() {
        if (visible && !document.hidden && !reducedMotion.matches && speed > 0) {
            frame ??= requestAnimationFrame(animate);
        } else {
            if (frame !== null) cancelAnimationFrame(frame);
            frame = null;
            lastTime = null;
        }
    }

    // Initialize
    resize();
    new ResizeObserver(resize).observe(flickeringGrid);
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncAnimation();
    }).observe(flickeringGrid);

    reducedMotion.addEventListener("change", syncAnimation);
    document.addEventListener("visibilitychange", syncAnimation);
})();