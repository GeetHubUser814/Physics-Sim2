import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';

function LinearMElastic(){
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
    const [rand, setRand] = useState(0);
    useEffect(() => {
        setRand(Math.floor(Math.random() * 2));
    }, []);
    //ADD PLACE WHERE THAT ATLEAST SHOWS THE KINETIC ENERGY LOSS / MOMENTUM OF TWO OBJECTS
    const massRad = 0.8;
    const leftMidX = -7.5;
    const rightMidX = 7.5
    function createMass(p, m, v){
        return {pos: p, rad: massRad, mass: m, velocity: v,};
    }
    const massInfoBefore = {
        mass1: createMass([leftMidX - 4, 0], 2, [3, 0]),
        mass2: createMass([leftMidX + 4, 0], 4, [-2, 0]),
    }
    const massInfoAfter = {
        mass1: createMass([rightMidX - 2, 0], 2, [-2, 0]),
        mass2: createMass([rightMidX + 2, 0], 4, [3, 0]),
    }
    function collisionState(massObj){
        return(
            <React.Fragment>
                {Object.entries(massObj).map(([key, value]) => {
                    const theta = Math.atan(value.velocity[1] / value.velocity[0]) + (value.velocity[0] < 0 ? Math.PI : 0);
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
                            <Vector
                                tail={vTail}
                                tip={vTip}
                            />
                            {latex(
                                [(vTail[0] + vTip[0]) / 2, (vTail[1] + vTip[1]) / 2 + 0.5],
                                `${vValue} m/s`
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
                {collisionState(massInfoBefore)}
                {collisionState(massInfoAfter)}
            </Mafs>
            E
        </div>
    );
}
export default LinearMElastic