/**
 * Спільні SVG-хелпери для візуалізаторів Секції 04 (Tech Lab)
 */

export function getSvgCoords(svg, evt) {
    const pt = svg.createSVGPoint();
    pt.x = evt.clientX;
    pt.y = evt.clientY;
    const cursorPt = pt.matrixTransform(svg.getScreenCTM().inverse());
    return { x: cursorPt.x, y: cursorPt.y };
}

export function renderSvgGrid(w, h) {
    let lines = '';
    for (let x = 40; x < w; x += 40) {
        lines += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="var(--color-border)" stroke-width="1" />`;
    }
    for (let y = 30; y < h; y += 30) {
        lines += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="var(--color-border)" stroke-width="1" />`;
    }
    return lines;
}
