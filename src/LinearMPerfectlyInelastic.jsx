import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';

function LinearMPerfectlyInelastic(){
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
            </Mafs>
            PI
        </div>
    );
}
export default LinearMPerfectlyInelastic