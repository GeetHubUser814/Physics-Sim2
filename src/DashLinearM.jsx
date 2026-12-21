import React, {useEffect, useRef, useState} from 'react';
import Mather from './Mather';
import LM_MomentumD from './LM_MomentumD';
import LM_CollisionD from './LM_CollisionD';
import LM_Graphs from './LM_Graphs';

function DashLinearM() {
    const [isOpen, setIsOpen] = useState(true);
    const [isRunning, setIsRunning] = useState(false);
    const [open, setOpen] = useState({
        momentumDiagram: false,
        collisionDiagram: false,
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
                    <button className="dashBtn" onClick={() => showBtn("momentumDiagram")}>Momentum Diagram</button>
                    <button className="dashBtn" onClick={() => showBtn("collisionDiagram")}>Collision Diagram</button>
                    <button className="dashBtn" onClick={() => showBtn("graphs")}>Graphs</button>
                </div>
            )}
            {open.momentumDiagram && (
                <LM_MomentumD/>
            )}
            {open.collisionDiagram && (
                <LM_CollisionD/>
            )}
            {open.graphs && (
                <LM_Graphs/>
            )}
        </div>
    );
}

export default DashLinearM

