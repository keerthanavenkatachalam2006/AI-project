import React, {
    useState
} from 'react';

const ApplianceStatus = ({
    applianceStatus,
    onSetAppliance
}) => {
    const [selectedAppliance, setSelectedAppliance] = useState(null);
    const [manualSettings, setManualSettings] = useState({});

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

    const getApplianceDescription = (appliance) => {
        const descriptions = {
            ac: 'Air conditioning system for cooling and dehumidifying',
            fan: 'Ceiling fan for air circulation and cooling',
            lights: 'Smart lighting system with dimming control',
            heater: 'Heating system for warming the environment'
        };
        return descriptions[appliance] || 'Home appliance';
    };

    const getEnergyConsumption = (appliance) => {
        if (!applianceStatus[appliance]) return 0;
        return applianceStatus[appliance].energyConsumption || 0;
    };

    const getTotalEnergyConsumption = () => {
        return Object.values(applianceStatus).reduce((total, appliance) => {
            return total + (appliance.energyConsumption || 0);
        }, 0);
    };

    const handleManualSetting = (appliance, field, value) => {
        setManualSettings(prev => ({
            ...prev,
            [appliance]: {
                ...prev[appliance],
                [field]: value
            }
        }));
    };

    const applyManualSettings = (appliance) => {
        if (manualSettings[appliance]) {
            onSetAppliance(appliance, manualSettings[appliance]);
        }
    };

    const toggleAppliance = (appliance) => {
        const currentStatus = applianceStatus[appliance]?.status || 'off';
        const newStatus = currentStatus === 'on' ? 'off' : 'on';

        onSetAppliance(appliance, {
            ...applianceStatus[appliance],
            status: newStatus
        });
    };

    const getApplianceStatusText = (appliance) => {
        const status = applianceStatus[appliance];
        if (!status) return 'Unknown';

        if (status.status === 'off') return 'Off';

        let statusText = 'On';
        if (appliance === 'ac' && status.temperature) {
            statusText += ` (${status.temperature}°C)`;
        } else if (appliance === 'fan' && status.speed) {
            statusText += ` (Speed ${status.speed}/5)`;
        } else if (appliance === 'lights' && status.brightness) {
            statusText += ` (${status.brightness}%)`;
        } else if (appliance === 'heater' && status.temperature) {
            statusText += ` (${status.temperature}°C)`;
        }

        return statusText;
    };

    const getApplianceEfficiency = (appliance) => {
        const status = applianceStatus[appliance];
        if (!status || status.status === 'off') return 100;

        // Simple efficiency calculation based on current settings
        let efficiency = 100;

        if (appliance === 'ac' && status.temperature) {
            // AC efficiency decreases as temperature gets lower
            if (status.temperature < 22) efficiency = 60;
            else if (status.temperature < 24) efficiency = 80;
            else if (status.temperature > 26) efficiency = 70;
        } else if (appliance === 'fan' && status.speed) {
            // Fan efficiency decreases at higher speeds
            efficiency = 100 - (status.speed * 10);
        } else if (appliance === 'lights' && status.brightness) {
            // LED lights are generally efficient
            efficiency = Math.max(80, 100 - (status.brightness / 10));
        } else if (appliance === 'heater' && status.temperature) {
            // Heater efficiency decreases at higher temperatures
            if (status.temperature > 25) efficiency = 70;
            else if (status.temperature > 23) efficiency = 85;
        }

        return Math.max(0, Math.min(100, efficiency));
    };

    return (
        <div className="appliance-status">
            {/* Overview Cards */}
            <div className="grid-4">
                <div className="card text-center">
                    <div className="text-2xl font-bold text-blue-600">{Object.keys(applianceStatus).length}</div>
                    <div className="text-sm text-gray-600">Total Appliances</div>
                </div>

                <div className="card text-center">
                    <div className="text-2xl font-bold text-green-600">{Object.values(applianceStatus).filter(app => app.status === 'on').length}</div>
                    <div className="text-sm text-gray-600">Active Appliances</div>
                </div>

                <div className="card text-center">
                    <div className="text-2xl font-bold text-orange-600">{getTotalEnergyConsumption()}W</div>
                    <div className="text-sm text-gray-600">Total Power</div>
                </div>

                <div className="card text-center">
                    <div className="text-2xl font-bold text-purple-600">
                        {Math.round(
                            Object.values(applianceStatus).reduce(
                                (acc, app) =>
                                acc + getApplianceEfficiency(Object.keys(applianceStatus).find(key => applianceStatus[key] === app)),
                                0
                            ) / Object.keys(applianceStatus).length
                        )}
                        %
                    </div>
                    <div className="text-sm text-gray-600">Avg Efficiency</div>
                </div>
            </div>

            {/* Appliance Grid */}
            <div className="grid-2">
                {Object.entries(applianceStatus).map(([appliance, status]) => (
                    <div key={appliance} className="card">
                        <div className="card-header">
                            <h3 className="card-title flex items-center gap-2">
                                {getApplianceIcon(appliance)} {appliance.toUpperCase()}
                            </h3>
                            <button
                                className={`btn ${status.status === 'on' ? 'btn-danger' : 'btn-success'}`}
                                onClick={() => toggleAppliance(appliance)}
                            >
                                {status.status === 'on' ? 'Turn Off' : 'Turn On'}
                            </button>
                        </div>

                        <div className="grid-2">
                            {/* Status Information */}
                            <div>
                                <h4 className="text-lg font-semibold mb-3">Current Status</h4>

                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Status:</span>
                                        <span className={`text-sm font-semibold ${status.status === 'on' ? 'text-green-600' : 'text-gray-600'}`}>
                                            {getApplianceStatusText(appliance)}
                                        </span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Power Consumption:</span>
                                        <span className="text-sm font-semibold text-orange-600">{getEnergyConsumption(appliance)}W</span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Efficiency:</span>
                                        <span className="text-sm font-semibold text-blue-600">{getApplianceEfficiency(appliance)}%</span>
                                    </div>

                                    <div className="flex justify-between">
                                        <span className="text-sm text-gray-600">Mode:</span>
                                        <span className="text-sm font-semibold">{status.mode || 'Auto'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Manual Controls */}
                            <div>
                                <h4 className="text-lg font-semibold mb-3">Manual Controls</h4>

                                {appliance === 'ac' && (
                                    <div className="space-y-3">
                                        <div>
                                            <label className="control-label">Temperature(°C)</label>
                                            <input
                                                type="range"
                                                className="control-slider"
                                                min="18"
                                                max="30"
                                                step="0.5"
                                                value={manualSettings[appliance]?.temperature || status.temperature || 24}
                                                onChange={(e) => handleManualSetting(appliance, 'temperature', parseFloat(e.target.value))}
                                                disabled={status.status === 'off'}
                                            />
                                            <div className="text-center mt-1">
                                                <span className="text-sm font-semibold">{manualSettings[appliance]?.temperature || status.temperature || 24}°C</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {appliance === 'fan' && (
                                    <div className="space-y-3">
                                        <div>
                                            <label className="control-label">Speed(1 - 5)</label>
                                            <input
                                                type="range"
                                                className="control-slider"
                                                min="1"
                                                max="5"
                                                step="1"
                                                value={manualSettings[appliance]?.speed || status.speed || 1}
                                                onChange={(e) => handleManualSetting(appliance, 'speed', parseInt(e.target.value))}
                                                disabled={status.status === 'off'}
                                            />
                                            <div className="text-center mt-1">
                                                <span className="text-sm font-semibold">{manualSettings[appliance]?.speed || status.speed || 1}/5</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {appliance === 'lights' && (
                                    <div className="space-y-3">
                                        <div>
                                            <label className="control-label">Brightness(%)</label>
                                            <input
                                                type="range"
                                                className="control-slider"
                                                min="0"
                                                max="100"
                                                step="5"
                                                value={manualSettings[appliance]?.brightness || status.brightness || 0}
                                                onChange={(e) => handleManualSetting(appliance, 'brightness', parseInt(e.target.value))}
                                                disabled={status.status === 'off'}
                                            />
                                            <div className="text-center mt-1">
                                                <span className="text-sm font-semibold">{manualSettings[appliance]?.brightness || status.brightness || 0}%</span>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="control-label">Color</label>
                                            <select
                                                className="control-input"
                                                value={manualSettings[appliance]?.color || status.color || 'warm'}
                                                onChange={(e) => handleManualSetting(appliance, 'color', e.target.value)}
                                                disabled={status.status === 'off'}
                                            >
                                                <option value="warm">Warm White</option>
                                                <option value="cool">Cool White</option>
                                                <option value="daylight">Daylight</option>
                                                <option value="color">Color Changing</option>
                                            </select>
                                        </div>
                                    </div>
                                )}

                                {appliance === 'heater' && (
                                    <div className="space-y-3">
                                        <div>
                                            <label className="control-label">Temperature(°C)</label>
                                            <input
                                                type="range"
                                                className="control-slider"
                                                min="16"
                                                max="30"
                                                step="0.5"
                                                value={manualSettings[appliance]?.temperature || status.temperature || 22}
                                                onChange={(e) => handleManualSetting(appliance, 'temperature', parseFloat(e.target.value))}
                                                disabled={status.status === 'off'}
                                            />
                                            <div className="text-center mt-1">
                                                <span className="text-sm font-semibold">{manualSettings[appliance]?.temperature || status.temperature || 22}°C</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <button
                                    className="btn btn-primary w-full mt-3"
                                    onClick={() => applyManualSettings(appliance)}
                                    disabled={status.status === 'off'}
                                >
                                    Apply Settings
                                </button>
                            </div>
                        </div>

                        {/* Appliance Description */}
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                            <div className="text-sm text-gray-600">{getApplianceDescription(appliance)}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Energy Consumption Chart */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">⚡Energy Consumption Breakdown</h3>
                </div>

                <div className="grid-2">
                    <div>
                        <h4 className="text-lg font-semibold mb-3">Power Usage by Appliance</h4>
                        <div className="space-y-2">
                            {Object.entries(applianceStatus).map(([appliance, status]) => {
                                const consumption = getEnergyConsumption(appliance);
                                const percentage = getTotalEnergyConsumption() > 0 ? (consumption / getTotalEnergyConsumption()) * 100 : 0;

                                return (
                                    <div key={appliance} className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 min-w-[80px]">
                                            {getApplianceIcon(appliance)}
                                            <span className="text-sm font-medium">{appliance.toUpperCase()}</span>
                                        </div>
                                        <div className="flex-1">
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="h-2 rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${percentage}%`,
                                                        background: getApplianceColor(appliance).split(',')[0].replace('linear-gradient(135deg, ', '')
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                        <div className="text-sm font-semibold min-w-[60px] text-right">{consumption}W</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <h4 className="text-lg font-semibold mb-3">Efficiency Ratings</h4>
                        <div className="space-y-2">
                            {Object.entries(applianceStatus).map(([appliance, status]) => {
                                const efficiency = getApplianceEfficiency(appliance);

                                return (
                                    <div key={appliance} className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 min-w-[80px]">
                                            {getApplianceIcon(appliance)}
                                            <span className="text-sm font-medium">{appliance.toUpperCase()}</span>
                                        </div>
                                        <div className="flex-1">
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div
                                                    className="h-2 rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${efficiency}%`,
                                                        background: efficiency > 80 ? '#10b981' : efficiency > 60 ? '#f59e0b' : '#ef4444'
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                        <div className="text-sm font-semibold min-w-[60px] text-right">{efficiency}%</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🚀Quick Actions</h3>
                </div>

                <div className="grid-3">
                    <button
                        className="btn btn-success"
                        onClick={() => {
                            Object.keys(applianceStatus).forEach(appliance => {
                                onSetAppliance(appliance, { ...applianceStatus[appliance], status: 'on' });
                            });
                        }}
                    >
                        🔌Turn All On
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={() => {
                            Object.keys(applianceStatus).forEach(appliance => {
                                onSetAppliance(appliance, { ...applianceStatus[appliance], status: 'off' });
                            });
                        }}
                    >
                        🔴Turn All Off
                    </button>

                    <button
                        className="btn btn-secondary"
                        onClick={() => {
                            Object.keys(applianceStatus).forEach(appliance => {
                                const defaultSettings = {
                                    ac: { temperature: 24, status: 'off' },
                                    fan: { speed: 0, status: 'off' },
                                    lights: { brightness: 0, status: 'off' },
                                    heater: { temperature: 22, status: 'off' }
                                };
                                onSetAppliance(appliance, defaultSettings[appliance]);
                            });
                        }}
                    >
                        🔄Reset to Default
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ApplianceStatus;
