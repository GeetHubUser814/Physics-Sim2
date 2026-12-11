import { Mafs, Coordinates, Plot, Theme, useMovablePoint, Line, Text, Point, Circle, Polygon, Vector, vec, LaTeX } from "mafs";
import React, { useEffect, useRef, useState } from 'react';
import Mather from './Mather';
import 'katex/dist/katex.min.css';

function WEPG_FD(){
    function manyPtsGraph(){
        return(
            <Mafs>
                <Coordinates.Cartesian/>
            </Mafs>
        );
    }
    return(
        <div>
            {manyPtsGraph()}
        </div>
    );
}
export default WEPG_FD