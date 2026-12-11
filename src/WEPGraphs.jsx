import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Vector } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import WEPG_FD from './WEPG_FD';
import WEPG_PT from './WEPG_PT';
import WEPG_WT from './WEPG_WT';

function WEPGraphs() {
    const [graphShow, setGraphShow] = useState({
        forceDisplacement: true,
        powerTime: false,
        workTime: false,
    });
    function showBtn(key) {
        for (let i = 0; i < Object.keys(graphShow).length; i++) {
            if (key === Object.keys(graphShow)[i]) {
                setGraphShow((prev) => ({
                    ...Object.fromEntries(Object.keys(graphShow).map(k => [k, false])),
                    [key]: true,
                }));
            }
        }
    }

    return (
        <div>
            {(graphShow.forceDisplacement || graphShow.powerTime || graphShow.workTime) && (
                <div className="graphSelecter">
                    <button className="graphSelecterBtn" onClick={() => showBtn("forceDisplacement")}>force vs displacement</button>
                    <button className="graphSelecterBtn" onClick={() => showBtn("powerTime")}>power vs time</button>
                    <button className="graphSelecterBtn" onClick={() => showBtn("workTime")}>work vs time</button>
                </div>
            )}
            {(graphShow.forceDisplacement) && (
                <div className="forceFBDContainer">
                    <WEPG_FD/>
                </div>
            )}
            {(graphShow.powerTime) && (
                <div className="forceFBDContainer">
                    <WEPG_PT/>
                </div>            )}
            {(graphShow.workTime) && (
                <div className="forceFBDContainer">
                    <WEPG_WT/>
                </div>            )}
        </div>
    );
}
export default WEPGraphs