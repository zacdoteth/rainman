
import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';

declare const Matter: any;

export interface PhysicsStageHandle {
  drop: (type: 'yes' | 'no', size: number) => void;
}

export const PhysicsStage = forwardRef<PhysicsStageHandle>((props, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<any>(null);
  const renderRef = useRef<any>(null);

  useImperativeHandle(ref, () => ({
    drop: (type, betSize) => {
      if (!engineRef.current) return;
      
      const { world } = engineRef.current;
      const width = containerRef.current?.clientWidth || 400;
      const tubeWidth = width * 0.18; // Ultra narrow
      const spacing = width * 0.35; // Far apart
      const leftTubeX = (width / 2) - (tubeWidth / 2) - (spacing / 2);
      const rightTubeX = (width / 2) + (tubeWidth / 2) + (spacing / 2);
      
      const x = type === 'yes' ? leftTubeX : rightTubeX;
      
      const radius = 8 + (betSize / 1000) * 22;
      
      const options = {
        restitution: 0.01, 
        friction: 0.8,
        frictionStatic: 1.0,
        density: 0.15, 
        render: {
          fillStyle: type === 'yes' ? '#00F0FF' : '#FF0055',
          strokeStyle: '#ffffff',
          lineWidth: 2,
        }
      };

      let body;
      if (type === 'yes') {
        body = Matter.Bodies.polygon(x, -100, 6, radius, options);
      } else {
        body = Matter.Bodies.circle(x, -100, radius, options);
      }

      Matter.Composite.add(world, body);
    }
  }));

  useEffect(() => {
    if (!containerRef.current) return;

    const { Engine, Render, Runner, Bodies, Composite } = Matter;

    const engine = Engine.create({
        enableSleeping: true,
        constraintIterations: 8, 
        positionIterations: 14, 
        velocityIterations: 14
    });
    engineRef.current = engine;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const render = Render.create({
      element: containerRef.current,
      engine: engine,
      options: {
        width,
        height,
        wireframes: false,
        background: 'transparent',
        pixelRatio: window.devicePixelRatio,
      }
    });
    renderRef.current = render;

    const tubeWidth = width * 0.18; // Much narrower to force stacking
    const spacing = width * 0.35;
    const leftTubeX = (width / 2) - (tubeWidth / 2) - (spacing / 2);
    const rightTubeX = (width / 2) + (tubeWidth / 2) + (spacing / 2);
    const tubeBase = height - 10;

    const invisibleWall = { 
        isStatic: true, 
        render: { visible: false } 
    };

    const ground = Bodies.rectangle(width / 2, height + 40, width, 100, invisibleWall);
    
    // Physical columns
    const l_left = Bodies.rectangle(leftTubeX - tubeWidth / 2 - 2, height / 2, 4, height * 2, invisibleWall);
    const l_right = Bodies.rectangle(leftTubeX + tubeWidth / 2 + 2, height / 2, 4, height * 2, invisibleWall);
    const l_bottom = Bodies.rectangle(leftTubeX, tubeBase + 5, tubeWidth + 10, 10, invisibleWall);

    const r_left = Bodies.rectangle(rightTubeX - tubeWidth / 2 - 2, height / 2, 4, height * 2, invisibleWall);
    const r_right = Bodies.rectangle(rightTubeX + tubeWidth / 2 + 2, height / 2, 4, height * 2, invisibleWall);
    const r_bottom = Bodies.rectangle(rightTubeX, tubeBase + 5, tubeWidth + 10, 10, invisibleWall);

    // Visual glass columns - more pronounced to give structure
    const glassStyle = { 
        fillStyle: 'rgba(255,255,255,0.01)', 
        strokeStyle: 'rgba(255,255,255,0.1)', 
        lineWidth: 1
    };
    const visualLeft = Bodies.rectangle(leftTubeX, height / 2, tubeWidth, height, { isStatic: true, isSensor: true, render: glassStyle });
    const visualRight = Bodies.rectangle(rightTubeX, height / 2, tubeWidth, height, { isStatic: true, isSensor: true, render: glassStyle });

    Composite.add(engine.world, [ground, l_left, l_right, l_bottom, r_left, r_right, r_bottom, visualLeft, visualRight]);

    // High Density Population - 5x more particles to fill tubes vertically
    const populate = () => {
        const items = [];
        // Yes: 150 particles
        for(let i=0; i<150; i++) {
            items.push(Bodies.polygon(
                leftTubeX + (Math.random()-0.5)*tubeWidth*0.8, 
                -Math.random()*2000, 
                6, 4 + Math.random()*5, 
                { restitution: 0, friction: 0.9, render: { fillStyle: '#00F0FF' } }
            ));
        }
        // No: 500 particles
        for(let i=0; i<500; i++) {
            items.push(Bodies.circle(
                rightTubeX + (Math.random()-0.5)*tubeWidth*0.8, 
                -Math.random()*4000, 
                4 + Math.random()*4, 
                { restitution: 0, friction: 0.9, render: { fillStyle: '#FF0055' } }
            ));
        }
        Composite.add(engine.world, items);
    };
    populate();

    // Whale Watch: Drop massive glowing block every 5s
    const whaleInterval = setInterval(() => {
        const whale = Bodies.circle(rightTubeX, -100, 32, {
            restitution: 0.05,
            friction: 0.8,
            density: 0.05,
            render: {
                fillStyle: '#FF0055',
                strokeStyle: '#ffffff',
                lineWidth: 5
            }
        });
        Composite.add(engine.world, whale);
    }, 5000);

    const runner = Runner.create();
    Runner.run(runner, engine);
    Render.run(render);

    const handleResize = () => {
        if (!containerRef.current || !renderRef.current) return;
        renderRef.current.canvas.width = containerRef.current.clientWidth;
        renderRef.current.canvas.height = containerRef.current.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearInterval(whaleInterval);
      Render.stop(render);
      Engine.clear(engine);
      render.canvas.remove();
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full relative" />;
});
