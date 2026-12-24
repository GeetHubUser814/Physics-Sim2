import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import 'katex/dist/katex.min.css';

function LM_MomentumD(){
    const [dimensions, setDimensions] = useState({ width: window.innerWidth * 0.7, height: window.innerHeight * 0.5 })
    useEffect(() => {
        window.addEventListener('resize', () => {
            setDimensions({
                width: window.innerWidth * 0.7,
                height: window.innerHeight * 0.5
            });
        });
    }, []);
    function latex(at, tex, color) {
        return (
            <LaTeX
                at={at}
                tex={tex}
                color={color}
            />
        );
    }
    function repeatGraphDash(inputObj) {
        return (
            <div className="graphModContainer">
                {Object.entries(inputObj).map(([key1, o1]) => (
                    Object.entries(o1).map(([key2, o2]) => (
                        ((key1 === "form") ? (
                            <form className="graphMod" key={key2}>
                                <label>
                                    {o2.name}: {o2.value}<span style={{fontSize: '1.55vh'}}>{o2.unit}</span>
                                </label>
                                <input
                                    type="range"
                                    name={key2}
                                    min={o2.min}
                                    max={o2.max}
                                    onChange={handleInputChange}
                                    value={o2.value}
                                    step={o2.step}
                                />
                            </form>
                        ) : (key1 === "display") ? (
                            <div className="FBD-info-sub FBD-info-normal" key={key2}>{o2.name}: {o2.value.toFixed(1)}<span style={{fontSize: '1.8vh'}}>{o2.unit}</span></div>
                        ) : null)
                    ))
                ))}
            </div>
        );
    }
    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setFormInfo((prev) => ({
            ...prev,
            [name]: {
                ...prev[name],
                value: value,
            }
        }))
    }
    const leftCenterX = -15;
    const rightCenterX = 15;
    const diagraminfo = {
        mass: {
            center: [leftCenterX, 0],
            rad: 1,
        },
        massFinal: {
            center: [rightCenterX, 0],
            rad: 1,
        }
    }
    const mass = diagraminfo.mass;
    const massFinal = diagraminfo.massFinal;
    const [formInfo, setFormInfo] = useState({
        force: {name: <span>force</span>, value: 50,min: 1, max: 100, step: 1, unit: <Mather math="\text{ N}"/>},
        forceAngle: {name: <span>angle of the force from +x axis</span>, value: 45, min: 0, max: 360, step: 1, unit: <Mather math="^\circ"/>},
        mass: {name: <span>mass</span>, value: 5, min: 1, max: 20, step: 0.1, unit: <Mather math="\text{ kg}"/>},
        time: {name: <span>time</span>, value: 10, min: 1, max: 60, step: 1, unit: <Mather math="\text{ s}"/>},
    });
    const forceAngleRads = formInfo.forceAngle.value * Math.PI / 180;
    const cos = Math.cos(forceAngleRads);
    const sin = Math.sin(forceAngleRads);
    const displayInfo = {
        impulse: {name: <span>impulse</span>, value: formInfo.force.value * formInfo.time.value, unit: <Mather math="\text{ kg·m/s}"/>},
        vX: {name: <span>final horizontal component of velocity</span>, value: formInfo.force.value * formInfo.time.value / formInfo.mass.value * cos, unit: <Mather math="\text{ m/s}"/>},
        vY: {name: <span>final vertical component of velocity</span>, value: formInfo.force.value * formInfo.time.value / formInfo.mass.value * sin, unit: <Mather math="\text{ m/s}"/>},
        speed: {name: <span> final speed</span>, value: formInfo.force.value * formInfo.time.value / formInfo.mass.value, unit: <Mather math="\text{ m/s}"/>},
        acceleration: {name: <span>acceleration</span>, value: formInfo.force.value / formInfo.mass.value, unit: <Mather math="\text{ m/s}^2"/>}
    }
    const dashInfo = {
        form: formInfo,
        display: displayInfo,
    }
    const force = Number(formInfo.force.value) / 10;
    const forceVec = {
        tail: [leftCenterX, 0],
        tip: [leftCenterX + force * cos, force * sin],
    }
    const velocityVec = {
        tail: [rightCenterX, 0],
        tip: [rightCenterX + force * cos, force * sin],
    };
    return(
        <div>
            <div className="FBD-container">
                <Mafs viewBox={{x: [-10, 10], y: [-12, 12]}} pan={false} zoom={false} width={dimensions.width} height={dimensions.height}>
                    <Line.Segment
                        point1={[0, -9]}
                        point2={[0, 100]}
                        style="dashed"
                        color="gray"
                    />
                    <Text x={-31} y={11} size={25}>Before...</Text>
                    <Text x={4} y={11} size={25}>After...</Text>
                    {latex(
                        [-2, -11],
                        `t=${formInfo.time.value}s`
                    )} 
                    
                    <Vector
                        tail={[0.5, -11]}
                        tip={[3.5, -11]}
                    />
                    {/* before */}
                    <Circle
                        center={mass.center}
                        radius={mass.rad}
                    />
                    <Vector
                        tail={forceVec.tail}
                        tip={forceVec.tip}
                    />

                    <Vector
                        tail={[leftCenterX, 0]}
                        tip={[forceVec.tip[0], 0]}
                        style="dashed"
                        color="gray"
                    />
                    <Vector
                        tail={[leftCenterX, 0]}
                        tip={[leftCenterX, forceVec.tip[1]]}
                        style="dashed"
                        color="gray"
                    />
                    {latex(
                        [leftCenterX + (force + 1) * cos, 0],
                        "F_x",
                        "gray"
                    )}
                    {latex(
                        [leftCenterX, (force + 1) * sin],
                        "F_y",
                        "gray"
                    )}

                    {latex(
                        [mass.center[0] + 4, mass.center[1] - 2],
                        `m=${formInfo.mass.value}kg`
                    )}
                    {latex(
                        [mass.center[0] + (mass.rad + force + 1) * cos, mass.center[1] + (mass.rad + force + 1) * sin],
                        `F=${force * 10}N`
                    )}
                    {/* before */}
                    {/* after */}
                    <Circle
                        center={massFinal.center}
                        radius={massFinal.rad}
                    />
                    <Vector
                        tail={velocityVec.tail}
                        tip={velocityVec.tip}
                    />

                    <Vector
                        tail={[rightCenterX, 0]}
                        tip={[velocityVec.tip[0], 0]}
                        style="dashed"
                        color="gray"
                    />
                    <Vector
                        tail={[rightCenterX, 0]}
                        tip={[rightCenterX, velocityVec.tip[1]]}
                        style="dashed"
                        color="gray"
                    />
                    {latex(
                        [rightCenterX + (force + 1) * cos, 0],
                        "v_x",
                        "gray"
                    )}
                    {latex(
                        [rightCenterX, (force + 1) * sin],
                        "v_y",
                        "gray"
                    )}

                    {latex(
                        [massFinal.center[0] + 4, massFinal.center[1] - 2],
                        `m=${formInfo.mass.value}kg`
                    )}
                    {latex(
                        [massFinal.center[0] + (massFinal.rad + force + 1) * cos, massFinal.center[1] + (massFinal.rad + force + 1) * sin],
                        `v=${displayInfo.speed.value.toFixed(1)}m/s`
                    )}
                    {/* after */}

                </Mafs>
            </div>
            <div className="FBD-info">
                <div className="FBD-info-given">given: object starts at rest</div>
                {repeatGraphDash(dashInfo)}
            </div>
        </div>
    );
}

export default LM_MomentumD