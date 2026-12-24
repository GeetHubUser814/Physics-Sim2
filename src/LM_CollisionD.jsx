import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import 'katex/dist/katex.min.css';
import { fontMap } from "katex/src/buildCommon.js";
import { create } from "zustand";

function LM_CollisionD(){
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
    function createRectangle(center, width, height) {
        const points = [
            [center[0] - width / 2, center[1] + height / 2],
            [center[0] + width / 2, center[1] + height / 2],
            [center[0] + width / 2, center[1] - height / 2],
            [center[0] - width / 2, center[1] - height / 2]
        ];
        return {center: center, w: width, h: height, pts: points};
    }
    function repeatGraphDash(inputObj) {
        return (
            <div className="graphModContainer">
                {Object.entries(inputObj).map(([key1, o1]) => (
                    Object.entries(o1).map(([key2, o2]) => (
                        ((key1 === "form") ? (
                            <form className="graphMod graphModPacked" key={key2}>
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
                value: Number(value),
            }
        }))
    }
    const [formInfo, setFormInfo] = useState({
        m1: {name: <span>mass 1</span>, value: 5, min: 1, max: 20, step: 1, unit: <Mather math="\text{ kg}"/>},
        m2: {name: <span>mass 2</span>, value: 10, min: 1, max: 20, step: 1, unit: <Mather math="\text{ kg}"/>},
        v1: {name: <span>velocity(i) of mass 1</span>, value: 10, min: -20, max: 20, step: 1, unit: <Mather math="\text{ m/s}"/>},
        v2: {name: <span>velocity(i) of mass 2</span>, value: -8, min: -20, max: 20, step: 1, unit: <Mather math="\text{ m/s}"/>},
        loss: {name: <span>percent of max kinetic energy lost</span>, value: 0, min: 0, max: 100, step: 1, unit: <Mather math=" \%"/>},
        time: {name: <span>time of collision</span>, value: 0.25, min: 0.05, max: 0.5, step: 0.01, unit: <Mather math="\text{ s}"/>},
    })
    const m1 = formInfo.m1.value;
    const m2 = formInfo.m2.value;
    const v1 = formInfo.v1.value;
    const v2 = formInfo.v2.value;
    const left = 1 - formInfo.loss.value / 100;
    const time = formInfo.time.value

    const relNum = (v1 - v2) * Math.sqrt(left);
    const pI = m1 * v1 + m2 * v2;
    const sumMass = m1 + m2;
    const v1f = (pI - m2 * relNum) / sumMass;
    const v2f = (pI + m1 * relNum) / sumMass;
    const kI = 0.5 * m1 * v1 ** 2 + 0.5 * m2 * v2 ** 2;
    const kF = 0.5 * m1 * v1f ** 2 + 0.5 * m2 * v2f ** 2;
    const collisionHappens = (v1 - v2) > 0;
    const force = Math.abs(m1 * (v1f - v1) / time);

    const displayInfo = {
        p: {name: <span>momentum of the system</span>, value: pI, unit: <Mather math="\text{ kg·m/s}"/>},
        impulse1: {name: <span>impulse of mass 1</span>, value: m1 * (v1f - v1), unit: <Mather math="\text{ kg·m/s}"/>},
        impulse2: {name: <span>impulse of mass 2</span>, value: m2 * (v2f - v2), unit: <Mather math="\text{ kg·m/s}"/>},
        kI: {name: <span>kinetic energy(i) of the system</span>, value: kI, unit: <Mather math="\text{ J}"/>},
        kF: {name: <span>kinetic energy(f) of the system</span>, value: kF, unit: <Mather math="\text{ J}"/>},
        force: {name: <span>magnitude of force on eachother during collision</span>, value: force, unit: <Mather math="\text{ N}"/>},
    };
    const dashInfo = {
        form: formInfo,
        display: displayInfo,
    };
    //diagram info
    const midLineY = 0;
    const massW = 4;
    const massH = 3;
    const centers = {
        m1i: [-15, 6],
        m2i: [15, 6],
        m1f: [(left === 0 ? 0 - massW / 2 : -15), -6],
        m2f: [(left === 0 ? 0 + massW / 2 : 15), -6],
    };
    const masses = {
        m1i: {
            rectangle: createRectangle(centers.m1i, massW, massH),
            v: {
                tail: [centers.m1i[0], centers.m1i[1]],
                tip: [centers.m1i[0] + v1, centers.m1i[1]],
            },
            mass: m1,
            speed: v1,
            name: "m1",
        },
        m2i: {
            rectangle: createRectangle(centers.m2i, massW, massH),
            v: {
                tail: [centers.m2i[0], centers.m2i[1]],
                tip: [centers.m2i[0] + v2, centers.m2i[1]],
            },
            mass: m2,
            speed: v2,
            name: "m2",
        },
        m1f: {
            rectangle: createRectangle(centers.m1f, massW, massH),
            v: {
                tail: [centers.m1f[0], centers.m1f[1]],
                tip: [centers.m1f[0] + v1f, centers.m1f[1]],
            },
            mass: m1,
            speed: v1f,
            name: "m1",
        },
        m2f: {
            rectangle: createRectangle(centers.m2f, massW, massH),
            v: {
                tail: [centers.m2f[0], centers.m2f[1]],
                tip: [centers.m2f[0] + v2f, centers.m2f[1]],
            },
            mass: m2,
            speed: v2f,
            name: "m2",
        }
    };
    return(
        <div>
            <div className="FBD-container">
                <Mafs viewBox={{x: [-10, 10], y: [-12, 12]}} pan={false} zoom={false} width={dimensions.width} height={dimensions.height}>
                    {(collisionHappens) ? (
                        <React.Fragment>
                            <Text x={-31} y={11} size={25}>
                                Before...
                            </Text>
                            <Text x={-31} y={-1.5} size={25}>
                                After...
                            </Text>
                            <Line.Segment point1={[-100, midLineY]} point2={[100, midLineY]} color="gray" style="dashed"/>
                            {Object.entries(masses).map(([key, obj]) => (
                                <React.Fragment key={key}>
                                    <Polygon
                                        points={obj.rectangle.pts}
                                    />
                                    <Vector
                                        tail={obj.v.tail}
                                        tip={obj.v.tip}
                                    />
                                    {latex([obj.rectangle.center[0], obj.rectangle.center[1] - 3], `${obj.name} = ${obj.mass}kg`)}
                                    {latex([(obj.v.tail[0] + obj.v.tip[0]) / 2, obj.v.tip[1] + 2.2], `v = ${obj.speed.toFixed(1)} m/s`)}
                                </React.Fragment>
                            ))}
                        </React.Fragment>
                    ) : (
                        <React.Fragment>
                            <Text
                                x={0}
                                y={0}
                                size={100}
                            >
                                NO COLLISION!
                            </Text>
                        </React.Fragment>
                    )}
                </Mafs>
            </div>
            <div className="FBD-info">
                <div className="FBD-info-given">given: no external forces/momentum is conserved</div>
                {repeatGraphDash(dashInfo)}
            </div>
        </div>
    );
}

export default LM_CollisionD