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
    });
    const maxD = graphInfo.maxDisplacement;
    const time1 = graphInfo.time1;
    const time2 = graphInfo.time2;
    const fdCoords = {
        coord1: useMovablePoint([-maxD, maxD], {
            constrain: ([x, y]) => {
                const clampedX = Math.min(x, 0);
                return [clampedX, y];
            }
        }),
        coord2: useMovablePoint([maxD, -maxD], {
            constrain: ([x, y]) => {
                const clampedX = Math.max(x, 0);
                return [clampedX, y];
            }
        }),

    };
    const ptCoords = {
        coord1: useMovablePoint([0, 0], {
            constrain: ([x, y]) => {
                return [0, y];
            }
        }),
        coord2: useMovablePoint([time1, 0], {
            constrain: ([x, y]) => {
                const clampedX = Math.max(0, x);
                return [clampedX, y];
            }
        }),
    };
    const wtCoords = {
        coord1: useMovablePoint([0, 0], {
            constrain: ([x, y]) => {
                return [0, y];
            }
        }),
        coord2: useMovablePoint([time2, 0], {
            constrain: ([x, y]) => {
                const clampedX = Math.max(0, x);
                return [clampedX, y];
            }
        }),
    };

    function grandFunc(x) {
        if(graphShow.forceDisplacement)
            return (fdCoords.coord1.y - fdCoords.coord2.y) / (fdCoords.coord1.x - fdCoords.coord2.x) * (x - fdCoords.coord1.x) + fdCoords.coord1.y;
        if(graphShow.powerTime)
            return (ptCoords.coord1.y - ptCoords.coord2.y) / (ptCoords.coord1.x - ptCoords.coord2.x) * x + ptCoords.coord1.y;
        if(graphShow.workTime)
            return (wtCoords.coord1.y - wtCoords.coord2.y) / (wtCoords.coord1.x - wtCoords.coord2.x) * x + wtCoords.coord1.y;
    }
    useEffect(() => {
        fdCoords.coord1.setPoint([-maxD, grandFunc(-maxD)]);
        fdCoords.coord2.setPoint([maxD, grandFunc(maxD)]);
        ptCoords.coord1.setPoint([0, grandFunc(0)]);
        ptCoords.coord2.setPoint([time1, grandFunc(time1)]);
        wtCoords.coord1.setPoint([0, grandFunc(0)]);
        wtCoords.coord2.setPoint([time2, grandFunc(time2)]);
    }, [maxD, time1, time2]);
    function changeGraph(e) {
        for(let i = 0; i < Object.keys(graphShow).length; i++){
            if(e === Object.keys(graphShow)[i]){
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
            <div className="graphModContainer">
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

    function repeatGraph(inputArray, viewX, viewY, xLabel, yLabel, xLines, yLines, extraArray) {

        return (
            <div>
                <div className="graphTitle">
                    <p>{yLabel} vs. {xLabel} graph</p>
                </div>
                <Mafs viewBox={{ x: viewX, y: viewY }} width={dimensions.width} height={dimensions.height} zoom={{ min: 0.08, max: 1000 }} pan={true} preserveAspectRatio={false} >
                    <Plot.Inequality
                        y={{
                            ">=": (x) => (x >= extraArray[0].x && x <= extraArray[1].x) ? Math.min(0, grandFunc(x)) : null,
                            "<=": (x) => (x >= extraArray[0].x && x <= extraArray[1].x) ? Math.max(0, grandFunc(x)) : null,
                        }}
                        color="violet"
                    />
                    <Plot.Inequality
                        y={{
                            ">=": (x) => (x >= extraArray[0].x && x <= extraArray[1].x) ? Math.min(0, grandFunc(x)) : null,
                            "<=": (x) => (x >= extraArray[0].x && x <= extraArray[1].x) ? Math.max(0, grandFunc(x)) : null,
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

                    {extraArray[0].element}
                    {extraArray[1].element}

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
                        [fdCoords.coord1, fdCoords.coord2]
                    )}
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
                        [ptCoords.coord1, ptCoords.coord2]
                    )}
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
                        [wtCoords.coord1, wtCoords.coord2]
                    )}
                </>
            )}
        </div>
    );
}
export default WEPGraphs