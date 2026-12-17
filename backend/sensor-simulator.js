class SensorSimulator {
    constructor() {
        this.sensorData = {
            outsideTemp: 25,
            insideTemp: 24,
            humidity: 45,
            weather: 'cloudy',
            timeOfDay: 'afternoon',
            timestamp: new Date().toISOString()
        };

        this.weatherPatterns = [{
                type: 'sunny',
                tempModifier: 2,
                humidityModifier: -5
            },
            {
                type: 'cloudy',
                tempModifier: 0,
                humidityModifier: 0
            },
            {
                type: 'rainy',
                tempModifier: -1,
                humidityModifier: 10
            },
            {
                type: 'stormy',
                tempModifier: -2,
                humidityModifier: 15
            }
        ];

        this.baseTemperature = 25;
        this.temperatureVariation = 0;
        this.humidityVariation = 0;
        this.timeMultiplier = 1;
    }

    getCurrentData() {
        return {
            ...this.sensorData
        };
    }

    updateEnvironment(outsideTemp, insideTemp, humidity, timeOfDay) {
        if (outsideTemp !== undefined) this.sensorData.outsideTemp = outsideTemp;
        if (insideTemp !== undefined) this.sensorData.insideTemp = insideTemp;
        if (humidity !== undefined) this.sensorData.humidity = humidity;
        if (timeOfDay !== undefined) this.sensorData.timeOfDay = timeOfDay;

        this.sensorData.timestamp = new Date().toISOString();
    }

    updateTime() {
        const now = new Date();
        const hour = now.getHours();

        // Update time of day
        if (hour >= 6 && hour < 12) {
            this.sensorData.timeOfDay = 'morning';
        } else if (hour >= 12 && hour < 17) {
            this.sensorData.timeOfDay = 'afternoon';
        } else if (hour >= 17 && hour < 21) {
            this.sensorData.timeOfDay = 'evening';
        } else {
            this.sensorData.timeOfDay = 'night';
        }

        // Simulate natural temperature variations
        this.simulateTemperatureVariation(hour);

        // Simulate humidity changes
        this.simulateHumidityVariation(hour);

        // Simulate weather changes
        this.simulateWeatherChange();

        // Simulate inside temperature changes
        this.simulateInsideTemperature();

        this.sensorData.timestamp = now.toISOString();
    }

    simulateInsideTemperature() {
        // Inside temperature slowly adjusts towards outside temperature
        const tempDifference = this.sensorData.outsideTemp - this.sensorData.insideTemp;
        const adjustment = tempDifference * 0.1; // Adjust by 10% of the difference
        this.sensorData.insideTemp += adjustment;
        this.sensorData.insideTemp = Math.round(this.sensorData.insideTemp * 10) / 10;
    }

    simulateTemperatureVariation(hour) {
        // Base temperature varies by time of day
        const timeVariations = {
            0: -3, // midnight
            6: -1, // dawn
            12: 2, // noon
            18: 1, // evening
            24: -2 // night
        };

        // Find closest time points
        const times = Object.keys(timeVariations).map(Number).sort((a, b) => a - b);
        let baseTemp = this.baseTemperature;

        for (let i = 0; i < times.length - 1; i++) {
            if (hour >= times[i] && hour < times[i + 1]) {
                const ratio = (hour - times[i]) / (times[i + 1] - times[i]);
                baseTemp += timeVariations[times[i]] +
                    (timeVariations[times[i + 1]] - timeVariations[times[i]]) * ratio;
                break;
            }
        }

        // Add random variation
        const randomVariation = (Math.random() - 0.5) * 2; // ±1 degree
        this.sensorData.outsideTemp = Math.round((baseTemp + randomVariation) * 10) / 10;
    }

    simulateHumidityVariation(hour) {
        // Humidity varies throughout the day
        const baseHumidity = 45;
        let humidityVariation = 0;

        // Higher humidity at night, lower during day
        if (hour >= 0 && hour < 6) {
            humidityVariation = 10; // Night moisture
        } else if (hour >= 6 && hour < 12) {
            humidityVariation = -5; // Morning evaporation
        } else if (hour >= 12 && hour < 18) {
            humidityVariation = -10; // Afternoon dryness
        } else {
            humidityVariation = 5; // Evening moisture
        }

        // Add random variation
        const randomVariation = (Math.random() - 0.5) * 10; // ±5%
        this.sensorData.humidity = Math.max(20, Math.min(80,
            Math.round((baseHumidity + humidityVariation + randomVariation) * 10) / 10));
    }

    simulateWeatherChange() {
        // 10% chance of weather change each update
        if (Math.random() < 0.1) {
            const newWeather = this.weatherPatterns[
                Math.floor(Math.random() * this.weatherPatterns.length)
            ];

            this.sensorData.weather = newWeather.type;

            // Apply weather effects
            this.sensorData.outsideTemp += newWeather.tempModifier;
            this.sensorData.humidity += newWeather.humidityModifier;

            // Keep values within reasonable bounds
            this.sensorData.outsideTemp = Math.max(-10, Math.min(50, this.sensorData.outsideTemp));
            this.sensorData.humidity = Math.max(10, Math.min(90, this.sensorData.humidity));
        }
    }

    // Simulate sensor malfunction
    simulateSensorMalfunction(sensorType) {
        const malfunctions = {
            temperature: () => {
                this.sensorData.outsideTemp += (Math.random() - 0.5) * 10;
                this.sensorData.insideTemp += (Math.random() - 0.5) * 5;
            },
            humidity: () => {
                this.sensorData.humidity += (Math.random() - 0.5) * 30;
                this.sensorData.humidity = Math.max(0, Math.min(100, this.sensorData.humidity));
            }
        };

        if (malfunctions[sensorType]) {
            malfunctions[sensorType]();
            console.log(`Simulating ${sensorType} sensor malfunction`);
        }
    }

    // Reset to normal conditions
    reset() {
        this.sensorData = {
            outsideTemp: 25,
            insideTemp: 24,
            humidity: 45,
            weather: 'cloudy',
            timeOfDay: 'afternoon',
            timestamp: new Date().toISOString()
        };
    }

    // Get weather forecast (simplified)
    getWeatherForecast() {
        const now = new Date();
        const forecast = [];

        for (let i = 0; i < 24; i++) {
            const futureTime = new Date(now.getTime() + i * 60 * 60 * 1000);
            const hour = futureTime.getHours();

            // Simulate forecast data
            const weather = this.weatherPatterns[
                Math.floor(Math.random() * this.weatherPatterns.length)
            ];

            const temp = this.baseTemperature +
                Math.sin((hour - 6) * Math.PI / 12) * 5 +
                (Math.random() - 0.5) * 4;

            forecast.push({
                time: futureTime.toISOString(),
                temperature: Math.round(temp * 10) / 10,
                weather: weather.type,
                humidity: Math.max(20, Math.min(80,
                    45 + weather.humidityModifier + (Math.random() - 0.5) * 20))
            });
        }

        return forecast;
    }

    // Get historical data
    getHistoricalData(hours = 24) {
        const data = [];
        const now = new Date();

        for (let i = hours; i >= 0; i--) {
            const time = new Date(now.getTime() - i * 60 * 60 * 1000);
            data.push({
                timestamp: time.toISOString(),
                outsideTemp: this.baseTemperature + Math.sin((time.getHours() - 6) * Math.PI / 12) * 5,
                insideTemp: 24 + (Math.random() - 0.5) * 2,
                humidity: 45 + (Math.random() - 0.5) * 20,
                weather: this.weatherPatterns[Math.floor(Math.random() * this.weatherPatterns.length)].type
            });
        }

        return data;
    }
}

module.exports = SensorSimulator;
