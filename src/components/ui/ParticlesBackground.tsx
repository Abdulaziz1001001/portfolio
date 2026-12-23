import { useEffect, useRef } from 'react';

type Particle = {
  x: number; y: number; vx: number; vy: number;
  radius: number; opacity: number; phase: number;
};

/**
 * The original portfolio's signature amber particle constellation:
 * drifting dots, nearby links, a warm luminous field and mouse-linked lines.
 * Drawn locally rather than loading the previous CDN script.
 */
export default function ParticlesBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, active: false };
    let width = 0, height = 0, particles: Particle[] = [];
    let raf = 0, lastRender = 0, previousTime = 0;
    let smallScreen = false;
    let seed = 178521;
    const random = () => {
      // Deterministic initial composition: changes through motion, not reload flicker.
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    function makeParticle(x = random() * width, y = random() * height): Particle {
      const angle = random() * Math.PI * 2;
      const speed = 8 + random() * 19;
      return {
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: .65 + random() * 1.85, opacity: .21 + random() * .32,
        phase: random() * Math.PI * 2,
      };
    }

    function draw(time: number, delta: number) {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      const linkDistance = smallScreen ? 105 : 140;
      const linkSquared = linkDistance * linkDistance;
      for (const p of particles) {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        if (p.x < -15) p.x = width + 15;
        if (p.x > width + 15) p.x = -15;
        if (p.y < -15) p.y = height + 15;
        if (p.y > height + 15) p.y = -15;
      }
      // Amber connections match the original particles.js line-linked motif.
      context.lineWidth = .8;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const squared = dx * dx + dy * dy;
          if (squared > linkSquared) continue;
          const alpha = (1 - Math.sqrt(squared) / linkDistance) * .34;
          context.strokeStyle = `rgba(217, 119, 6, ${alpha})`;
          context.beginPath(); context.moveTo(a.x, a.y); context.lineTo(b.x, b.y); context.stroke();
        }
      }
      for (const p of particles) {
        const pulse = Math.sin(time * .00135 + p.phase) * .1;
        const radius = Math.max(.45, p.radius + Math.sin(time * .001 + p.phase) * .25);
        context.fillStyle = `rgba(245, 158, 11, ${Math.max(.1, p.opacity + pulse)})`;
        context.beginPath(); context.arc(p.x, p.y, radius, 0, Math.PI * 2); context.fill();
        if (p.radius > 1.65) {
          context.strokeStyle = `rgba(251, 191, 36, ${Math.max(.14, p.opacity * .58)})`;
          context.lineWidth = .5;
          context.stroke();
          context.lineWidth = .8;
        }
        if (pointer.active && !smallScreen && !reducedMotion.matches) {
          const distance = Math.hypot(pointer.x - p.x, pointer.y - p.y);
          if (distance < 180) {
            context.strokeStyle = `rgba(251, 191, 36, ${(1 - distance / 180) * .48})`;
            context.beginPath(); context.moveTo(pointer.x, pointer.y); context.lineTo(p.x, p.y); context.stroke();
          }
        }
      }
    }

    function animate(time: number) {
      if (document.hidden || reducedMotion.matches) { raf = 0; return; }
      const interval = smallScreen ? 1000 / 24 : 1000 / 30;
      if (time - lastRender >= interval) {
        const delta = previousTime ? Math.min((time - previousTime) / 1000, .085) : 0;
        draw(time, delta);
        lastRender = time;
        previousTime = time;
      }
      raf = window.requestAnimationFrame(animate);
    }

    function start() {
      if (raf || reducedMotion.matches || document.hidden) return;
      lastRender = 0; previousTime = 0;
      raf = window.requestAnimationFrame(animate);
    }
    function stop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    }

    function resize() {
      if (!canvas || !context) return;
      width = window.innerWidth; height = window.innerHeight;
      smallScreen = width < 700;
      const density = Math.max(.9, Math.min(window.devicePixelRatio || 1, 1.75));
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      context.setTransform(density, 0, 0, density, 0, 0);
      seed = 178521;
      const count = smallScreen
        ? Math.max(24, Math.min(42, Math.round(width * height / 10000)))
        : Math.max(48, Math.min(100, Math.round(width * height / 14500)));
      particles = Array.from({ length: count }, () => makeParticle());
      draw(0, 0);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true;
    }
    function onPointerLeave() { pointer.active = false; }
    function onClick(event: MouseEvent) {
      // Restore the playful original click response on empty background only.
      if (reducedMotion.matches || smallScreen || (event.target instanceof Element && event.target.closest('a,button,input,select,textarea,form,label'))) return;
      for (let i = 0; i < 3; i++) {
        particles.push(makeParticle(event.clientX + (random() - .5) * 24, event.clientY + (random() - .5) * 24));
      }
      const max = 110;
      if (particles.length > max) particles.splice(0, particles.length - max);
    }
    function onPreference() {
      if (reducedMotion.matches) { stop(); draw(0, 0); }
      else start();
    }
    function onVisibility() {
      if (document.hidden) { stop(); pointer.active = false; }
      else start();
    }

    resize();
    start();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    reducedMotion.addEventListener('change', onPreference);

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
      window.removeEventListener('blur', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMotion.removeEventListener('change', onPreference);
    };
  }, []);

  return <div className="particles-background" aria-hidden="true">
    <canvas ref={canvasRef} className="particle-canvas" />
    <div className="particle-grain" />
  </div>;
}
