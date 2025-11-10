import { useEffect, useRef } from 'react';
import { Application, Container, Graphics } from 'pixi.js';

const PARALLAX_SPEED = 0.02;

export function NightCycleBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<Application | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const app = new Application({
      backgroundAlpha: 0,
      resizeTo: container,
      antialias: true,
    });

    container.appendChild(app.view as unknown as Node);
    appRef.current = app;

    const starLayer = new Container();
    app.stage.addChild(starLayer);

    for (let i = 0; i < 120; i += 1) {
      const star = new Graphics();
      star.beginFill(0xffffff, Math.random());
      const size = Math.random() * 2;
      star.drawCircle(0, 0, size);
      star.endFill();
      star.x = Math.random() * app.screen.width;
      star.y = Math.random() * app.screen.height;
      starLayer.addChild(star);
    }

    let frame = 0;
    app.ticker.add(() => {
      frame += 1;
      starLayer.children.forEach((child, index) => {
        child.y += Math.sin(frame * PARALLAX_SPEED + index) * 0.05;
      });
    });

    return () => {
      app.destroy(true, true);
      appRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none absolute inset-0 opacity-60" />;
}
