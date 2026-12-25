import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import 'katex/dist/katex.min.css';

function LM_Graphs() {
    const [dimensions, setDimensions] = useState({ width: window.innerWidth * 0.6, height: window.innerHeight * 0.5})
    useEffect(() => {
        window.addEventListener('resize', () => {
            setDimensions({
                width: window.innerWidth * 0.6,
                height: window.innerHeight * 0.5
            });
        });
    }, []);
    const yBounds = [-20, 20];
    function clamp(value, low, high) {
        return Math.max(Math.min(value, high), low);
    }
    function simplePt(xPos, xBounds) {
        const pt = useMovablePoint([xPos, 5], {
            constrain: ([x, y]) => [clamp(x, xPos - xBounds[0], xPos + xBounds[1]), clamp(y, yBounds[0], yBounds[1])],
        });
        return pt;
    }
    function lineIntegral(m, b, x1, x2) {
        const integral = (x) => 0.5 * m * Math.pow(x, 2) + b * x;
        return integral(x2) - integral(x1);
    }
    function getSlope(pt1, pt2) {
        return (pt2[1] - pt1[1]) / (pt2[0] - pt1[0]);
    }
    function inequality(pt1, pt2) {
        const line = (x) => getSlope(pt1, pt2) * (x - pt1[0]) + pt1[1];
        return (
            <Plot.Inequality
                y={{
                    "<=": (x) => (x >= pt1[0] && x <= pt2[0]) ? Math.max(line(x), 0) : null,
                    ">=": (x) => (x >= pt1[0] && x <= pt2[0]) ? Math.min(line(x), 0) : null,
                }}
                color="violet"
            />
        );
    }
    function areaUnderPoints(ptArr) {
        let sum = 0;
        for (let i = 0; i < ptArr.length - 1; i++) {
            const slope = getSlope(ptArr[i].point, ptArr[i + 1].point);
            const yIntercept = -1 * slope * ptArr[i].point[0] + ptArr[i].point[1];
            sum += lineIntegral(slope, yIntercept, ptArr[i].point[0], ptArr[i + 1].point[0]);
        }
        return sum;
    }
    const ptArray = [
        simplePt(0, [0, 0]),
        simplePt(10, [4.99, 4.99]),
        simplePt(20, [4.99, 4.99]),
        simplePt(30, [4.99, 4.99]),
        simplePt(40, [4.99, 4.99]),
    ];
    const areaUnder = areaUnderPoints(ptArray);
    function manyPtsGraph() {
        return (
            <div className="graphContainer">
                <Mafs width={dimensions.width} height={dimensions.height} viewBox={{ x: [-10, 10], y: [-10, 10] }} zoom={true}>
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
                        <React.Fragment key={index}>
                            {value.element}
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
                        </React.Fragment>
                    ))}
                </Mafs>
                <div className="graphLabels">
                    <div>x-axis: displacement</div>
                    <div>y-axis: force</div>
                </div>
            </div>
        );
    }
    return (
        <div>
            {manyPtsGraph()}
            <div className="FBD-info">
                <p className="FBD-info-sub">work done by force / change in kinetic energy (<Mather math="W / \Delta K"/>): {areaUnder.toFixed(3)}</p>
            </div>
        </div>
    );
}
export default LM_Graphs