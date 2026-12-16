import React, { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { useProjectileStore } from './ProjectileSimStore';
import { useOneDStore } from './OneDSimStore';

const LinearMMatter = () => {
    const sceneRef = useRef(null);
    const engineRef = useRef(null);
    const runnerRef = useRef(null);
    const renderRef = useRef(null);
    const ballRef = useRef(null);
    const elevationRef = useRef(null);
    const [zoom, setZoom] = useState(1);

    const isRunning = useRef(false);
    const [simStopped, setSimStopped] = useState(true);
    const isProj = useRef(true);

    const collisionSim = () => console.log("ggez");

    useEffect(() => {
        window.addEventListener("LinearMCanvas", LinearMCanvasHS);

        window.addEventListener("fromForceBtn", otherHide);
        window.addEventListener("fromKinBtn", otherHide);
        window.addEventListener("fromWEPBtn", otherHide);

        window.addEventListener("startEndSimCollision", collisionSim);

        window.addEventListener("openCanvasLM", LinearMCanvasHS);

        window.addEventListener("closeCanvasLM", () => {
            otherHide();
            canvasCover.current = false;
        });
        window.addEventListener("coverCanvasLM", () => {
            canvasCover.current = true;
        });
        window.addEventListener("coverDownCanvasLM", () => {
            canvasCover.current = false;
            LinearMCanvasHS();
        });
        return () => {
            window.removeEventListener("LinearMCanvas", LinearMCanvasHS);
            window.removeEventListener("fromForceBtn", otherHide);
            window.removeEventListener("fromKinBtn", otherHide);
            window.removeEventListener("fromWEPBtn", otherHide);
            window.removeEventListener("startEndSimCollision", collisionSim);
            window.removeEventListener("openCanvasLM", LinearMCanvasHS);
            window.removeEventListener("closeCanvasLM", () => {
                otherHide();
                canvasCover.current = false;
            });
            window.removeEventListener("coverCanvasLM", () => {
                canvasCover.current = true;
            });
            window.removeEventListener("coverDownCanvasLM", () => {
                canvasCover.current = false;
                LinearMCanvasHS();
            });
        }
    }, []);

    const canvasWidth = window.innerWidth * 0.6;
    const canvasHeight = window.innerHeight * 0.5;
    const [cw, setCw] = useState(typeof window !== 'undefined' ? window.innerWidth * 0.6 : 0);
    const [ch, setCh] = useState(typeof window !== 'undefined' ? window.innerHeight * 0.5 : 0);
    useEffect(() => {
        function handleResize() {
            setCw(window.innerWidth * 0.6);
            setCh(window.innerHeight * 0.5);
        }
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    useEffect(() => {
        const {Engine, Render, Runner, Bodies, Composite} = Matter;
        const engine = Engine.create();
        engineRef.current = engine;

        const render = Render.create({
            element: sceneRef.current,
            engine: engine,
            options: {
                width: 1100,
                height: 500,
                wireframes: false,
                background: 'rgb(70, 44, 125)',
            },
        });
        renderRef.current = render;

        window.addEventListener('resize', () => {
            const newCanvasWidth = window.innerWidth * 0.6;
            const newCanvasHeight = window.innerHeight * 0.5;
            render.options.width = newCanvasWidth;
            render.options.height = newCanvasHeight;
            render.bounds.max.x = newCanvasWidth;
            render.bounds.max.y = newCanvasHeight;
            render.canvas.width = newCanvasWidth;
            render.canvas.height = newCanvasHeight;
            Matter.Render.setSize(render, newCanvasWidth, newCanvasHeight);
            Matter.Render.lookAt(render, {
                min: { x: 0, y: 0 },
                max: { x: 1250 * zoom, y: 400 / Math.pow(zoom, 2) }
            });
        });
        Matter.Render.setSize(render, canvasWidth, canvasHeight);
        Matter.Render.lookAt(render, {
            min: {x: 0, y: 0},
            max: {x: 125 * zoom, y: 400 / Math.pow(zoom, 2)}
        });
        const runner = Runner.create();
        runnerRef.current = runner;

        const ball1 = Bodies.circle(900, 200, 50);
        const ball2 = Bodies.circle(150, 200, 50);
        const floor = Bodies.rectangle(550, 490, 1200, 50, {isStatic: true});

        Composite.add(engine.world, [ball1, ball2, floor]);
        
        Runner.run(runner,engine);
        Render.run(render);

        return () => {
            Runner.stop(runner);
            Render.stop(render);
            Composite.clear(engine.world, false);
            Engine.clear(engine);
            render.canvas.remove();
            render.textures = {};
        }
    }, []);

    const canvasHidden = useRef(true);
    const canvasCover = useRef(false);
    const LinearMCanvasHS = () => {
        if(canvasHidden.current){
            canvasHidden.current = false;
        }
        setCanvasDisplay(canvasHidden.current);
    };

    const otherHide = () => {
        if(!canvasHidden.current){
            canvasHidden.current = true;
        }
        setCanvasDisplay(canvasHidden.current);
    };

    const [isHidden, setCanvasDisplay] = useState(true);
    const canvasStyle = {
        display: isHidden ? "none" : "flex",
        justifyContent: "center",
        justifySelf: "center",
        position: "absolute",
        top: "8vh",
    }
    
    return(
        <div className="physCanvas" style={canvasStyle}>
            <div ref={sceneRef}/>
        </div>
    );
}

export default LinearMMatter;