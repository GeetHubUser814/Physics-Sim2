import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Vector } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';

function WEPGraphs() {
    const [graphShow, setGraphShow] = useState({
        forceDisplacement: true,
        powerTime: false,
        workTime: false,
    });
    const [graphInfo, setGraphInfo] = useState({
        maxDisplacement: 10,
        time1: 10,
        time2: 10,
        fdMass: 10,
        vI: 5
    });
    const maxD = graphInfo.maxDisplacement;
    const time1 = graphInfo.time1;
    const time2 = graphInfo.time2;
    function simpleCoord(start, clamp) {
        return useMovablePoint(start, {
            constrain: ([x, y]) => {
                const clampedX = clamp(x);
                return [clampedX, y]
            }
        });
    }
    const fdCoords = {
        coord1: simpleCoord([0, 0], (x) => 0),
        coord2: simpleCoord([maxD, -maxD], (x) => Math.max(x, 0)),
    };
    const ptCoords = {
        coord1: simpleCoord([0, 0], (x) => 0),
        coord2: simpleCoord([time1, 0], (x) => Math.max(0, x)),
    };
    const wtCoords = {
        coord1: simpleCoord([0, 0], (x) => 0),
        coord2: simpleCoord([time2, 0], (x) => Math.max(0, x)),
    };
    function lineCoordFunc(coord1, coord2) {
        const pt = useMovablePoint([0, 0], {
            constrain: ([x, y]) => {
                const clampedX = Math.max(Math.min(x, coord2.x), coord1.x);
                const lowY = Math.min(coord1.y, coord2.y, 0);
                const highY = Math.max(coord1.y, coord2.y, 0);
                const clampedY = Math.max(Math.min(y, highY), lowY);
                return [clampedX, clampedY]
            }
        })
        return pt;
    }
    function getHighLow(val1, val2) {
        return [Math.min(val1, val2, 0), Math.max(val1, val2, 0)];
    }
    const lineCoords = {
        fd: lineCoordFunc(fdCoords.coord1, fdCoords.coord2),
        pt: lineCoordFunc(ptCoords.coord1, ptCoords.coord2),
        wt: lineCoordFunc(wtCoords.coord1, wtCoords.coord2)
    };
    const slopes = {
        fd: (fdCoords.coord1.y - fdCoords.coord2.y) / (fdCoords.coord1.x - fdCoords.coord2.x),
        pt: (ptCoords.coord1.y - ptCoords.coord2.y) / (ptCoords.coord1.x - ptCoords.coord2.x),
        wt: (wtCoords.coord1.y - wtCoords.coord2.y) / (wtCoords.coord1.x - wtCoords.coord2.x),
    };
    function areaUnder(coord1, coord2, lineCoordX) {
        const slope = (coord2[1] - coord1[1]) / (coord2[0] - coord1[0]);
        const integral = (x) => slope / 2 * (x ** 2) + x * (coord1[1] - slope * coord1[0]);
        return integral(lineCoordX) - integral(0);
    }
    const areas = {
        fd: areaUnder(fdCoords.coord1.point, fdCoords.coord2.point, lineCoords.fd.x),
        pt: areaUnder(ptCoords.coord1.point, ptCoords.coord2.point, lineCoords.pt.x),
        wt: areaUnder(wtCoords.coord1.point, wtCoords.coord2.point, lineCoords.wt.x),
    };
    const fdWork = areas.fd;
    function grandFunc(x) {
        if (graphShow.forceDisplacement)
            return slopes.fd * (x - fdCoords.coord1.x) + fdCoords.coord1.y;
        if (graphShow.powerTime)
            return slopes.pt * x + ptCoords.coord1.y;
        if (graphShow.workTime)
            return slopes.wt * x + wtCoords.coord1.y;
    }
    const fdDeltaV = Math.sqrt(areas.fd * 2 / graphInfo.fdMass + Math.pow(graphInfo.vI, 2)) - graphInfo.vI;
    useEffect(() => {
        fdCoords.coord1.setPoint([0, grandFunc(0)]);
        fdCoords.coord2.setPoint([maxD, grandFunc(maxD)]);
        ptCoords.coord1.setPoint([0, grandFunc(0)]);
        ptCoords.coord2.setPoint([time1, grandFunc(time1)]);
        wtCoords.coord1.setPoint([0, grandFunc(0)]);
        wtCoords.coord2.setPoint([time2, grandFunc(time2)]);
    }, [maxD, time1, time2]);
    const [fdTurningPtIndicator, setFdTurningPtIndicator] = useState(false);
    const fdUN = {
        c: fdCoords.coord1.y,
        m: slopes.fd,
        M: graphInfo.fdMass,
        v: graphInfo.vI
    };
    const fdTurningPtX = (-2 * fdUN.c - Math.sqrt(4 * Math.pow(fdUN.c, 2) - 4 * (fdUN.m) * (fdUN.M * Math.pow(fdUN.v, 2)))) / (2 * fdUN.m);
    const initialK = 0.5 * graphInfo.fdMass * Math.pow(graphInfo.vI, 2);
    const currentK = (initialK + areas.fd >= 0) ? initialK + areas.fd : NaN;
    useEffect(() => {
        const fdDeltaV = (x) => Math.sqrt(areaUnder(fdCoords.coord1.point, fdCoords.coord2.point, x) * 2 / graphInfo.fdMass + Math.pow(graphInfo.vI, 2)) - graphInfo.vI;
        const solutionOfLine = -1 * fdCoords.coord1.y / slopes.fd;
        const checks = {
            left: fdDeltaV(1),
            right: fdDeltaV(fdCoords.coord2.x),
            zero: (solutionOfLine >= 0 && solutionOfLine <= fdCoords.coord2.x ? fdDeltaV(solutionOfLine) : 0),
        };
        setFdTurningPtIndicator(Number.isNaN(checks.left) || Number.isNaN(checks.right) || Number.isNaN(checks.zero));
    }, [fdCoords.coord1.x, fdCoords.coord1.y, fdCoords.coord2.x, fdCoords.coord2.y, graphInfo.fdMass, graphInfo.vI]);
    //POWER-TIME-START~
    const pt = {
        area: areas.pt,
        mass: 10,
        v: 5,
        get initialK(){
            return 0.5 * this.mass * Math.pow(this.v, 2);
        },
        get getcurrentK(){
            return this.initialK - this.area;
        },
        m: (ptCoords.coord2.y - ptCoords.coord1.y) / (ptCoords.coord2.x - ptCoords.coord1.x),
        get turningPt(){
            return (
            -2 * ptCoords.coord1.y - Math.sqrt(4 * Math.pow(ptCoords.coord1.y, 2) - 4 * m * (mass * Math.pow(v, 2)))
        ) / (2 * m)
        }
    }; 
    //POWER-TIME-END


    function changeGraph(e) {
        for (let i = 0; i < Object.keys(graphShow).length; i++) {
            if (e === Object.keys(graphShow)[i]) {
                setGraphShow((prev) => ({
                    ...Object.fromEntries(Object.keys(graphShow).map(k => [k, false])),
                    [e]: true
                }));
            }
        }
    }
    const handleInputChange = (e) => {
        const { name, value, type } = e.target;

        const finalValue = type === 'range' ? Number(value) : value;
        setGraphInfo((prev) => ({
            ...prev,
            [name]: finalValue,
        }));
    };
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

    function repeatGraph(inputArray, viewX, viewY, xLabel, yLabel, xLines, yLines, extraArray, turningPtIndicatorArray) {
        useEffect(() => {
            const highY = Math.max(extraArray[0].y, extraArray[1].y, 0);
            const lowY = Math.min(extraArray[0].y, extraArray[1].y, 0);
            extraArray[2].setPoint([Math.max(Math.min(extraArray[2].x, extraArray[1].x), extraArray[0].x), (lowY + highY) / 2]);
        }, [extraArray[0].y, extraArray[1].y, extraArray[0].x, extraArray[1].x]);
        return (
            <div>
                <div className="graphTitle">
                    <p>{yLabel} vs. {xLabel} graph</p>
                </div>
                <Mafs viewBox={{ x: viewX, y: viewY }} width={dimensions.width} height={dimensions.height} zoom={{ min: 0.08, max: 1000 }} pan={true} preserveAspectRatio={false} >
                    <Plot.Inequality
                        y={{
                            ">=": (x) => (x <= getHighLow(extraArray[2].x, 0)[1] && x >= getHighLow(extraArray[2].x, 0)[0]) ? Math.min(0, grandFunc(x)) : null,
                            "<=": (x) => (x <= getHighLow(extraArray[2].x, 0)[1] && x >= getHighLow(extraArray[2].x, 0)[0]) ? Math.max(0, grandFunc(x)) : null,
                        }}
                        color="violet"
                    />
                    <Plot.Inequality
                        y={{
                            ">=": (x) => (x <= getHighLow(extraArray[2].x, 0)[1] && x >= getHighLow(extraArray[2].x, 0)[0]) ? Math.min(0, grandFunc(x)) : null,
                            "<=": (x) => (x <= getHighLow(extraArray[2].x, 0)[1] && x >= getHighLow(extraArray[2].x, 0)[0]) ? Math.max(0, grandFunc(x)) : null,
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
                        point1={[inputArray[1][1], -100000]}
                        point2={[inputArray[1][1], 100000]}
                        style="dashed"
                        color="gray"
                    />
                    <Line.Segment
                        point1={[extraArray[2].x, getHighLow(extraArray[0].y, extraArray[1].y)[0]]}
                        point2={[extraArray[2].x, getHighLow(extraArray[0].y, extraArray[1].y)[1]]}
                        style="dashed"
                        color="gray"
                    />
                    {extraArray[0].element}
                    {extraArray[1].element}
                    {extraArray[2].element}
                    {(turningPtIndicatorArray[0]) && (
                        <Line.Segment
                            point1={[turningPtIndicatorArray[1], getHighLow(extraArray[0].y, extraArray[1].y)[0]]}
                            point2={[turningPtIndicatorArray[1], getHighLow(extraArray[0].y, extraArray[1].y)[1]]}
                            color="red"
                            style="dashed"
                        />
                    )}
                </Mafs>
                <div className="graphLabels">
                    <div>x-axis: {xLabel}</div>
                    <div>y-axis: {yLabel}</div>
                </div>
            </div>
        );
    }

    return (
        <div>
            {(graphShow.forceDisplacement || graphShow.powerTime || graphShow.workTime) && (
                <div className="graphSelecter">
                    <button className="graphSelecterBtn" onClick={() => changeGraph("forceDisplacement")}>force vs displacement</button>
                    <button className="graphSelecterBtn" onClick={() => changeGraph("powerTime")}>power vs time</button>
                    <button className="graphSelecterBtn" onClick={() => changeGraph("workTime")}>work vs time</button>
                </div>
            )}
            {(graphShow.forceDisplacement) && (
                <>
                    {repeatGraph(
                        [grandFunc, [fdCoords.coord1.x, fdCoords.coord2.x], 23],
                        [-10, 10],
                        [-10, 10],
                        "displacement",
                        "force",
                        5,
                        5,
                        [fdCoords.coord1, fdCoords.coord2, lineCoords.fd],
                        [fdTurningPtIndicator, fdTurningPtX]
                    )}
                    <div className="FBD-info WEPGraphInfoContainer">
                        {(fdTurningPtIndicator && (lineCoords.fd.x > fdTurningPtX)) && (
                            <p className="FBD-info-given">past turning point</p>
                        )}
                        <p className="FBD-info-sub">work done by force(<Mather math="W" />): {fdWork.toFixed(3)}</p>
                        <span className="repeatGraphModContainer">
                            {repeatGraphMod([
                                ["mass of object", "fdMass", 1, 20, graphInfo.fdMass, 1],
                            ])}
                        </span>
                        <span className="repeatGraphModContainer">
                            {repeatGraphMod([
                                ["initial velocity", "vI", 0, 10, graphInfo.vI, 1],
                            ])}
                        </span>
                        <p className="FBD-info-sub">initial kinetic energy(<Mather math="K_0" />): {initialK.toFixed(3)}</p>
                        <p className="FBD-info-sub">current kinetic energy(<Mather math="K_f" />): {currentK.toFixed(3)}</p>
                        <p className="FBD-info-sub">change in velocity(<Mather math="\Delta v" />): {fdDeltaV.toFixed(3)}</p>
                    </div>
                </>
            )}
            {(graphShow.powerTime) && (
                <>
                    {repeatGraph(
                        [grandFunc, [0, ptCoords.coord2.x], 23],
                        [-20, 20],
                        [-20, 20],
                        "time",
                        "power",
                        5,
                        5,
                        [ptCoords.coord1, ptCoords.coord2, lineCoords.pt],
                        [true, fdTurningPtX]
                    )}
                    <div className="FBD-info WEPGraphInfoContainer">
                        {(fdTurningPtIndicator && (lineCoords.fd.x > fdTurningPtX)) && (
                            <p className="FBD-info-given">past turning point</p>
                        )}
                        <p className="FBD-info-sub">work done by force(<Mather math="W" />): {fdWork.toFixed(3)}</p>
                        <span className="repeatGraphModContainer">
                            {repeatGraphMod([
                                ["mass of object", "fdMass", 1, 20, graphInfo.fdMass, 1],
                            ])}
                        </span>
                        <span className="repeatGraphModContainer">
                            {repeatGraphMod([
                                ["initial velocity", "vI", 0, 10, graphInfo.vI, 1],
                            ])}
                        </span>
                        <p className="FBD-info-sub">initial kinetic energy(<Mather math="K_0" />): {initialK.toFixed(3)}</p>
                        <p className="FBD-info-sub">current kinetic energy(<Mather math="K_f" />): {currentK.toFixed(3)}</p>
                        <p className="FBD-info-sub">change in velocity(<Mather math="\Delta v" />): {fdDeltaV.toFixed(3)}</p>
                    </div>
                </>
            )}
            {(graphShow.workTime) && (
                <>
                    {repeatGraph(
                        [grandFunc, [0, wtCoords.coord2.x], 23],
                        [-10, 10],
                        [-10, 10],
                        "time",
                        "work",
                        5,
                        5,
                        [wtCoords.coord1, wtCoords.coord2, lineCoords.wt],
                        [false, 0]
                    )}
                </>
            )}
        </div>
    );
}
export default WEPGraphs