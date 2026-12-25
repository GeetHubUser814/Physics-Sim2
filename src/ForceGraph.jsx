import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';

function ForceGraph() {
    const [projGraph, setProjGraph] = useState({
        velI: 200,
        elevation: 5,
        gravConst: 10,
        angleI: 90,
        mass: 20,
    });
    const mass = projGraph.mass;
    const g = projGraph.gravConst;
    const vI = projGraph.velI;
    const h = projGraph.elevation;
    const angle = projGraph.angleI;
    const vIY = (vI * (Math.sin((angle) * (Math.PI / 180))));
    const vIX = (vI * (Math.cos((angle) * (Math.PI / 180))));
    const mafFunc = (x) => -vI * x;
    const PE = (x) => 0.5 * vI * Math.pow(x, 2);
    const KE = (x) => PE(h) - PE(x);
    const faGraph = (x) => mass * x;

    const maxRange = ((-vIY - Math.sqrt(vIY ** 2 + 2 * g * h)) / -g);
    const coord = useMovablePoint([0, h], {
        constrain: ([x]) => {
            const clampedX = Math.max(0, Math.min(x, maxRange));
            const yValue = mafFunc(clampedX);
            return [clampedX, yValue];
        }
    })

    const handleInputChange = (e) => {
        const { name, value, type } = e.target;

        const finalValue = type === 'range' ? Number(value) : value;
        setProjGraph((preProjGraph) => ({
            ...preProjGraph,
            [name]: finalValue,
        }));
    };
    const [isOpen, setIsOpen] = useState(true);
    const [graphShow, setGraphShow] = useState({
        heightGraph: true,
        velGraph: false,
        accelGraph: false,
        posGraphH: false,
        velGraphH: false,
        accelGraphH: false
    });
    const [showDot, setShowDot] = useState(true);
    function changeGraph(e) {
        if (e === "velGraph") {
            setGraphShow((prev) => ({
                ...false,
                velGraph: true
            }))
        } else if (e === "heightGraph") {
            setGraphShow((prev) => ({
                ...false,
                heightGraph: true
            }))
        } else if (e === "accelGraph") {
            setGraphShow((prev) => ({
                ...false,
                accelGraph: true
            }))
        } else if (e === "posGraphH") {
            setGraphShow((prev) => ({
                ...false,
                posGraphH: true
            }))
        } else if (e === "velGraphH") {
            setGraphShow((prev) => ({
                ...false,
                velGraphH: true
            }))
        } else {
            setGraphShow((prev) => ({
                ...false,
                accelGraphH: true
            }))
        }
    }
    function simpleCoordV2(start, clampX, clampY){
        return useMovablePoint(start, {
            constrain: ([x, y]) => {
                return [clampX(x), clampY(y)]
            }
        });
    }
    const springForceDot = simpleCoordV2([0, 0], (x) => Math.max(Math.min(x, h), -h), (y) => Math.max(Math.min(y, mafFunc(-h)), mafFunc(h)));

    const springWork = (-0.5 * vI * springForceDot.x ** 2).toFixed(2);
    function repeatGraphMod(inputArray) {
        return (
            <div className="graphModCongtainerV2">
                {inputArray.map((_, rowIndex) => (
                    <form className="graphMod" key={rowIndex}>
                        <label>
                            {inputArray[rowIndex][0]}: {inputArray[rowIndex][4]}
                        </label>
                        <input
                            type="range"
                            name={inputArray[rowIndex][1]}
                            min={inputArray[rowIndex][2]}
                            max={inputArray[rowIndex][3]}
                            onChange={handleInputChange}
                            value={inputArray[rowIndex][4]}
                            step={inputArray[rowIndex][5]}
                        />
                    </form>
                ))}
            </div>
        );
    }

    const [dimensions, setDimensions] = useState({ width: window.innerWidth * 0.6, height: window.innerHeight * 0.5 })
    useEffect(() => {
        window.addEventListener('resize', () => {
            setDimensions({
                width: window.innerWidth * 0.6,
                height: window.innerHeight * 0.5
            });
        });
    }, [])

    function repeatGraph(inputArray, viewX, viewY, xLabel, yLabel, xLines, yLines, extraArray, infoArray) {

        return (
            <div>
                <div className="graphTitle">
                    <p>{yLabel} vs. {xLabel} graph</p>
                </div>
                <Mafs viewBox={{ x: viewX, y: viewY }} width={dimensions.width} height={dimensions.height} zoom={{ min: 0.2, max: 1000 }} pan={true} preserveAspectRatio={false} onClick={(point, event) => clicked(point, event)}>
                    <Plot.Inequality
                        y={{
                            ">=": (x) => (x <= Math.max(extraArray[1].x, 0) && x >= Math.min(extraArray[1].x, 0)) ? Math.min(inputArray[0](x), 0) : null,
                            "<=": (x) => (x <= Math.max(extraArray[1].x, 0) && x >= Math.min(extraArray[1].x, 0)) ? Math.max(inputArray[0](x), 0): null,
                        }}
                        color="violet"
                    />
                    <Plot.Inequality
                        y={{
                            ">=": (x) => (x <= Math.max(extraArray[1].x, 0) && x >= Math.min(extraArray[1].x, 0)) ? Math.min(inputArray[0](x), 0) : null,
                            "<=": (x) => (x <= Math.max(extraArray[1].x, 0) && x >= Math.min(extraArray[1].x, 0)) ? Math.max(inputArray[0](x), 0): null,
                        }}
                        color="violet"
                    />
                    <Coordinates.Cartesian
                        xAxis={{
                            lines: xLines,
                            labels: (n) => (n % xLines == 0 ? n : ""),
                        }}
                        yAxis={{
                            lines: yLines,
                            labels: (n) => (n % yLines == 0 ? n : ""),
                        }}
                    />
                    <Plot.OfX
                        y={inputArray[0]}
                        domain={inputArray[1]}
                        color={Theme.red}
                    />
                    <Line.Segment
                        point1={[inputArray[1][0], -100000]}
                        point2={[inputArray[1][0], 100000]}
                        style="dashed"
                        color="gray"
                    />
                    <Line.Segment
                        point1={[inputArray[1][1], -100000]}
                        point2={[inputArray[1][1], 100000]}
                        style="dashed"
                        color="gray"
                    />
                    {(extraArray[0]) && (
                        <Line.Segment
                            point1={[springForceDot.x, inputArray[0](h)]}
                            point2={[springForceDot.x, inputArray[0](-h)]}
                            style="dashed"
                            color="gray"
                        />
                    )}
                    {(xLabel === "displacement") && (
                        springForceDot.element
                    )}
                </Mafs>
                <div className="graphLabels">
                    <div>x-axis: {xLabel}</div>
                    <div>y-axis: {yLabel}</div>
                </div>
                    <div className="graphInfo">
                            <div>Area Under the Graph-{infoArray[0]}: </div>
                            <div className="graphInfoValue">{infoArray[1]}</div>
                            <div>Slope of the Graph-{infoArray[2]}: </div>
                            <div className="graphInfoValue">{infoArray[3]}</div>
                    </div>
            </div>
        );
    }

    return (
        <div>
            {(graphShow.heightGraph || graphShow.velGraph) && (
                <div className="graphSelecter">
                    <button className="graphSelecterBtn" onClick={() => changeGraph("heightGraph")}>spring force vs displacement</button>
                    <button className="graphSelecterBtn" onClick={() => changeGraph("velGraph")}>net force vs acceleration</button>
                </div>
            )}
            {(graphShow.heightGraph) && (
                <>
                    {repeatGraph(
                        [mafFunc,
                            [-h, h],
                            coord],
                        [-10, 10],
                        [-1000, 1000],
                        "displacement",
                        "spring force",
                        1,
                        200,
                        [true, springForceDot],
                        [<span>work done by the spring<Mather math="\left( W \right)"/></span>, springWork, <span>spring constant<Mather math="\left( k \right)"/></span>, vI]
                    )}

                    <div className="FBD-info WEPGraphInfoContainer">
                        <p className="FBD-info-sub">potential energy(<Mather math="U"/>): {PE(springForceDot.x).toFixed(3)}</p>
                        <p className="FBD-info-sub">kinetic energy(<Mather math="K"/>): {KE(springForceDot.x).toFixed(3)}</p>
                        <span className="repeatGraphModContainer">
                            {repeatGraphMod([
                                ["spring constant", "velI", 10, 1000, vI],
                            ])}
                        </span>
                        <span className="repeatGraphModContainer">
                            {repeatGraphMod([
                                ["max displacement", "elevation", 0.5, 5, h, 0.1]
                            ])}
                        </span>
                    </div>
                </>
            )}
            {(graphShow.velGraph) && (
                <>
                    {repeatGraph(
                        [faGraph,
                            [-10000, 10000],
                            coord],
                        [-10, 10],
                        [-100, 100],
                        "acceleration",
                        "net force",
                        1,
                        25,
                        [false, []],
                        ["no meaning", "blah blah", <span>mass<Mather math="\left( m \right)"/></span>, mass]
                    )}
                    <div className="FBD-info WEPGraphInfoContainer">
                        <span className="repeatGraphModContainer">
                            {repeatGraphMod([
                                ["mass", "mass", 1, 100, mass],
                            ])}
                        </span>
                    </div>
                </>
            )}
        </div>
    );
}
export default ForceGraph