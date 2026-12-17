class ApplianceManager {
    constructor(io) {
        this.io = io;
        this.appliances = {
            ac: {
                status: 'off',
                temperature: 24,
                mode: 'auto',
                energyConsumption: 0
            },
            fan: {
                status: 'off',
                speed: 0,
                energyConsumption: 0
            },
            lights: {
                status: 'off',
                brightness: 0,
                color: 'warm',
                energyConsumption: 0
            },
            heater: {
                status: 'off',
                temperature: 22,
                energyConsumption: 0
            }
        };
        this.energyConsumption = {
            total: 0,
            daily: 0,
            hourly: []
        };
        this.history = [];
    }

    setAppliance(applianceName, settings) {
        if (!this.appliances[applianceName]) {
            throw new Error(`Appliance ${applianceName} not found`);
        }

        const appliance = this.appliances[applianceName];
        const oldStatus = {
            ...appliance
        };

        // Update appliance settings
        Object.keys(settings).forEach(key => {
            if (key !== 'reasoning' && appliance.hasOwnProperty(key)) {
                appliance[key] = settings[key];
            }
        });

        // Calculate energy consumption
        this.calculateEnergyConsumption(applianceName, oldStatus, appliance);

        // Emit update to clients
        this.io.emit('applianceUpdate', {
            appliance: applianceName,
            status: appliance,
            timestamp: new Date().toISOString()
        });

        // Add to history
        this.addToHistory(applianceName, appliance, settings);

        return appliance;
    }

    calculateEnergyConsumption(applianceName, oldStatus, newStatus) {
        const energyRates = {
            ac: {
                on: 1500,
                off: 0
            }, // watts
            fan: {
                base: 50,
                speedMultiplier: 20
            }, // watts per speed level
            lights: {
                base: 10,
                brightnessMultiplier: 0.1
            }, // watts per brightness %
            heater: {
                on: 2000,
                off: 0
            }
        };

        const rate = energyRates[applianceName];
        if (!rate) return;

        let newConsumption = 0;

        switch (applianceName) {
            case 'ac':
                newConsumption = newStatus.status === 'on' ? rate.on : rate.off;
                break;
            case 'fan':
                newConsumption = newStatus.status === 'on' ?
                    rate.base + (rate.speedMultiplier * newStatus.speed) : rate.off;
                break;
            case 'lights':
                newConsumption = newStatus.status === 'on' ?
                    rate.base + (rate.brightnessMultiplier * newStatus.brightness) : rate.off;
                break;
            case 'heater':
                newConsumption = newStatus.status === 'on' ? rate.on : rate.off;
                break;
        }

        // Update energy consumption
        this.appliances[applianceName].energyConsumption = newConsumption;
        this.updateTotalEnergyConsumption();
    }

    updateTotalEnergyConsumption() {
        this.energyConsumption.total = Object.values(this.appliances)
            .reduce((total, appliance) => total + (appliance.energyConsumption || 0), 0);

        // Update hourly consumption
        const currentHour = new Date().getHours();
        if (!this.energyConsumption.hourly[currentHour]) {
            this.energyConsumption.hourly[currentHour] = 0;
        }
        this.energyConsumption.hourly[currentHour] += this.energyConsumption.total;
    }

    addToHistory(applianceName, appliance, settings) {
        const historyEntry = {
            appliance: applianceName,
            timestamp: new Date().toISOString(),
            settings: {
                ...appliance
            },
            aiDecision: settings.reasoning || [],
            energyConsumption: appliance.energyConsumption
        };

        this.history.push(historyEntry);

        // Keep only last 1000 entries
        if (this.history.length > 1000) {
            this.history.shift();
        }
    }

    getStatus() {
        return {
            appliances: this.appliances,
            energyConsumption: this.energyConsumption,
            lastUpdate: new Date().toISOString()
        };
    }

    getHistory() {
        return this.history;
    }

    getEnergyReport() {
        const now = new Date();
        const today = now.toDateString();

        return {
            current: this.energyConsumption.total,
            daily: this.energyConsumption.daily,
            hourly: this.energyConsumption.hourly,
            appliances: Object.entries(this.appliances).map(([name, appliance]) => ({
                name,
                consumption: appliance.energyConsumption,
                percentage: this.energyConsumption.total > 0 ?
                    (appliance.energyConsumption / this.energyConsumption.total) * 100 : 0
            }))
        };
    }

    // Manual override methods
    turnOn(applianceName) {
        return this.setAppliance(applianceName, {
            status: 'on'
        });
    }

    turnOff(applianceName) {
        return this.setAppliance(applianceName, {
            status: 'off'
        });
    }

    setTemperature(applianceName, temperature) {
        return this.setAppliance(applianceName, {
            temperature
        });
    }

    setFanSpeed(applianceName, speed) {
        return this.setAppliance(applianceName, {
            speed
        });
    }

    setBrightness(applianceName, brightness) {
        return this.setAppliance(applianceName, {
            brightness
        });
    }

    // Emergency shutdown
    emergencyShutdown() {
        Object.keys(this.appliances).forEach(applianceName => {
            this.setAppliance(applianceName, {
                status: 'off'
            });
        });

        this.io.emit('emergencyShutdown', {
            timestamp: new Date().toISOString(),
            message: 'Emergency shutdown activated'
        });
    }

    // Reset all appliances
    reset() {
        Object.keys(this.appliances).forEach(applianceName => {
            const defaultSettings = this.getDefaultSettings(applianceName);
            this.setAppliance(applianceName, defaultSettings);
        });

        this.energyConsumption = {
            total: 0,
            daily: 0,
            hourly: []
        };
        this.history = [];
    }

    getDefaultSettings(applianceName) {
        const defaults = {
            ac: {
                status: 'off',
                temperature: 24,
                mode: 'auto'
            },
            fan: {
                status: 'off',
                speed: 0
            },
            lights: {
                status: 'off',
                brightness: 0,
                color: 'warm'
            },
            heater: {
                status: 'off',
                temperature: 22
            }
        };
        return defaults[applianceName] || {};
    }
}

module.exports = ApplianceManager;