import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import LinearMElastic from './LinearMElastic';
import LinearMInelastic from './LinearMInelastic.jsx';
import LinearMPerfectlyInelastic from './LinearMPerfectlyInelastic';
import 'katex/dist/katex.min.css';

function LinearMGuess(){
    
    const [elasticness, setElasticness] = useState({
        elastic: false,
        inelastic: false,
        perfectlyInelastic: false,
    });
    const questionNumber = useState(1);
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
    return(
        <div>
            {(elasticness.elastic) && (
                <LinearMElastic/>
            )}
            {(elasticness.inelastic) && (
                <LinearMInelastic/>
            )}
            {(elasticness.perfectlyInelastic) && (
                <LinearMPerfectlyInelastic/>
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