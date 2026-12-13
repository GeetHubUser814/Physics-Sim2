import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import 'katex/dist/katex.min.css';

function WEPG_FD({ dimensions }){
    const yBounds = [-20, 20];
    function clamp(value, low, high){
        return Math.max(Math.min(value, high), low);
    }
    function simplePt(xPos, xBounds){
        const pt = useMovablePoint([xPos, 5], {
            constrain: ([x, y]) => [clamp(x, xPos - xBounds[0], xPos + xBounds[1]), clamp(y, yBounds[0], yBounds[1])],
        });
        return pt;
    }
    function inequality(pt1, pt2){
        const line = (x) => (pt2[1] - pt1[1]) / (pt2[0] - pt1[0]) * (x - pt1[0]) + pt1[1];
        return(
            <Plot.Inequality
                y={{
                    "<=": (x) => (x >= pt1[0] && x <= pt2[0]) ? Math.max(line(x), 0) : null,
                    ">=": (x) => (x >= pt1[0] && x <= pt2[0]) ? Math.min(line(x), 0) : null,
                }}
                color="violet"
            />
        );
    }
    function manyPtsGraph(){
        const ptArray = [
            simplePt(0, [0, 0]),
            simplePt(10, [5, 5]),
            simplePt(20, [5, 5]),
            simplePt(30, [5, 5]),
            simplePt(40, [5, 5]),
        ];
        return(
            <Mafs width={dimensions[0]} height={dimensions[1]} viewBox={{x: [-10, 10], y: [-10, 10]}} zoom={true}>
                <Coordinates.Cartesian
                    xAxis={{
                        labels: (n) => (n % 2 == 0 ? n : ""),
                    }}
                    yAxis={{
                        labels: (n) => (n % 2 == 0 ? n : ""),
                    }}
                />
                <Line.Segment
                    point1={[ptArray[ptArray.length - 1].x, -20]}
                    point2={[ptArray[ptArray.length - 1].x, 20]}
                    style="dashed"
                    color="gray"
                />
                {ptArray.map((value, index) => (
                    <>
                        {
                            React.cloneElement(value.element, {
                                key: value.id ?? index,
                            })
                        }
                        {(index < ptArray.length - 1) && (
                            <>
                                <Line.Segment
                                    point1={ptArray[index].point}
                                    point2={ptArray[index + 1].point}
                                    color="violet"
                                />
                                {inequality(ptArray[index].point, ptArray[index + 1].point)}
                            </>
                        )}
                    </>
                ))}
            </Mafs>
        );
    }
    return(
        <div>
            {manyPtsGraph()}
        </div>
    );
}
export default WEPG_FD