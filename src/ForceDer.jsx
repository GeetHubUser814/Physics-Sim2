import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import 'katex/dist/katex.min.css';

function ForceDer({eq}){

    const [dimensions, setDimensions] = useState({ width: window.innerWidth * 0.6, height: window.innerHeight * 0.5})
    useEffect(() => {
        window.addEventListener('resize', () => {
            setDimensions({
                width: window.innerWidth * 0.6,
                height: window.innerHeight * 0.5
            });
        });
    }, []);
    function createRectangle(center, width, height) {
        const points = [
            [center[0] - width / 2, center[1] + height / 2],
            [center[0] + width / 2, center[1] + height / 2],
            [center[0] + width / 2, center[1] - height / 2],
            [center[0] - width / 2, center[1] - height / 2]
        ];
        return points;
    }
    function latex(at, tex, color) {
        return (
            <LaTeX
                at={at}
                tex={tex}
                color={color}
            />
        );
    }
    const pts1 = createRectangle([0, -1], 1.5, 1.5);


    const [show, setShow] = useState({
        fma: eq === "fma" ? true : false,
        cm: eq === "cm" ? true : false,
        spring: eq === "spring" ? true : false,
        fg: eq === "fg" ? true : false,
        fBigG: eq === "fBigG" ? true : false,
        cent: eq === "cent" ? true : false
    });

    function writeDerivation(title, subAndTxt){

        return(
            <div className="derTxt">
                <p className="derTxtTitle">{title}</p>
                {subAndTxt.map((_, rowIndex) => (
                    <div className="derTxtChunk" key={rowIndex}>
                        <p className="derTxtSubHeading">{subAndTxt[rowIndex][0]}</p>
                        <p className="derTxtREAL">{subAndTxt[rowIndex][1]}</p>
                    </div>                    
                ))}
            </div>
        );
    }
    function eqSelector(inputArray){
        return(
            <div className="kinematicsEqList">
                {inputArray.map((_, rowIndex) => (
                    <div className="kinematicsEqSelector" key={rowIndex}>
                        <button className="dashBtn" onClick={() => setShow(prevState => ({...false, [inputArray[rowIndex][1]]: true}))}>{inputArray[rowIndex][0]}</button>
                    </div>
                ))}
            </div>
        );
    }
    return(
        <div className="der">
            {(show.fma) && (
                writeDerivation(
                    <span>Newton's Second Law: <Mather math="\sum F = ma"/></span>,
                    [
                        [<span></span>, 
                            <span>
                                The sum of all the forces acting on an object equals
                                the mass of the object times its acceleration. It is also
                                commonly written as <Mather math="a = \frac{\sum F}{m}"/>, showing
                                that the acceleration of an object is directly related to the net force acting on it,
                                and its acceleration is also inversely related to its mass.
                                <div className="derivationMafs">
                                    <Mafs width={dimensions.width * 0.4} height={dimensions.height * 0.6}>
                                        <Polygon
                                            points={pts1}
                                        />
                                        <Vector
                                            tail={[0 + 1.5 / 2, 0 + 1.5 / 2 - 1]}
                                            tip={[2, 2 - 1]}
                                        />
                                        {latex([1.5 + 1, 1.5 + 1 - 1], "F_{1}")}
                                        <Vector
                                            tail={[0 - 1.5 / 2, 0 - 1]}
                                            tip={[0 - 3, 0 - 1]}
                                        />
                                        {latex([-4, 0 - 1], "F_2")}
                                    </Mafs>
                                </div>
                            </span>
                        ]
                    ],
                )
            )}
            {(show.cm) && (
                writeDerivation(
                    <span></span>,
                    [
                        [<span></span>, 
                            <span>

                            </span>,
                        ]
                    ],
                )
            )}
            {(show.spring) && (
                writeDerivation(
                    <span></span>,
                    [
                        [<span></span>, 
                            <span>

                            </span>,
                        ]
                    ],
                )
            )}
            {(show.fg) && (
                writeDerivation(
                    <span></span>,
                    [
                        [<span></span>, 
                            <span>

                            </span>,
                        ]
                    ],
                )
            )}
            {(show.fBigG) && (
                writeDerivation(
                    <span></span>,
                    [
                        [<span></span>, 
                            <span>

                            </span>,
                        ]
                    ],
                )
            )}
            {(show.cent) && (
                writeDerivation(
                    <span></span>,
                    [
                        [<span></span>, 
                            <span>

                            </span>,
                        ]
                    ],
                )
            )}

            {eqSelector([
                ["newton's second law", "fma"],
                ["center of mass", "cm"],
                ["spring force", "spring"],
                ["uniform force of gravity", "fg"],
                ["force of gravity", "fBigG"],
                ["centripetal force", "cent"],
            ])}
        </div>
    );
}

export default ForceDer
