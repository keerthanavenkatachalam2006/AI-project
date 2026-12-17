import React from 'react';

const Dashboard = ({
    sensorData,
    applianceStatus,
    aiDecision
}) => {
    const getApplianceIcon = (appliance) => {
        const icons = {
            ac: '❄️',
            fan: '🌀',
            lights: '💡',
            heater: '🔥'
        };
        return icons[appliance] || '🔌';
    };

    const getApplianceStatus = (appliance) => {
        if (!applianceStatus[appliance]) return 'Unknown';
        return applianceStatus[appliance].status === 'on' ? 'On' : 'Off';
    };

    const getComfortScore = () => {
        if (!sensorData.insideTemp || !sensorData.humidity) return 0;

        const tempScore = Math.max(0, 100 - Math.abs(sensorData.insideTemp - 24) * 10);
        const humidityScore = Math.max(0, 100 - Math.abs(sensorData.humidity - 45) * 2);
        return Math.round((tempScore + humidityScore) / 2);
    };

    const getEnergyEfficiency = () => {
        if (!sensorData.outsideTemp || !sensorData.insideTemp) return 0;

        const gap = Math.abs(sensorData.outsideTemp - sensorData.insideTemp);
        return Math.max(0, Math.round(100 - gap * 5));
    };

    return ( <
        div className = "dashboard" >
        <
        div className = "grid-2" > {
            /* AI Decision Card */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🤖AI Decision Engine < /h3> <
        span className = "text-sm text-gray-600" > {
            aiDecision ? new Date(aiDecision.timestamp).toLocaleTimeString() : 'No recent decisions'
        } <
        /span> <
        /div>

        {
            aiDecision ? ( <
                div className = "ai-decision" >
                <
                h4 > Latest AI Decision < /h4> <
                div className = "grid-2 mt-2" > {
                    Object.entries(aiDecision).map(([key, value]) => {
                        if (key === 'timestamp' || key === 'reasoning') return null;
                        return ( <
                            div key = {
                                key
                            }
                            className = "text-center" >
                            <
                            div className = "text-sm opacity-90" > {
                                key.toUpperCase()
                            } < /div> <
                            div className = "font-bold" > {
                                value.action || value.speed || value.brightness || value.temperature || 'N/A'
                            } <
                            /div> <
                            /div>
                        );
                    })
                } <
                /div>

                {
                    aiDecision.reasoning && ( <
                        div className = "ai-reasoning" >
                        <
                        h4 > AI Reasoning: < /h4> <
                        ul > {
                            aiDecision.reasoning.map((reason, index) => ( <
                                li key = {
                                    index
                                } > {
                                    reason
                                } < /li>
                            ))
                        } <
                        /ul> <
                        /div>
                    )
                } <
                /div>
            ) : ( <
                div className = "text-center text-gray-500 py-4" >
                Waiting
                for AI decisions...
                <
                /div>
            )
        } <
        /div>

        {
            /* Comfort Score Card */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🏠Home Comfort Score < /h3> <
        /div> <
        div className = "text-center" >
        <
        div className = "text-4xl font-bold text-blue-600 mb-2" > {
            getComfortScore()
        } %
        <
        /div> <
        div className = "text-sm text-gray-600" >
        Based on temperature and humidity <
        /div> <
        div className = "mt-4" >
        <
        div className = "w-full bg-gray-200 rounded-full h-2" >
        <
        div className = "bg-blue-600 h-2 rounded-full transition-all duration-500"
        style = {
            {
                width: `${getComfortScore()}%`
            }
        } >
        < /div> <
        /div> <
        /div> <
        /div> <
        /div> <
        /div>

        {
            /* Sensor Data Grid */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🌡️Current Environment < /h3> <
        span className = "text-sm text-gray-600" > {
            sensorData.timestamp ? new Date(sensorData.timestamp).toLocaleString() : 'No data'
        } <
        /span> <
        /div> <
        div className = "sensor-grid" >
        <
        div className = "sensor-item" >
        <
        div className = "sensor-label" > Outside Temperature < /div> <
        div className = "sensor-value" > {
            sensorData.outsideTemp ? `${sensorData.outsideTemp}°C` : 'N/A'
        } <
        /div> <
        /div> <
        div className = "sensor-item" >
        <
        div className = "sensor-label" > Inside Temperature < /div> <
        div className = "sensor-value" > {
            sensorData.insideTemp ? `${sensorData.insideTemp}°C` : 'N/A'
        } <
        /div> <
        /div> <
        div className = "sensor-item" >
        <
        div className = "sensor-label" > Humidity < /div> <
        div className = "sensor-value" > {
            sensorData.humidity ? `${sensorData.humidity}%` : 'N/A'
        } <
        /div> <
        /div> <
        div className = "sensor-item" >
        <
        div className = "sensor-label" > Weather < /div> <
        div className = "sensor-value" > {
            sensorData.weather ? sensorData.weather.charAt(0).toUpperCase() + sensorData.weather.slice(1) : 'N/A'
        } <
        /div> <
        /div> <
        /div> <
        /div>

        {
            /* Appliance Status Grid */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🔌Appliance Status < /h3> <
        /div> <
        div className = "grid-4" > {
            Object.entries(applianceStatus).map(([appliance, status]) => ( <
                div key = {
                    appliance
                }
                className = {
                    `appliance-card ${status.status === 'off' ? 'off' : ''}`
                } >
                <
                div className = "appliance-icon" > {
                    getApplianceIcon(appliance)
                } <
                /div> <
                div className = "appliance-name" > {
                    appliance.toUpperCase()
                } <
                /div> <
                div className = "appliance-status" > {
                    getApplianceStatus(appliance)
                } <
                /div> {
                    status.status === 'on' && ( <
                        div className = "mt-2 text-xs opacity-90" > {
                            appliance === 'ac' && `Temp: ${status.temperature}°C`
                        } {
                            appliance === 'fan' && `Speed: ${status.speed}/5`
                        } {
                            appliance === 'lights' && `Brightness: ${status.brightness}%`
                        } {
                            appliance === 'heater' && `Temp: ${status.temperature}°C`
                        } <
                        /div>
                    )
                } <
                /div>
            ))
        } <
        /div> <
        /div>

        {
            /* Energy Efficiency */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > ⚡Energy Efficiency < /h3> <
        /div> <
        div className = "grid-2" >
        <
        div className = "text-center" >
        <
        div className = "text-3xl font-bold text-green-600 mb-2" > {
            getEnergyEfficiency()
        } %
        <
        /div> <
        div className = "text-sm text-gray-600" >
        Efficiency Score <
        /div> <
        div className = "mt-2" >
        <
        div className = "w-full bg-gray-200 rounded-full h-2" >
        <
        div className = "bg-green-600 h-2 rounded-full transition-all duration-500"
        style = {
            {
                width: `${getEnergyEfficiency()}%`
            }
        } >
        < /div> <
        /div> <
        /div> <
        /div> <
        div className = "text-center" >
        <
        div className = "text-3xl font-bold text-orange-600 mb-2" > {
            sensorData.outsideTemp && sensorData.insideTemp ?
            Math.abs(sensorData.outsideTemp - sensorData.insideTemp).toFixed(1) : 'N/A'
        }°
        C <
        /div> <
        div className = "text-sm text-gray-600" >
        Temperature Gap <
        /div> <
        div className = "text-xs text-gray-500 mt-1" >
        Lower gap = Better efficiency <
        /div> <
        /div> <
        /div> <
        /div> <
        /div>
    );
};

export default Dashboard;