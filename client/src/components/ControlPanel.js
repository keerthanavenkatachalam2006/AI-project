import React, {
    useState
} from 'react';

const ControlPanel = ({
    sensorData,
    applianceStatus,
    onAdjustEnvironment,
    onSetAppliance
}) => {
    const [environmentSettings, setEnvironmentSettings] = useState({
        outsideTemp: sensorData.outsideTemp || 25,
        insideTemp: sensorData.insideTemp || 24,
        humidity: sensorData.humidity || 45,
        timeOfDay: sensorData.timeOfDay || 'afternoon'
    });

    const [manualControls, setManualControls] = useState({
        ac: {
            temperature: 24,
            status: 'off'
        },
        fan: {
            speed: 0,
            status: 'off'
        },
        lights: {
            brightness: 0,
            status: 'off'
        },
        heater: {
            temperature: 22,
            status: 'off'
        }
    });

    const handleEnvironmentChange = (field, value) => {
        const newSettings = {
            ...environmentSettings,
            [field]: value
        };
        setEnvironmentSettings(newSettings);
    };

    const handleEnvironmentSubmit = (e) => {
        e.preventDefault();
        onAdjustEnvironment(environmentSettings);
    };

    const handleManualControl = (appliance, field, value) => {
        const newControls = {
            ...manualControls,
            [appliance]: {
                ...manualControls[appliance],
                [field]: value
            }
        };
        setManualControls(newControls);
    };

    const applyManualControl = (appliance) => {
        const settings = {
            ...manualControls[appliance]
        };
        onSetAppliance(appliance, settings);
    };

    const toggleAppliance = (appliance) => {
        const currentStatus = manualControls[appliance].status;
        const newStatus = currentStatus === 'on' ? 'off' : 'on';

        const newControls = {
            ...manualControls,
            [appliance]: {
                ...manualControls[appliance],
                status: newStatus
            }
        };
        setManualControls(newControls);

        // Apply immediately
        onSetAppliance(appliance, {
            ...newControls[appliance]
        });
    };

    const getApplianceIcon = (appliance) => {
        const icons = {
            ac: '❄️',
            fan: '🌀',
            lights: '💡',
            heater: '🔥'
        };
        return icons[appliance] || '🔌';
    };

    const getApplianceColor = (appliance) => {
        const colors = {
            ac: 'linear-gradient(135deg, #667eea, #764ba2)',
            fan: 'linear-gradient(135deg, #f093fb, #f5576c)',
            lights: 'linear-gradient(135deg, #ffecd2, #fcb69f)',
            heater: 'linear-gradient(135deg, #ff9a9e, #fecfef)'
        };
        return colors[appliance] || 'linear-gradient(135deg, #a8a8a8, #6c6c6c)';
    };

    return ( <
        div className = "control-panel" > {
            /* Environment Simulation Controls */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🌍Environment Simulation < /h3> <
        p className = "card-subtitle" > Adjust environmental factors to test AI responses < /p> <
        /div>

        <
        form onSubmit = {
            handleEnvironmentSubmit
        }
        className = "grid-2" >
        <
        div className = "control-group" >
        <
        label className = "control-label" > Outside Temperature(°C) < /label> <
        input type = "number"
        className = "control-input"
        value = {
            environmentSettings.outsideTemp
        }
        onChange = {
            (e) => handleEnvironmentChange('outsideTemp', parseFloat(e.target.value))
        }
        min = "-10"
        max = "50"
        step = "0.1" /
        >
        <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Inside Temperature(°C) < /label> <
        input type = "number"
        className = "control-input"
        value = {
            environmentSettings.insideTemp
        }
        onChange = {
            (e) => handleEnvironmentChange('insideTemp', parseFloat(e.target.value))
        }
        min = "10"
        max = "40"
        step = "0.1" /
        >
        <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Humidity( % ) < /label> <
        input type = "number"
        className = "control-input"
        value = {
            environmentSettings.humidity
        }
        onChange = {
            (e) => handleEnvironmentChange('humidity', parseFloat(e.target.value))
        }
        min = "10"
        max = "90"
        step = "1" /
        >
        <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Time of Day < /label> <
        select className = "control-input"
        value = {
            environmentSettings.timeOfDay
        }
        onChange = {
            (e) => handleEnvironmentChange('timeOfDay', e.target.value)
        } >
        <
        option value = "morning" > Morning(6 - 12) < /option> <
        option value = "afternoon" > Afternoon(12 - 17) < /option> <
        option value = "evening" > Evening(17 - 21) < /option> <
        option value = "night" > Night(21 - 6) < /option> <
        /select> <
        /div>

        <
        div className = "control-group" >
        <
        button type = "submit"
        className = "btn btn-primary w-full" > 🌡️Apply Environment Changes <
        /button> <
        /div>

        <
        div className = "control-group" >
        <
        button type = "button"
        className = "btn btn-secondary w-full"
        onClick = {
            () => {
                setEnvironmentSettings({
                    outsideTemp: 25,
                    insideTemp: 24,
                    humidity: 45,
                    timeOfDay: 'afternoon'
                });
                onAdjustEnvironment({
                    outsideTemp: 25,
                    insideTemp: 24,
                    humidity: 45,
                    timeOfDay: 'afternoon'
                });
            }
        } >
        🔄Reset to Default <
        /button> <
        /div> <
        /form> <
        /div>

        {
            /* Manual Appliance Controls */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🎛️Manual Appliance Controls < /h3> <
        p className = "card-subtitle" > Override AI decisions with manual controls < /p> <
        /div>

        <
        div className = "grid-2" > {
            /* Air Conditioning */ } <
        div className = "card"
        style = {
            {
                background: getApplianceColor('ac'),
                color: 'white'
            }
        } >
        <
        div className = "card-header" >
        <
        h4 className = "card-title flex items-center gap-2" > {
            getApplianceIcon('ac')
        }
        Air Conditioning <
        /h4> <
        button className = {
            `btn ${manualControls.ac.status === 'on' ? 'btn-danger' : 'btn-success'}`
        }
        onClick = {
            () => toggleAppliance('ac')
        } >
        {
            manualControls.ac.status === 'on' ? 'Turn Off' : 'Turn On'
        } <
        /button> <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Temperature(°C) < /label> <
        input type = "range"
        className = "control-slider"
        min = "18"
        max = "30"
        step = "0.5"
        value = {
            manualControls.ac.temperature
        }
        onChange = {
            (e) => handleManualControl('ac', 'temperature', parseFloat(e.target.value))
        }
        disabled = {
            manualControls.ac.status === 'off'
        }
        /> <
        div className = "text-center mt-1" >
        <
        span className = "text-lg font-bold" > {
            manualControls.ac.temperature
        }°
        C < /span> <
        /div> <
        /div> <
        /div>

        {
            /* Fan */ } <
        div className = "card"
        style = {
            {
                background: getApplianceColor('fan'),
                color: 'white'
            }
        } >
        <
        div className = "card-header" >
        <
        h4 className = "card-title flex items-center gap-2" > {
            getApplianceIcon('fan')
        }
        Fan <
        /h4> <
        button className = {
            `btn ${manualControls.fan.status === 'on' ? 'btn-danger' : 'btn-success'}`
        }
        onClick = {
            () => toggleAppliance('fan')
        } >
        {
            manualControls.fan.status === 'on' ? 'Turn Off' : 'Turn On'
        } <
        /button> <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Speed(1 - 5) < /label> <
        input type = "range"
        className = "control-slider"
        min = "1"
        max = "5"
        step = "1"
        value = {
            manualControls.fan.speed
        }
        onChange = {
            (e) => handleManualControl('fan', 'speed', parseInt(e.target.value))
        }
        disabled = {
            manualControls.fan.status === 'off'
        }
        /> <
        div className = "text-center mt-1" >
        <
        span className = "text-lg font-bold" > {
            manualControls.fan.speed
        }
        /5</span >
        <
        /div> <
        /div> <
        /div>

        {
            /* Lights */ } <
        div className = "card"
        style = {
            {
                background: getApplianceColor('lights'),
                color: 'white'
            }
        } >
        <
        div className = "card-header" >
        <
        h4 className = "card-title flex items-center gap-2" > {
            getApplianceIcon('lights')
        }
        Lights <
        /h4> <
        button className = {
            `btn ${manualControls.lights.status === 'on' ? 'btn-danger' : 'btn-success'}`
        }
        onClick = {
            () => toggleAppliance('lights')
        } >
        {
            manualControls.lights.status === 'on' ? 'Turn Off' : 'Turn On'
        } <
        /button> <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Brightness( % ) < /label> <
        input type = "range"
        className = "control-slider"
        min = "0"
        max = "100"
        step = "5"
        value = {
            manualControls.lights.brightness
        }
        onChange = {
            (e) => handleManualControl('lights', 'brightness', parseInt(e.target.value))
        }
        disabled = {
            manualControls.lights.status === 'off'
        }
        /> <
        div className = "text-center mt-1" >
        <
        span className = "text-lg font-bold" > {
            manualControls.lights.brightness
        } % < /span> <
        /div> <
        /div> <
        /div>

        {
            /* Heater */ } <
        div className = "card"
        style = {
            {
                background: getApplianceColor('heater'),
                color: 'white'
            }
        } >
        <
        div className = "card-header" >
        <
        h4 className = "card-title flex items-center gap-2" > {
            getApplianceIcon('heater')
        }
        Heater <
        /h4> <
        button className = {
            `btn ${manualControls.heater.status === 'on' ? 'btn-danger' : 'btn-success'}`
        }
        onClick = {
            () => toggleAppliance('heater')
        } >
        {
            manualControls.heater.status === 'on' ? 'Turn Off' : 'Turn On'
        } <
        /button> <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Temperature(°C) < /label> <
        input type = "range"
        className = "control-slider"
        min = "16"
        max = "30"
        step = "0.5"
        value = {
            manualControls.heater.temperature
        }
        onChange = {
            (e) => handleManualControl('heater', 'temperature', parseFloat(e.target.value))
        }
        disabled = {
            manualControls.heater.status === 'off'
        }
        /> <
        div className = "text-center mt-1" >
        <
        span className = "text-lg font-bold" > {
            manualControls.heater.temperature
        }°
        C < /span> <
        /div> <
        /div> <
        /div> <
        /div> <
        /div>

        {
            /* Emergency Controls */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🚨Emergency Controls < /h3> <
        p className = "card-subtitle" > Quick actions
        for emergency situations < /p> <
        /div>

        <
        div className = "grid-3" >
        <
        button className = "btn btn-danger"
        onClick = {
            () => {
                Object.keys(manualControls).forEach(appliance => {
                    onSetAppliance(appliance, {
                        status: 'off'
                    });
                });
            }
        } >
        🔴Emergency Shutdown <
        /button>

        <
        button className = "btn btn-secondary"
        onClick = {
            () => {
                setManualControls({
                    ac: {
                        temperature: 24,
                        status: 'off'
                    },
                    fan: {
                        speed: 0,
                        status: 'off'
                    },
                    lights: {
                        brightness: 0,
                        status: 'off'
                    },
                    heater: {
                        temperature: 22,
                        status: 'off'
                    }
                });
                Object.keys(manualControls).forEach(appliance => {
                    onSetAppliance(appliance, {
                        status: 'off'
                    });
                });
            }
        } >
        🔄Reset All Appliances <
        /button>

        <
        button className = "btn btn-primary"
        onClick = {
            () => {
                onAdjustEnvironment({
                    outsideTemp: 25,
                    insideTemp: 24,
                    humidity: 45,
                    timeOfDay: 'afternoon'
                });
                setEnvironmentSettings({
                    outsideTemp: 25,
                    insideTemp: 24,
                    humidity: 45,
                    timeOfDay: 'afternoon'
                });
            }
        } >
        🌡️Reset Environment <
        /button> <
        /div> <
        /div> <
        /div>
    );
};

export default ControlPanel;