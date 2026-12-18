import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';

function LinearMCollision({ e, type }){
    const [dimensions, setDimensions] = useState({ width: window.innerWidth * 0.7, height: window.innerHeight * 0.5 })
    useEffect(() => {
        window.addEventListener('resize', () => {
            setDimensions({
                width: window.innerWidth * 0.7,
                height: window.innerHeight * 0.5
            });
        });
    }, [])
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
        return points;
    }

    //ADD PLACE WHERE THAT ATLEAST SHOWS THE KINETIC ENERGY LOSS / MOMENTUM OF TWO OBJECTS
    const massRad = 0.7;
    const leftMidX = -7.5;
    const rightMidX = 7.5;
    const floorY = -2;
    function createMass(p, m, v){
        return {pos: p, rad: massRad, mass: m, velocity: v,};
    }
    const horizontal = {
        before: {
            mass1: createMass([leftMidX - 4, floorY], 2, [3, 0]),
            mass2: createMass([leftMidX + 4, floorY], 4, [-2, 0]),
        },
        after: {
            mass1: createMass([rightMidX - 2, floorY], 2, [-2, 0]),
            mass2: createMass([rightMidX + 2, floorY], 4, [3, 0]),
        },
        hasFloor: true,
    };
    const pendulum = {
        before: {
            mass1: createMass([leftMidX - 4, floorY], 2, [3, 0]),
        },
        after: {
            mass1: createMass([rightMidX + 3.5, -1.5], 2, [0, 0]),
        },
        hasFloor: false,
    };
    const friction = {
        before: {
            mass1: createMass([leftMidX - 4, floorY], 2, [3, 0]),
            mass2: createMass([leftMidX + 4, floorY], 4, [-2, 0]),
        },
        after: {
            mass1: createMass([rightMidX - 2, floorY], 2, [-2, 0]),
            mass2: createMass([rightMidX + 4, floorY], 4, [0, 0]),
        },
        hasFloor: true,
    };
    const bounce = {
        before: {
            mass1: createMass([leftMidX, floorY + 3], 2, [0, -2]),
        },
        after: {
            mass1: createMass([rightMidX, floorY + 3], 2, [0, 2]),
        },
        hasFloor: true,
    };
    const explosion = {
        before: {
            mass1: createMass([leftMidX, floorY], 2, [0, 0]),
        },
        after: {
            mass1: createMass([rightMidX - 2, floorY], 1, [-2, 0]),
            mass2: createMass([rightMidX + 2, floorY], 1, [2, 0]),
        },
        hasFloor: true,
    };
    const collisions = {
        horizontal: horizontal,
        pendulum: pendulum,
        friction: friction,
        bounce: bounce,
        explosion: explosion,
    };
    const currentCollision = collisions[type];
    function collisionState(massObj){
        return(
            <React.Fragment>
                {Object.entries(massObj).map(([key, value]) => {
                    const theta = (value.velocity[0] === 0 ? (value.velocity[1] === 0 ? 0 : (value.velocity[1] > 0 ? Math.PI / 2 : -Math.PI / 2)) : Math.atan(value.velocity[1] / value.velocity[0]) + (value.velocity[0] < 0 ? Math.PI : 0));
                    const xChange = Math.cos(theta) * value.rad;
                    const yChange = Math.sin(theta) * value.rad;
                    const vTail = [value.pos[0] + xChange, value.pos[1] + yChange];
                    const vTip = [value.pos[0] + xChange + value.velocity[0], value.pos[1] + yChange + value.velocity[1]];
                    const vValue = Math.sqrt(Math.pow(value.velocity[0], 2) + Math.pow(value.velocity[1], 2)).toFixed(1);
                    return(
                        <React.Fragment key={key}>
                            <Circle
                                center={value.pos}
                                radius={value.rad}
                            />
                            {latex(
                                value.pos,
                                `${value.mass}kg`
                            )}
                            {(vValue != 0) && (
                                <React.Fragment>
                                    <Vector
                                        tail={vTail}
                                        tip={vTip}
                                    />
                                    {latex(
                                        [(vTail[0] + vTip[0]) / 2, (vTail[1] + vTip[1]) / 2 + 0.5],
                                        `${vValue} m/s`
                                    )}
                                </React.Fragment>
                            )}
                        </React.Fragment>
                    );
                })}
            </React.Fragment>
        );
    }

    return (
        <div className="FBD-container">
            <Mafs pan={false} zoom={false} width={dimensions.width} height={dimensions.height} viewBox={{x: [-5, 5], y: [-5, 5]}}>
                <Line.Segment
                    point1={[0, -10]}
                    point2={[0, 10]}
                    style="dashed"
                />
                {latex(
                    [-7.5, 4.67],
                    "before"
                )}
                {latex(
                    [7.5, 4.67],
                    "after"
                )}
                {(currentCollision.hasFloor) && (
                    <Line.Segment
                        point1={[-100, floorY - massRad]}
                        point2={[100, floorY - massRad]}
                    />
                )}
                {(type === "friction") && (
                    <React.Fragment>
                        <Line.Segment
                            point1={[rightMidX, floorY - massRad - 0.2]}
                            point2={[rightMidX + 4, floorY - massRad - 0.2]}
                            style="dashed"
                        />
                        {latex(
                            [rightMidX + 2, floorY - floorY - massRad - 2.7],
                            "10m"
                        )}
                        {latex(
                            [rightMidX, 4],
                            "\\mu = 0.5"
                        )}
                    </React.Fragment>
                )}
                {(type === "pendulum") && (
                    <React.Fragment>
                        <Line.Segment
                            point1={[leftMidX - 0, 3]}
                            point2={[leftMidX + 6, 3]}
                        />
                        <Circle
                            center={[leftMidX + 3, 3]}
                            radius={0.2}
                        />
                        <Line.Segment
                            point1={[leftMidX + 3, 3]}
                            point2={[leftMidX + 3, -1]}
                        />

                        <Line.Segment
                            point1={[rightMidX - 3, 3]}
                            point2={[rightMidX + 3, 3]}
                        />
                        <Circle
                            center={[rightMidX, 3]}
                            radius={0.2}
                        />
                        <Line.Segment
                            point1={[rightMidX, 3]}
                            point2={[rightMidX + 3, -1]}
                        />
                        <Line.Segment
                            point1={[rightMidX + 4.5, -1.5]}
                            point2={[rightMidX + 4.5, -3]}
                            style="dashed"
                        />
                        <Line.Segment
                            point1={[rightMidX + 4.7, -1.5]}
                            point2={[rightMidX + 4.3, -1.5]}
                        />
                        <Line.Segment
                            point1={[rightMidX + 4.7, -3]}
                            point2={[rightMidX + 4.3, -3]}
                        />
                        {latex(
                            [rightMidX + 5, -2.25],
                            "2m"
                        )}
                    </React.Fragment>
                )}
                {collisionState(currentCollision.before)}
                {collisionState(currentCollision.after)}
            </Mafs>
            {e},{type}
        </div>
    );
}
export default LinearMCollision