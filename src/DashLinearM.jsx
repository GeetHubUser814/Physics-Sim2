import React, {useEffect, useRef, useState} from 'react';
import Mather from './Mather';
import LinearMGuess from './LinearMGuess';

function DashLinearM() {
    const [isOpen, setIsOpen] = useState(true);
    const [isRunning, setIsRunning] = useState(false);
    const [open, setOpen] = useState({
        collisionGuess: false,
        graphs: false,
    });

    function showBtn(key) {
        for (let i = 0; i < Object.keys(open).length; i++) {
            if (key === Object.keys(open)[i]) {
                setOpen((prev) => ({
                    ...Object.fromEntries(Object.keys(open).map(k => [k, false])),
                    [key]: !prev[key]
                }));
            }
        }
    }

    return(
        <div>
            {isOpen && (
                <div className="kinematicsBtns">
                    <button className="dashBtn" onClick={() => showBtn("collisionGuess")}>Guess the Collision</button>
                    <button className="dashBtn" onClick={() => showBtn("graphs")}>Graphs</button>
                </div>
            )}
            {(isOpen && open.collisionGuess) && (
                <LinearMGuess/>
            )}

        </div>
    );
}

export default DashLinearM

