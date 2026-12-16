import React, {useEffect, useRef, useState} from 'react';
import { useRampStore } from './RampSimStore';
import Mather from './Mather';

function DashLinearM() {
    const [isOpen, setIsOpen] = useState(true);
    const [isRunning, setIsRunning] = useState(false);
    const [open, setOpen] = useState({
        collisionSim: false,
        graphs: false,
    });
    const openCanvas = new CustomEvent("openCanvasLM");
    const closeCanvas = new CustomEvent("closeCanvasLM");
    const coverCanvas = new CustomEvent("coverCanvas");
    const coverDownCanvas = new CustomEvent("coverDownCanvasLM");
    function showBtn(key) {
        for (let i = 0; i < Object.keys(open).length; i++) {
            if (key === Object.keys(open)[i]) {
                if(key === "collisionSim"){
                    window.dispatchEvent(openCanvas);
                    window.dispatchEvent(coverDownCanvas);
                }else{
                    window.dispatchEvent(closeCanvas);
                }
                setOpen((prev) => ({
                    ...Object.fromEntries(Object.keys(open).map(k => [k, false])),
                    [key]: !prev[key]
                }));
            }
        }
    }
    useEffect(() => {
        window.addEventListener("dashOpenClose", () => setIsOpen((prev) => !prev));
        window.addEventListener("zoomChanged", () => setIsRunning(false));

        return () => {
            window.removeEventListener("dashOpenClose", () => setIsOpen((prev) => !prev));
            window.removeEventListener("zoomChanged", () => setIsRunning(false));
        }
    }, []);

    const [collisionSim, setCollisionSim] = useState({
        mass1: 5,
        mass2: 10,
        v1: 10,
        v2: -10,
    });
    const handleInputChangeProj = (e) => {
        const {name, value, type} = e.target;

        const finalValue = type === 'number' ? Number(value) : value;

        setCollisionSim((prev) => ({
            ...prev,
            [name]: finalValue,
        }));
    };
    function startSimulation(){
        if(open.collisionSim){
            const startEndSimLM = new CustomEvent("startEndSimLM");
            window.dispatchEvent(startEndSimLM);
        }
        if(!isRunning){
            setIsRunning(true);
        }else{
            setIsRunning(false);
        }
    }
    const handleSubmit = (e) => {
        e.preventDefault();

    }
    function repeatInputDiv(inputArray, sim){
        return(
            <form className="containerForm" onSubmit={handleSubmit}>
                {inputArray.map((_, rowIndex) => (
                    <div className="inputDiv" key={rowIndex}>
                        <label>{inputArray[rowIndex][0]}: </label>
                        <input
                        type={inputArray[rowIndex][1]}
                        name={inputArray[rowIndex][2]}
                        value={inputArray[rowIndex][3]}
                        onChange={inputArray[rowIndex][4]}
                        min={inputArray[rowIndex][5]}
                        max={inputArray[rowIndex][6]}
                        step="any"
                        />
                    </div>
                ))}
                <button className="submitBtn" type="submit">Submit</button>
                <button className="randomizeBtn dashBtn" onClick={
                    () => {
                        let arr = [];
                        for(let i = 0; i < inputArray.length; i++){
                            if(inputArray[i][1] === "number"){
                                arr.push([inputArray[i][1], inputArray[i][5], inputArray[i][6]]);
                            }else{
                                let r = parseInt(Math.random() * 2);
                                arr.push([inputArray[i][1], r === 1 ? true : false]);
                            }
                        }
                        randomizeInput(arr, sim);
                    }
                }>randomize</button>
            </form>
        );
    }
    function repeatDisplay(inputArray, containerDiv){
        return(
            <div className={containerDiv}>
                <div className="simResultLabel">Simulation Results</div>
                {inputArray.map((_, rowIndex) => (
                    <span key={rowIndex} className="simResultMiniContainer">
                        <span className="simResultBold">{inputArray[rowIndex][0]}</span>: 
                        <span className={hideSimResult ? "a" : "simResultHide"}>
                            {inputArray[rowIndex][1]}
                        </span>
                    </span>
                ))}
                <br></br>
                <button className="dashBtn simResultHideBtn" onClick={() => setHideSimResult((prev) => !prev)}>{hideSimResult ? "hide" : "show"}</button>
            </div>
        );
    }
    return(
        <div>
            {isOpen && (
                <div className="kinematicsBtns">
                    <button className="dashBtn" onClick={() => showBtn("collisionSim")}>Collision Simulation</button>
                    <button className="dashBtn" onClick={() => showBtn("graphs")}>Collision Graph</button>
                </div>
            )}
            {(isOpen && open.graphs) && (
                <div>2</div>
            )}
        </div>
    );
}

export default DashLinearM

