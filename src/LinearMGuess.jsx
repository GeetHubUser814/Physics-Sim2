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
        randomQuestionType();
        setQuestionNumber((prev) => (prev + 1));
    }
    function checkAnswer(answer){
        for(let i = 0; i < Object.keys(elasticness).length; i++){
            const key = Object.keys(elasticness)[i];
            if(elasticness[key]){
                if(answer === key){
                    console.log("ggez");
                    setIsCorrect(true);
                }else{
                    console.log("wrong");
                    setIsCorrect(false);
                }
            }
        }
    }
    const [rand, setRand] = useState(0);
    const collisionTypes = ["horizontal", "pendulum", "friction", "bounce", "explosion"];
    const [collisionType, setCollisionType] = useState(collisionTypes[rand]);
    useEffect(() => {
        setRand(Math.floor(Math.random() * 5));
        setCollisionType(collisionTypes[rand]);
    }, [questionNumber]);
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
                <button className="dashBtn" onClick={() => checkAnswer("elastic")}>elastic</button>
                <button className="dashBtn" onClick={() => checkAnswer("inelastic")}>inelastic</button>
                <button className="dashBtn" onClick={() => checkAnswer("perfectlyInelastic")}>perfectly inelastic</button>
                <button className="dashBtn questionBtn" onClick={() => getQuestion()}>give me a question!</button>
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