import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import LinearMCollision from './LinearMCollision';
import 'katex/dist/katex.min.css';

function LinearMGuess(){
    
    const [elasticness, setElasticness] = useState({
        elastic: false,
        inelastic: false,
        perfectlyInelastic: false,
    });
    const [questionNumber, setQuestionNumber] = useState(1);
    const [isCorrect, setIsCorrect] = useState(null);
    function randomQuestionType(){
        const rand = Math.floor(Math.random() * 3);
        if(rand === 0){
            setElasticness({
                elastic: true,
                inelastic: false,
                perfectlyInelastic: false,
            });
        }else if(rand === 1){
            setElasticness({
                elastic: false,
                inelastic: true,
                perfectlyInelastic: false,
            });
        }else{
            setElasticness({
                elastic: false,
                inelastic: false,
                perfectlyInelastic: true,
            });
        }
    }
    function getQuestion(){
        setIsCorrect(null);
        setElasticnessGuess(null);
        randomQuestionType();
        setQuestionNumber((prev) => (prev + 1));
    }
    function checkAnswer(answer){
        console.log(kineticEnergyLoss);
        for(let i = 0; i < Object.keys(elasticness).length; i++){
            const key = Object.keys(elasticness)[i];
            if(elasticness[key]){
                if(answer === key && kineticEnergyLoss === kineticEnergyLossGuess){
                    setIsCorrect(true);
                }else{
                    setIsCorrect(false);
                }
            }
        }
    }
    const [elasticnessGuess, setElasticnessGuess] = useState(null);
    const [kineticEnergyLoss, setKineticEnergyLoss] = useState(null);
    const [kineticEnergyLossGuess, setKineticEnergyLossGuess] = useState(null);
    const [rand, setRand] = useState(0);
    const collisionTypes = ["horizontal", "pendulum", "friction", "bounce", "explosion"];
    const [collisionType, setCollisionType] = useState(collisionTypes[rand]);
    useEffect(() => {
        setRand(Math.floor(Math.random() * 5));
        setKineticEnergyLoss(Math.floor(Math.random() * 100));
        setCollisionType(collisionTypes[rand]);
    }, [questionNumber]);
    const handleInputChange = (e) => {
        const {name, value, type} = e.target;
        const finalValue = type === 'number' ? Number(value) : value;
        setKineticEnergyLossGuess(finalValue);
    }
    return(
        <div>
            {(elasticness.elastic) && (
                <LinearMCollision e={"elastic"} type={collisionType}/>
            )}
            {(elasticness.inelastic) && (
                <LinearMCollision e={"inelastic"} type={collisionType}/>
            )}
            {(elasticness.perfectlyInelastic) && (
                <LinearMCollision e={"perfectly inelastic"} type={collisionType}/>
            )}
            <div className="containerForm">
                <button className={elasticnessGuess != "elastic" ? "dashBtn" : "guessAnswerHighlight dashBtn"} onClick={() => setElasticnessGuess("elastic")}>elastic</button>
                <button className={elasticnessGuess != "inelastic" ? "dashBtn" : "guessAnswerHighlight dashBtn"} onClick={() => setElasticnessGuess("inelastic")}>inelastic</button>
                <button className={elasticnessGuess != "perfectlyInelastic" ? "dashBtn" : "guessAnswerHighlight dashBtn"} onClick={() => setElasticnessGuess("perfectlyInelastic")}>perfectly inelastic</button>
                <button className="dashBtn questionBtn" onClick={() => getQuestion()}>give me a question!</button>
                <form className="inputDiv" onSubmit={(e) => {e.preventDefault()}}>
                    <label>kinetic energy loss {kineticEnergyLoss}, {kineticEnergyLossGuess}: </label>
                    <input
                        type="number"
                        name="kineticEnergyLoss"
                        value={kineticEnergyLossGuess}
                        onChange={handleInputChange}
                    />
                    <button className=" dashBtn guessSubmitBtn" onClick={() => checkAnswer(elasticnessGuess)} type="submit">submit</button>
                </form>
            </div>
            {(isCorrect) && (
                <div>
                    CORRECT!
                </div>
            )}
            
        </div>
    );
}
export default LinearMGuess