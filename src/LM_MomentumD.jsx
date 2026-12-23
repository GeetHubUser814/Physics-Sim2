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
                {Object.entries(inputObj).map(([key, obj]) => (
                    ((obj.type === "form") ? (
                        <form className="graphMod" key={key}>
                            <label>
                                {obj.name}: {obj.value}
                            </label>
                            <input
                                type="range"
                                name={key}
                                min={obj.min}
                                max={obj.max}
                                onChange={handleInputChange}
                                value={obj.value}
                                step={obj.step}
                            />
                        </form>
                    ) : (obj.type === "value") ? (
                        <div className="FBD-info-sub FBD-info-normal" key={key}>{obj.name}: {obj.value.toFixed(1)}</div>
                    ) : null)
                ))}
            </div>
        );
    }
    const handleInputChange = (e) => {
        const {name, value} = e.target;
        setFormInfo((prev) => {
            const updated = {
                ...prev,
                [name]: {
                    ...prev[name],
                    value: Number(value),
                }
            }
            console.log(Math.cos(updated.forceAngle * Math.PI / 180))
            return{
                ...updated,
                impulse: {
                    ...updated.impulse,
                    value: updated.force.value * updated.time.value,
                },
                speed: {
                    ...updated.speed,
                    value: updated.force.value * updated.time.value / updated.mass.value,
                },
                vX: {
                    ...updated.vX,
                    value: updated.force.value * updated.time.value / updated.mass.value * Math.cos(updated.forceAngle.value * Math.PI / 180),
                },
                vY: {
                    ...updated.vY,
                    value: updated.force.value * updated.time.value / updated.mass.value * Math.sin(updated.forceAngle.value * Math.PI / 180),
                }
            };
        })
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
        force: {type: "form", name: <span>force<Mather math="\left( N \right)"/></span>, value: 20, min: 1, max: 100, step: 1,},
        forceAngle: {type: "form", name: <span>angle of the force from +x axis<Mather math="\left( deg \right)"/></span>, value: 45, min: 0, max: 360, step: 1,},
        mass: {type: "form", name: <span>mass<Mather math="\left( kg \right)"/></span>, value: 5, min: 1, max: 20, step: 0.1,},
        time: {type: "form", name: <span>time<Mather math="\left( s \right)"/></span>, value: 10, min: 1, max: 60, step: 1,},
        impulse: {type: "value", name: <span>impulse<Mather math="\left( kg \frac{m}{s} \right)"/></span>, value: 10},
        vX: {type: "value", name: <span>final horizontal component of velocity<Mather math="\left( m/s \right)"/></span>, value: 28.3,},
        vY: {type: "value", name: <span>final vertical component of velocity<Mather math="\left( m/s \right)"/></span>, value: 28.3,},
        speed: {type: "value", name: <span> final speed<Mather math="\left( m/s \right)"/></span>, value: 40,},
    });
    const force = Number(formInfo.force.value) / 10;
    const forceAngleRads = formInfo.forceAngle.value * Math.PI / 180;
    const cos = Math.cos(forceAngleRads);
    const sin = Math.sin(forceAngleRads);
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
                    />
                    {latex([-32, 11], "before")}
                    {latex([4, 11], "after")}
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
                        `v=${formInfo.speed.value}m/s`
                    )}
                    {/* after */}

                </Mafs>
            </div>
            <div className="FBD-info">
                <div className="FBD-info-given">given: object starts at rest</div>
                {repeatGraphDash(formInfo)}
            </div>
        </div>
    );
}

export default LM_MomentumD