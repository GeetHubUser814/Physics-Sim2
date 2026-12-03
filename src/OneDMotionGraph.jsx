import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Vector } from "mafs";
import React, {useEffect, useRef, useState} from 'react';
import Mather from './Mather';

function OneDMotionGraph() {
    const [oneDGraph, setOneDGraph] = useState({
        position: 0,
        velI: 5,
        accel: 2,
        time: 10
    }); 
    const pos = oneDGraph.position;
    const vI = oneDGraph.velI;
    const accel = oneDGraph.accel;
    const time = oneDGraph.time;
    const posFunc = (x) => ((pos) + (vI * x + 0.5 * accel * x ** 2));
    const velFunc = (x) => (vI + x * accel);
    const accelFunc = (x) => (accel);
    const maxRange = time;
    const maxHeight = Math.max(posFunc(0), posFunc(maxRange), time * vI + 0.5 * accel * time ** 2);
    const vertexTime = accel == 0 ? 2 : -vI / accel;

    const [graphShow, setGraphShow] = useState({
        heightGraph: true,
        velGraph: false,
        accelGraph: false,
    });
    
    function grandFunc(x){
        if(graphShow.heightGraph){
            return posFunc(x);
        }else
        if(graphShow.velGraph){
            return velFunc(x);
        }else
        if(graphShow.accelGraph){
            return accelFunc(x);
        }
    }
    function grandFuncDerivatives(x){
        if(graphShow.heightGraph){
            return velFunc(x);
        }else
        if(graphShow.velGraph){
            return accelFunc(x);
        }else
        if(graphShow.accelGraph){
            return 0;
        }
    }
    function grandFuncIntegrals(x){
        if(graphShow.heightGraph){
            return 0;
        }else
        if(graphShow.velGraph){
            return posFunc(x) - posFunc(0);
        }else
        if(graphShow.accelGraph){
            return velFunc(x) - velFunc(0);
        }
    }
    const coord = useMovablePoint([0, grandFunc(0)], {
        constrain: ([x, y]) => {
            const clampedX = Math.max(0, Math.min(x, maxRange));
            const yValue = grandFunc(clampedX);
            return [clampedX, yValue];
        }
    });

    const handleInputChange = (e) =>{ 
        const {name, value, type} = e.target;

        const finalValue = type === 'range' ? Number(value) : value;
        setOneDGraph((preProjGraph) => ({
            ...preProjGraph,
            [name]: finalValue,
        }));
    };

    function changeGraph(e){
        if(e === "velGraph"){
            setGraphShow((prev) => ({
                ...false,
                velGraph: true
            }))
        }else if(e === "heightGraph"){
            setGraphShow((prev) => ({
                ...false,
                heightGraph: true
            }))
        }else if(e === "accelGraph"){
            setGraphShow((prev) => ({
                ...false,
                accelGraph: true
            }))
        }
    } 
    function repeatGraphMod(inputArray){
        return(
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
                    />
                </form>
                ))}
            </div>
        );
    }

    const [dimensions, setDimensions] = useState({ width: window.innerWidth * 0.6, height: window.innerHeight * 0.5})
    useEffect(() => {
        window.addEventListener('resize', () => {
            setDimensions({
                width: window.innerWidth * 0.6,
                height: window.innerHeight * 0.5
            });
        });
    }, [])
    function repeatGraph(inputArray, viewX, viewY, xLabel, yLabel, graphInfoArray){
        const [clickedPoint, setClickedPoint] = useState(null);
        const clickError = 5;
        function clicked(point, event){
            if(Math.max(0, Math.min(point[0], maxRange)) === point[0] && (point[1] <= inputArray[0](point[0]) + clickError && point[1] >= inputArray[0](point[0]) - clickError)){
                setClickedPoint([point[0], inputArray[0](point[0])]);
            }
        }
        return(
            <div>
                    <div className="graphTitle">
                        <p>{yLabel} vs. {xLabel} graph</p>
                    </div>
                    <Mafs viewBox={{x: viewX, y: viewY}} width={dimensions.width} height={dimensions.height} zoom={{min: 0.01, max: 2}} pan={true} preserveAspectRatio={false} onClick={(point, event) => clicked(point, event)}>
                        <Plot.Inequality
                            y={{
                                "<=": (x) => (x >= 0 && x <= coord.x) ? grandFunc(x) : null,
                                ">=": (x) => (x >= 0 && x <= coord.x) ? 0 : null,
                            }}
                            color="violet"
                        />
                        <Plot.Inequality
                            y={{
                                ">=": (x) => (x >= 0 && x <= coord.x) ? grandFunc(x) : null,
                                "<=": (x) => (x >= 0 && x <= coord.x) ? 0 : null,
                            }}
                            color="violet"
                        />
                        <Plot.Inequality
                            y={{
                                "<=": (x) => (x >= 0 && x <= coord.x) ? grandFunc(x) : null,
                                ">=": (x) => (x >= 0 && x <= coord.x) ? 0 : null,
                            }}
                            color="violet"
                        />
                        <Plot.Inequality
                            y={{
                                ">=": (x) => (x >= 0 && x <= coord.x) ? grandFunc(x) : null,
                                "<=": (x) => (x >= 0 && x <= coord.x) ? 0 : null,
                            }}
                            color="violet"
                        />
                        <Line.Segment
                            point1={coord.point}
                            point2={[coord.x, 0]}
                            color="violet"
                            style="dashed"
                        />
                        <Coordinates.Cartesian 
                            xAxis={{
                                lines: Math.max(5 * (Math.round(maxRange / 50)), 5),
                                labels: (n) => (n % 1 == 0 ? n : ""),
                            }}
                            yAxis={{
                                lines: Math.max(50 * (Math.round(maxHeight / 500)), 10),
                                labels: (n) => (n % 5 == 0 ? n : ""),
                            }}
                        />
                        <Plot.OfX 
                            y={inputArray[0]}
                            domain={inputArray[1]}
                            color={Theme.red}
                        />
                        <Line.Segment
                            point1={[maxRange, -10000]}
                            point2={[maxRange, 10000]}
                            style="dashed"
                            color="gray"
                        />
                        <Vector
                            tail={coord.point}
                            tip={[coord.x + 1, coord.y + grandFuncDerivatives(coord.x)]}
                            color="violet"
                        />
                        <Text
                            x={coord.x}
                            y={coord.y + maxHeight / 30}
                            size={30}
                        >({inputArray[2].x.toFixed(2)},{inputArray[2].y.toFixed(2)})</Text>
                        {inputArray[2].element}
                    </Mafs>
                    <div className="graphLabels">
                        <div>x-axis: {xLabel}</div>
                        <div>y-axis: {yLabel}</div>
                    </div>
                    <div className="graphInfo">
                            <div>Area Under the Graph-{graphInfoArray[0][0]}: </div>
                            <div className="graphInfoValue">{graphInfoArray[0][1]}</div>
                            <div>Slope of the Graph-{graphInfoArray[1][0]}: </div>
                            <div className="graphInfoValue">{graphInfoArray[1][1]}</div>
                    </div>
            </div>
        );
    }
    useEffect(() => {
        const clampedX = Math.min(coord.x, maxRange);
        coord.setPoint([clampedX, grandFunc(clampedX)]);
    }, [maxRange, maxHeight, graphShow, pos]);
    return (
    <div>
        {repeatGraphMod([
            ["initial position(m)", "position", -50, 50, pos],
            ["initial velocity(m/s)", "velI", -10, 10, vI],
            ["acceleration(m/s²)", "accel", -10, 10, accel],
            ["time(s)", "time", 0, 20, time]
        ])}

        <div className="graphSelecter">
            <button className="graphSelecterBtn" onClick={() => changeGraph("heightGraph")}>position vs time</button>
            <button className="graphSelecterBtn" onClick={() => changeGraph("velGraph")}>velocity vs time</button>
            <button className="graphSelecterBtn" onClick={() => changeGraph("accelGraph")}>acceleration vs time</button>
        </div>
        {(graphShow.heightGraph) && (
            repeatGraph(
                [posFunc,
                [0, maxRange],
                coord],
                [-2, 30],
                [-50, 50],
                "time",
                "position",
                [["no meaning", "blah blah"], [<span>velocity at the point<Mather math="(v)"/></span>, grandFuncDerivatives(coord.x).toFixed(2)]]
            )
        )}
        {(graphShow.velGraph) && (
            repeatGraph(
                [velFunc,
                [0, maxRange],
                coord,
                (10),
                0.8],
                [-2, maxRange],
                [Math.min(vI - 3, velFunc(maxRange) - 3, -2), Math.max(vI + 3, velFunc(maxRange) + 3, 2)],
                "time",
                "velocity",
                [[<span>displacement<Mather math="\Delta x"/></span>, grandFuncIntegrals(coord.x).toFixed(2)], [<span>velocity at the point<Mather math="(v)"/></span>, grandFuncDerivatives(coord.x).toFixed(2)]]
            )
        )}
        {(graphShow.accelGraph) && (
            repeatGraph(
                [accelFunc,
                [0, maxRange],
                coord],
                [-2, maxRange],
                [Math.min(accel - 3, -2), Math.max(accel + 3, 2)],
                "time",
                "acceleration",
                [[<span>change in velocity<Mather math="\Delta v"/></span>, grandFuncIntegrals(coord.x).toFixed(2)], ["no meaning", "blah blah"]]
            )
        )}
    </div>
    );
}
export default OneDMotionGraph
    /*
                {inputArray.map((_, index) => (
                    <Mafs viewBox={{x: [0, Math.max(4, maxRange)], y: [-2, Math.max(2, peakHeight + 2)]}} height={500} width={1200}>
                        <Coordinates.Cartesian />
                        <Plot.OfX 
                            y={mafFunc}
                            domain={[0, domainCutoff()]}
                            color={Theme.red}
                        />
                        <Text
                            x={coord.x}
                            y={coord.y}
                        >
                            ({coord.x.toFixed(2)}, {coord.y.toFixed(2)})
                        </Text>
                        <Text
                            x={(peakHeight + 2) * 1.11 + 5}
                            y={0.8}
                        >time</Text>
                        <Text
                            x={-Math.max(2.5, 2.5 + peakHeight * 0.1)}
                            y={Math.max((peakHeight + 2) - 1, 2.1)}
                        >position</Text>
                        {coord.element}
                    </Mafs>
                ))}
    */