import React, {useState, useEffect} from 'react';
import DashKinematics from './DashKinematics';
import DashForce from './DashForce';
import DashWEP from './DashWEP';
import DashLinearM from './DashLinearM';

function DashBoard(){

    const [hideName, setHideName] = useState("kinematics");
    const [isOpen, setIsOpen] = useState(true);
    const hideFunc = (event, String) => {
        if(String === "kinematics" || String === "force" || String === "work" || String === "linear"){
            setHideName(String);
        }
    };
    const kinematicsHide = (e) => hideFunc(e, "kinematics");
    const forceHide = (e) => hideFunc(e, "force");
    const workHide = (e) => hideFunc(e, "work");
    const linearHide = (e) => hideFunc(e, "linear");

    useEffect(() => {
        window.addEventListener("kinCanvas", kinematicsHide);
        window.addEventListener("forceCanvas", forceHide);
        window.addEventListener("WEPCanvas", workHide);
        window.addEventListener("LinearMCanvas", linearHide);

        return () => {
            window.removeEventListener("kinCanvas", kinematicsHide);
            window.removeEventListener("forceCanvas", forceHide);
            window.removeEventListener("WEPCanvas", workHide);
            window.removeEventListener("LinearMCanvas", linearHide);
        }
    }, []);

    const [insideDashShow, setInsideDashShow] = useState(true);
    function hideShowDash(){
        setIsOpen(!isOpen);
        const dashOpenClose = new CustomEvent("dashOpenClose");
        window.dispatchEvent(dashOpenClose);
    }


    const kStyle = {position: "absolute", display: hideName === "kinematics" ? "flex" : "none"};
    const fStyle = {position: "absolute", display: hideName === "force" ? "flex" : "none"};
    const wStyle = {position: "absolute", display: hideName === "work" ? "flex" : "none"};
    const lStyle = {position: "absolute", display: hideName === "linear" ? "flex" : "none"};
    return(
        <div className={isOpen ? "dashOpen" : "dashClose"}>
            <div className={isOpen ? "dashArrowOpen" : "dashArrowClose"} data-label="" bob="" onClick={hideShowDash}></div>
            <div style={kStyle}>
                <DashKinematics />
            </div>
            <div style={fStyle}>
                <DashForce />
            </div>
            <div style={wStyle}>
                <DashWEP />
            </div>
            <div style={lStyle}>
                <DashLinearM/>
            </div>
        </div>
    );
}
export default DashBoard