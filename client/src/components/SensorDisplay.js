import React, {
    useState,
    useEffect
} from 'react';

const SensorDisplay = ({
    sensorData,
    onAdjustEnvironment
}) => {
    const [simulationMode, setSimulationMode] = useState(false);
    const [simulationSettings, setSimulationSettings] = useState({
        temperatureVariation: 2,
        humidityVariation: 10,
        weatherChangeInterval: 30,
        timeSpeed: 1
    });

    const getSensorIcon = (sensor) => {
        const icons = {
            temperature: '🌡️',
            humidity: '💧',
            weather: '🌤️',
            time: '🕐'
        };
        return icons[sensor] || '📊';
    };

    const getSensorColor = (sensor, value) => {
        switch (sensor) {
            case 'temperature':
                if (value < 20) return '#3b82f6'; // Blue - Cold
                if (value > 30) return '#ef4444'; // Red - Hot
                return '#10b981'; // Green - Optimal
            case 'humidity':
                if (value < 30) return '#f59e0b'; // Orange - Low
                if (value > 70) return '#8b5cf6'; // Purple - High
                return '#10b981'; // Green - Optimal
            case 'weather':
                const weatherColors = {
                    'sunny': '#fbbf24',
                    'cloudy': '#6b7280',
                    'rainy': '#3b82f6',
                    'stormy': '#1f2937'
                };
                return weatherColors[value] || '#6b7280';
            default:
                return '#6b7280';
        }
    };

    const getSensorStatus = (sensor, value) => {
        switch (sensor) {
            case 'temperature':
                if (value < 18) return 'Very Cold';
                if (value < 22) return 'Cold';
                if (value > 28) return 'Hot';
                if (value > 32) return 'Very Hot';
                return 'Comfortable';
            case 'humidity':
                if (value < 30) return 'Low Humidity';
                if (value > 70) return 'High Humidity';
                return 'Optimal Humidity';
            case 'weather':
                return value.charAt(0).toUpperCase() + value.slice(1);
            case 'time':
                return value.charAt(0).toUpperCase() + value.slice(1);
            default:
                return 'Normal';
        }
    };

    const getWeatherIcon = (weather) => {
        const icons = {
            'sunny': '☀️',
            'cloudy': '☁️',
            'rainy': '🌧️',
            'stormy': '⛈️'
        };
        return icons[weather] || '🌤️';
    };

    const getTimeIcon = (timeOfDay) => {
        const icons = {
            'morning': '🌅',
            'afternoon': '☀️',
            'evening': '🌆',
            'night': '🌙'
        };
        return icons[timeOfDay] || '🕐';
    };

    const handleSimulationChange = (field, value) => {
        setSimulationSettings(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const startSimulation = () => {
        setSimulationMode(true);
        // In a real implementation, this would start a simulation loop
        console.log('Starting sensor simulation...');
    };

    const stopSimulation = () => {
        setSimulationMode(false);
        console.log('Stopping sensor simulation...');
    };

    const resetSensors = () => {
        onAdjustEnvironment({
            outsideTemp: 25,
            insideTemp: 24,
            humidity: 45,
            timeOfDay: 'afternoon'
        });
    };

    const simulateWeatherChange = () => {
        const weathers = ['sunny', 'cloudy', 'rainy', 'stormy'];
        const randomWeather = weathers[Math.floor(Math.random() * weathers.length)];

        // Simulate weather effects
        let tempChange = 0;
        let humidityChange = 0;

        switch (randomWeather) {
            case 'sunny':
                tempChange = 2;
                humidityChange = -5;
                break;
            case 'cloudy':
                tempChange = 0;
                humidityChange = 0;
                break;
            case 'rainy':
                tempChange = -1;
                humidityChange = 10;
                break;
            case 'stormy':
                tempChange = -2;
                humidityChange = 15;
                break;
        }

        onAdjustEnvironment({
            outsideTemp: sensorData.outsideTemp + tempChange,
            insideTemp: sensorData.insideTemp,
            humidity: Math.max(10, Math.min(90, sensorData.humidity + humidityChange)),
            timeOfDay: sensorData.timeOfDay
        });
    };

    const simulateTimeChange = () => {
        const times = ['morning', 'afternoon', 'evening', 'night'];
        const currentIndex = times.indexOf(sensorData.timeOfDay);
        const nextIndex = (currentIndex + 1) % times.length;

        onAdjustEnvironment({
            outsideTemp: sensorData.outsideTemp,
            insideTemp: sensorData.insideTemp,
            humidity: sensorData.humidity,
            timeOfDay: times[nextIndex]
        });
    };

    const simulateTemperatureChange = (direction) => {
        const change = direction === 'up' ? 1 : -1;
        onAdjustEnvironment({
            outsideTemp: sensorData.outsideTemp + change,
            insideTemp: sensorData.insideTemp,
            humidity: sensorData.humidity,
            timeOfDay: sensorData.timeOfDay
        });
    };

    const simulateHumidityChange = (direction) => {
        const change = direction === 'up' ? 5 : -5;
        onAdjustEnvironment({
            outsideTemp: sensorData.outsideTemp,
            insideTemp: sensorData.insideTemp,
            humidity: Math.max(10, Math.min(90, sensorData.humidity + change)),
            timeOfDay: sensorData.timeOfDay
        });
    };

    return ( <
        div className = "sensor-display" > {
            /* Current Sensor Values */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🌡️Live Sensor Data < /h3> <
        span className = "text-sm text-gray-600" >
        Last updated: {
            sensorData.timestamp ? new Date(sensorData.timestamp).toLocaleString() : 'Never'
        } <
        /span> <
        /div>

        <
        div className = "grid-4" > {
            /* Outside Temperature */ } <
        div className = "sensor-item"
        style = {
            {
                background: getSensorColor('temperature', sensorData.outsideTemp)
            }
        } >
        <
        div className = "sensor-icon" > {
            getSensorIcon('temperature')
        } < /div> <
        div className = "sensor-label" > Outside Temp < /div> <
        div className = "sensor-value" > {
            sensorData.outsideTemp ? `${sensorData.outsideTemp}°C` : 'N/A'
        } <
        /div> <
        div className = "sensor-status" > {
            getSensorStatus('temperature', sensorData.outsideTemp)
        } <
        /div> <
        /div>

        {
            /* Inside Temperature */ } <
        div className = "sensor-item"
        style = {
            {
                background: getSensorColor('temperature', sensorData.insideTemp)
            }
        } >
        <
        div className = "sensor-icon" > {
            getSensorIcon('temperature')
        } < /div> <
        div className = "sensor-label" > Inside Temp < /div> <
        div className = "sensor-value" > {
            sensorData.insideTemp ? `${sensorData.insideTemp}°C` : 'N/A'
        } <
        /div> <
        div className = "sensor-status" > {
            getSensorStatus('temperature', sensorData.insideTemp)
        } <
        /div> <
        /div>

        {
            /* Humidity */ } <
        div className = "sensor-item"
        style = {
            {
                background: getSensorColor('humidity', sensorData.humidity)
            }
        } >
        <
        div className = "sensor-icon" > {
            getSensorIcon('humidity')
        } < /div> <
        div className = "sensor-label" > Humidity < /div> <
        div className = "sensor-value" > {
            sensorData.humidity ? `${sensorData.humidity}%` : 'N/A'
        } <
        /div> <
        div className = "sensor-status" > {
            getSensorStatus('humidity', sensorData.humidity)
        } <
        /div> <
        /div>

        {
            /* Weather */ } <
        div className = "sensor-item"
        style = {
            {
                background: getSensorColor('weather', sensorData.weather)
            }
        } >
        <
        div className = "sensor-icon" > {
            getWeatherIcon(sensorData.weather)
        } < /div> <
        div className = "sensor-label" > Weather < /div> <
        div className = "sensor-value" > {
            sensorData.weather ? sensorData.weather.charAt(0).toUpperCase() + sensorData.weather.slice(1) : 'N/A'
        } <
        /div> <
        div className = "sensor-status" > {
            getSensorStatus('weather', sensorData.weather)
        } <
        /div> <
        /div> <
        /div>

        {
            /* Time of Day */ } <
        div className = "mt-4 text-center" >
        <
        div className = "sensor-item inline-block"
        style = {
            {
                background: getSensorColor('time', sensorData.timeOfDay)
            }
        } >
        <
        div className = "sensor-icon" > {
            getTimeIcon(sensorData.timeOfDay)
        } < /div> <
        div className = "sensor-label" > Time of Day < /div> <
        div className = "sensor-value" > {
            sensorData.timeOfDay ? sensorData.timeOfDay.charAt(0).toUpperCase() + sensorData.timeOfDay.slice(1) : 'N/A'
        } <
        /div> <
        /div> <
        /div> <
        /div>

        {
            /* Manual Sensor Controls */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🎛️Manual Sensor Controls < /h3> <
        p className = "card-subtitle" > Manually adjust sensor values
        for testing < /p> <
        /div>

        <
        div className = "grid-2" > {
            /* Temperature Controls */ } <
        div className = "control-group" >
        <
        h4 className = "text-lg font-semibold mb-3" > 🌡️Temperature Control < /h4> <
        div className = "grid-2 gap-4" >
        <
        div >
        <
        label className = "control-label" > Outside Temperature < /label> <
        div className = "flex items-center gap-2" >
        <
        button className = "btn btn-secondary"
        onClick = {
            () => simulateTemperatureChange('down')
        } >
        -
        <
        /button> <
        span className = "text-lg font-semibold min-w-[80px] text-center" > {
            sensorData.outsideTemp
        }°
        C <
        /span> <
        button className = "btn btn-secondary"
        onClick = {
            () => simulateTemperatureChange('up')
        } >
        +
        <
        /button> <
        /div> <
        /div>

        <
        div >
        <
        label className = "control-label" > Inside Temperature < /label> <
        div className = "flex items-center gap-2" >
        <
        button className = "btn btn-secondary"
        onClick = {
            () => onAdjustEnvironment({
                ...sensorData,
                insideTemp: sensorData.insideTemp - 1
            })
        } >
        -
        <
        /button> <
        span className = "text-lg font-semibold min-w-[80px] text-center" > {
            sensorData.insideTemp
        }°
        C <
        /span> <
        button className = "btn btn-secondary"
        onClick = {
            () => onAdjustEnvironment({
                ...sensorData,
                insideTemp: sensorData.insideTemp + 1
            })
        } >
        +
        <
        /button> <
        /div> <
        /div> <
        /div> <
        /div>

        {
            /* Humidity Controls */ } <
        div className = "control-group" >
        <
        h4 className = "text-lg font-semibold mb-3" > 💧Humidity Control < /h4> <
        div className = "flex items-center gap-2" >
        <
        button className = "btn btn-secondary"
        onClick = {
            () => simulateHumidityChange('down')
        } >
        -
        <
        /button> <
        span className = "text-lg font-semibold min-w-[80px] text-center" > {
            sensorData.humidity
        } %
        <
        /span> <
        button className = "btn btn-secondary"
        onClick = {
            () => simulateHumidityChange('up')
        } >
        +
        <
        /button> <
        /div> <
        /div> <
        /div> <
        /div>

        {
            /* Simulation Controls */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🤖Simulation Controls < /h3> <
        p className = "card-subtitle" > Automated sensor simulation
        for testing < /p> <
        /div>

        <
        div className = "grid-2" > {
            /* Simulation Settings */ } <
        div >
        <
        h4 className = "text-lg font-semibold mb-3" > Simulation Parameters < /h4>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Temperature Variation(±°C) < /label> <
        input type = "range"
        className = "control-slider"
        min = "0"
        max = "5"
        step = "0.5"
        value = {
            simulationSettings.temperatureVariation
        }
        onChange = {
            (e) => handleSimulationChange('temperatureVariation', parseFloat(e.target.value))
        }
        /> <
        div className = "text-center mt-1" >
        <
        span className = "text-sm font-semibold" > ±{
            simulationSettings.temperatureVariation
        }°
        C < /span> <
        /div> <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Humidity Variation(± % ) < /label> <
        input type = "range"
        className = "control-slider"
        min = "0"
        max = "20"
        step = "1"
        value = {
            simulationSettings.humidityVariation
        }
        onChange = {
            (e) => handleSimulationChange('humidityVariation', parseInt(e.target.value))
        }
        /> <
        div className = "text-center mt-1" >
        <
        span className = "text-sm font-semibold" > ±{
            simulationSettings.humidityVariation
        } % < /span> <
        /div> <
        /div>

        <
        div className = "control-group" >
        <
        label className = "control-label" > Weather Change Interval(min) < /label> <
        input type = "range"
        className = "control-slider"
        min = "5"
        max = "60"
        step = "5"
        value = {
            simulationSettings.weatherChangeInterval
        }
        onChange = {
            (e) => handleSimulationChange('weatherChangeInterval', parseInt(e.target.value))
        }
        /> <
        div className = "text-center mt-1" >
        <
        span className = "text-sm font-semibold" > {
            simulationSettings.weatherChangeInterval
        }
        min < /span> <
        /div> <
        /div> <
        /div>

        {
            /* Quick Actions */ } <
        div >
        <
        h4 className = "text-lg font-semibold mb-3" > Quick Actions < /h4>

        <
        div className = "grid-2 gap-2" >
        <
        button className = {
            `btn ${simulationMode ? 'btn-danger' : 'btn-success'}`
        }
        onClick = {
            simulationMode ? stopSimulation : startSimulation
        } >
        {
            simulationMode ? '⏹️ Stop Simulation' : '▶️ Start Simulation'
        } <
        /button>

        <
        button className = "btn btn-secondary"
        onClick = {
            simulateWeatherChange
        } >
        🌤️Change Weather <
        /button>

        <
        button className = "btn btn-secondary"
        onClick = {
            simulateTimeChange
        } >
        🕐Next Time Period <
        /button>

        <
        button className = "btn btn-primary"
        onClick = {
            resetSensors
        } >
        🔄Reset to Default <
        /button> <
        /div>

        {
            /* Simulation Status */ } <
        div className = "mt-4 p-3 bg-gray-50 rounded-lg" >
        <
        div className = "flex items-center justify-between" >
        <
        span className = "text-sm font-medium" > Simulation Status: < /span> <
        span className = {
            `text-sm font-semibold ${simulationMode ? 'text-green-600' : 'text-gray-600'}`
        } > {
            simulationMode ? 'Active' : 'Inactive'
        } <
        /span> <
        /div> {
            simulationMode && ( <
                div className = "mt-2 text-xs text-gray-600" >
                <
                div > Temperature variation: ±{
                    simulationSettings.temperatureVariation
                }°
                C < /div> <
                div > Humidity variation: ±{
                    simulationSettings.humidityVariation
                } % < /div> <
                div > Weather changes every {
                    simulationSettings.weatherChangeInterval
                }
                minutes < /div> <
                /div>
            )
        } <
        /div> <
        /div> <
        /div> <
        /div>

        {
            /* Sensor Health Status */ } <
        div className = "card" >
        <
        div className = "card-header" >
        <
        h3 className = "card-title" > 🔧Sensor Health Status < /h3> <
        /div>

        <
        div className = "grid-4" > {
            [{
                    name: 'Temperature Sensor',
                    status: 'healthy',
                    lastReading: sensorData.timestamp
                },
                {
                    name: 'Humidity Sensor',
                    status: 'healthy',
                    lastReading: sensorData.timestamp
                },
                {
                    name: 'Weather Station',
                    status: 'healthy',
                    lastReading: sensorData.timestamp
                },
                {
                    name: 'Time Sync',
                    status: 'healthy',
                    lastReading: sensorData.timestamp
                }
            ].map((sensor, index) => ( <
                div key = {
                    index
                }
                className = "text-center p-3 bg-gray-50 rounded-lg" >
                <
                div className = "text-sm font-medium text-gray-700" > {
                    sensor.name
                } < /div> <
                div className = {
                    `text-xs font-semibold mt-1 ${
                sensor.status === 'healthy' ? 'text-green-600' : 'text-red-600'
              }`
                } > {
                    sensor.status.toUpperCase()
                } <
                /div> <
                div className = "text-xs text-gray-500 mt-1" >
                Last reading: {
                    sensor.lastReading ? 'Active' : 'Never'
                } <
                /div> <
                /div>
            ))
        } <
        /div> <
        /div> <
        /div>
    );
};

export default SensorDisplay;