import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Vector } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';

function WEPGraphContainer() {
    const [graphShow, setGraphShow] = useState({
        spring: false,
        grav: false,
        friction: false,
        power: false,
    });
    return (
        <div>
            <div className="graphBtns">
                <button className="dashBtn">Spring v </button>
            </div>
        </div>
    );
}
export default WEPGraphContainer