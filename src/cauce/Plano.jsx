import { useEffect, useRef } from 'react';
import s from './Cauce.module.css';
export default function Plano({ paradas, ciudad, barrio, activa, onSelect }) {
    const ref = useRef(null);
    const puntos = paradas.map(p => p.x + ',' + p.y).join(';');
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas)
            return;
        const draw = () => {
            const ctx = canvas.getContext('2d');
            if (!ctx)
                return;
            const w = canvas.clientWidth, h = canvas.clientHeight;
            const scale = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(w * scale);
            canvas.height = Math.round(h * scale);
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            ctx.fillStyle = '#e8e8ce';
            ctx.fillRect(0, 0, w, h);
            ctx.save();
            ctx.translate(w * .5, h * .5);
            ctx.rotate(ciudad === 'oaxaca' ? -.24 : .19);
            const pasoX = w / 10, pasoY = h / 9;
            for (let i = -9; i <= 9; i++) {
                for (let j = -10; j <= 10; j++) {
                    const x = i * pasoX, y = j * pasoY;
                    const block = Math.abs(i * 43 + j * 17 + (ciudad === 'oaxaca' ? 9 : 3));
                    ctx.fillStyle = ['#cad1ba', '#d4d7bd', '#d8d9c0', '#bdceba', '#cbd0b8'][block % 5];
                    ctx.fillRect(x + 2, y + 2, pasoX - 4, pasoY - 4);
                    ctx.strokeStyle = '#bcc4ae';
                    ctx.lineWidth = .7;
                    ctx.strokeRect(x + 4, y + 4, pasoX - 8, pasoY - 8);
                    if (block % 3 !== 0) {
                        ctx.strokeRect(x + pasoX * .4, y + 4, pasoX * .5, pasoY * .42);
                    }
                    else {
                        ctx.fillStyle = '#aebfa5';
                        ctx.fillRect(x + 6, y + 6, pasoX * .43, pasoY * .65);
                    }
                }
            }
            ctx.restore();
            const pairs = puntos.split(';').map(pair => pair.split(',').map(Number));
            const coordinates = pairs.map(([x, y]) => [w * x / 100, h * y / 100]);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            function route() {
                if (!ctx)
                    return;
                ctx.beginPath();
                ctx.moveTo(coordinates[0][0], coordinates[0][1]);
                for (let i = 1; i < coordinates.length; i++) {
                    const [x, y] = coordinates[i], [px, py] = coordinates[i - 1];
                    ctx.lineTo(px + (x - px) * .3, py + (y - py) * .08);
                    ctx.lineTo(px + (x - px) * .7, py + (y - py) * .92);
                    ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
            ctx.strokeStyle = '#fffbe9';
            ctx.lineWidth = 10;
            route();
            ctx.strokeStyle = '#c9431f';
            ctx.lineWidth = 5;
            route();
        };
        draw();
        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', draw);
            return () => window.removeEventListener('resize', draw);
        }
        const observer = new ResizeObserver(draw);
        observer.observe(canvas);
        return () => observer.disconnect();
    }, [ciudad, puntos]);
    return <div className={s.map} role="group" aria-label={'Plano esquemático de ' + barrio}>
    <canvas ref={ref} aria-hidden="true"/>
    <span className={s.north} aria-hidden="true">N<i /></span>
    {paradas.map((p, i) => <button type="button" className={s.pin} key={p.nombre} style={{ left: p.x + '%', top: p.y + '%' }} aria-label={'Parada ' + (i + 1) + ', ' + p.nombre} aria-pressed={activa === i} onClick={() => onSelect(i)}>{i + 1}</button>)}
    <span className={s.scale}>Plano esquemático · Sin escala</span>
  </div>;
}
