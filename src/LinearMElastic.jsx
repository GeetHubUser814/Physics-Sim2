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
    function createMass(p, m, v){
        return {points: createRectangle(p, 2, 2), pos: p, mass: m, velocity: v,};
    }
    const massInfo = {
        mass1: createMass([-7.5 - 3, 0], 2, 1),
        mass2: createMass([-7.5 + 3, 0], 4, -1),
    }
    function beforeState(massPointsArray){
        return(
            <React.Fragment>
                {massPointsArray.map((value, index) => (
                    <React.Fragment key={index}>
                        <Polygon
                            points={value[0]}
                        />
                        {latex(
                            value[1],
                            `${value[2]}kg`
                        )}
                        <Vector
                            tail={value[1]}
                            tip={[value[1][0] + value[3], value[1][1]]}
                        />
                    </React.Fragment>
                ))}
            </React.Fragment>
        );
    }
    const rand = Math.floor(Math.random() * 2);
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
                {beforeState([
                    [massInfo.mass1.points, massInfo.mass1.pos, massInfo.mass1.mass, massInfo.mass1.velocity],
                    [massInfo.mass2.points, massInfo.mass2.pos, massInfo.mass2.mass, massInfo.mass2.velocity],
                ])}
            </Mafs>
            E
        </div>
    );
}
export default LinearMElastic