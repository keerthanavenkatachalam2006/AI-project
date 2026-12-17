class AIAgent {
    constructor(applianceManager, sensorSimulator) {
        this.applianceManager = applianceManager;
        this.sensorSimulator = sensorSimulator;
        this.decisionHistory = [];
        this.lastDecision = null;
        this.learningData = {
            comfortLevels: {
                temperature: {
                    min: 22,
                    max: 26,
                    optimal: 24
                },
                humidity: {
                    min: 30,
                    max: 60,
                    optimal: 45
                }
            },
            energyEfficiency: true,
            userPreferences: {
                acTemperature: 24,
                fanSpeed: 2,
                lightingLevel: 70
            }
        };
    }

    makeDecision() {
        const sensorData = this.sensorSimulator.getCurrentData();
        const currentTime = new Date();

        // Get current time of day factor
        const hour = currentTime.getHours();
        const timeOfDay = this.getTimeOfDayFactor(hour);

        // Analyze environment
        const analysis = this.analyzeEnvironment(sensorData, timeOfDay);

        // Make decisions for each appliance
        const decisions = {
            ac: this.decideAC(analysis),
            fan: this.decideFan(analysis),
            lights: this.decideLights(analysis),
            timestamp: currentTime.toISOString()
        };

        // Add reasoning after decisions are made
        decisions.reasoning = this.generateReasoning(analysis, decisions);

        // Apply decisions
        this.applyDecisions(decisions);

        // Store decision
        this.lastDecision = decisions;
        this.decisionHistory.push(decisions);

        // Keep only last 100 decisions
        if (this.decisionHistory.length > 100) {
            this.decisionHistory.shift();
        }

        return decisions;
    }

    analyzeEnvironment(sensorData, timeOfDay) {
        const {
            outsideTemp,
            insideTemp,
            humidity,
            weather
        } = sensorData;

        return {
            temperatureGap: outsideTemp - insideTemp,
            comfortScore: this.calculateComfortScore(insideTemp, humidity),
            energyEfficiency: this.calculateEnergyEfficiency(outsideTemp, insideTemp),
            timeOfDay,
            weatherImpact: this.getWeatherImpact(weather),
            humidityLevel: this.getHumidityLevel(humidity)
        };
    }

    calculateComfortScore(temperature, humidity) {
        const tempScore = Math.max(0, 100 - Math.abs(temperature - 24) * 10);
        const humidityScore = Math.max(0, 100 - Math.abs(humidity - 45) * 2);
        return (tempScore + humidityScore) / 2;
    }

    calculateEnergyEfficiency(outsideTemp, insideTemp) {
        const gap = Math.abs(outsideTemp - insideTemp);
        return Math.max(0, 100 - gap * 5);
    }

    getTimeOfDayFactor(hour) {
        if (hour >= 6 && hour < 12) return 'morning';
        if (hour >= 12 && hour < 17) return 'afternoon';
        if (hour >= 17 && hour < 21) return 'evening';
        return 'night';
    }

    getWeatherImpact(weather) {
        const impacts = {
            'sunny': {
                temperature: 2,
                energy: -10
            },
            'cloudy': {
                temperature: 0,
                energy: 0
            },
            'rainy': {
                temperature: -1,
                energy: 5
            },
            'stormy': {
                temperature: -2,
                energy: 10
            }
        };
        return impacts[weather] || impacts['cloudy'];
    }

    getHumidityLevel(humidity) {
        if (humidity < 30) return 'low';
        if (humidity > 60) return 'high';
        return 'normal';
    }

    decideAC(analysis) {
        const {
            temperatureGap,
            comfortScore,
            timeOfDay,
            weatherImpact
        } = analysis;
        const sensorData = this.sensorSimulator.getCurrentData();
        const {
            insideTemp,
            outsideTemp
        } = sensorData;

        let action = 'off';
        let temperature = 24;
        let reasoning = [];

        // Determine if AC should be on
        if (insideTemp > 26 || (insideTemp > 24 && outsideTemp > 30)) {
            action = 'on';
            temperature = Math.max(22, 24 - (insideTemp - 24) * 0.5);
            reasoning.push('High temperature detected');
        } else if (insideTemp < 20 || (insideTemp < 22 && outsideTemp < 15)) {
            action = 'on';
            temperature = Math.min(26, 24 + (22 - insideTemp) * 0.5);
            reasoning.push('Low temperature detected');
        }

        // Adjust for time of day
        if (timeOfDay === 'night') {
            temperature += 1;
            reasoning.push('Night time adjustment');
        } else if (timeOfDay === 'afternoon') {
            temperature -= 0.5;
            reasoning.push('Afternoon cooling');
        }

        // Weather adjustment
        temperature += weatherImpact.temperature;
        if (weatherImpact.temperature !== 0) {
            reasoning.push(`Weather adjustment: ${weatherImpact.temperature > 0 ? '+' : ''}${weatherImpact.temperature}°C`);
        }

        return {
            action,
            temperature: Math.round(temperature * 10) / 10,
            reasoning
        };
    }

    decideFan(analysis) {
        const {
            temperatureGap,
            comfortScore,
            timeOfDay
        } = analysis;
        let action = 'off';
        let speed = 0;
        let reasoning = [];

        // Use fan for moderate temperature differences
        if (Math.abs(temperatureGap) > 2 && Math.abs(temperatureGap) < 8) {
            action = 'on';
            speed = Math.min(5, Math.ceil(Math.abs(temperatureGap) / 2));
            reasoning.push('Moderate temperature difference detected');
        }

        // High humidity conditions
        if (analysis.humidityLevel === 'high') {
            action = 'on';
            speed = Math.max(speed, 3);
            reasoning.push('High humidity - air circulation needed');
        }

        // Time-based adjustments
        if (timeOfDay === 'evening' && action === 'off') {
            action = 'on';
            speed = 2;
            reasoning.push('Evening air circulation');
        }

        return {
            action,
            speed,
            reasoning
        };
    }

    decideLights(analysis) {
        const {
            timeOfDay
        } = analysis;
        let action = 'off';
        let brightness = 0;
        let reasoning = [];

        // Time-based lighting
        if (timeOfDay === 'night') {
            action = 'on';
            brightness = 30;
            reasoning.push('Night time lighting');
        } else if (timeOfDay === 'evening') {
            action = 'on';
            brightness = 70;
            reasoning.push('Evening lighting');
        } else if (timeOfDay === 'morning' && new Date().getHours() < 8) {
            action = 'on';
            brightness = 50;
            reasoning.push('Early morning lighting');
        }

        return {
            action,
            brightness,
            reasoning
        };
    }

    generateReasoning(analysis, decisions) {
        const reasons = [];

        // Overall comfort assessment
        if (analysis.comfortScore < 70) {
            reasons.push(`Comfort score low (${Math.round(analysis.comfortScore)}) - adjustments needed`);
        }

        // Energy efficiency
        if (analysis.energyEfficiency < 60) {
            reasons.push(`Energy efficiency concerns - gap between inside/outside temperature is large`);
        }

        // Combine all appliance reasoning
        Object.values(decisions).forEach(decision => {
            if (decision.reasoning) {
                reasons.push(...decision.reasoning);
            }
        });

        return reasons;
    }

    applyDecisions(decisions) {
        if (decisions.ac) {
            this.applianceManager.setAppliance('ac', decisions.ac);
        }
        if (decisions.fan) {
            this.applianceManager.setAppliance('fan', decisions.fan);
        }
        if (decisions.lights) {
            this.applianceManager.setAppliance('lights', decisions.lights);
        }
    }

    getLastDecision() {
        return this.lastDecision;
    }

    getDecisionHistory() {
        return this.decisionHistory;
    }

    updateUserPreferences(preferences) {
        this.learningData.userPreferences = {
            ...this.learningData.userPreferences,
            ...preferences
        };
    }

    getLearningData() {
        return this.learningData;
    }
}

module.exports = AIAgent;