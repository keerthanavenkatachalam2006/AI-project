import React, {
    useState,
    useEffect
} from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell
} from 'recharts';

const Analytics = ({
    history,
    applianceStatus,
    sensorData
}) => {
    const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
    const [chartData, setChartData] = useState([]);
    const [energyData, setEnergyData] = useState([]);
    const [applianceUsage, setApplianceUsage] = useState([]);

    const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#ffecd2', '#fcb69f'];

    useEffect(() => {
        processHistoryData();
    }, [history, selectedTimeRange]);

    const processHistoryData = () => {
        if (!history || history.length === 0) {
            setChartData([]);
            setEnergyData([]);
            setApplianceUsage([]);
            return;
        }

        // Filter data based on time range
        const now = new Date();
        const timeRanges = {
            '1h': 1 * 60 * 60 * 1000,
            '6h': 6 * 60 * 60 * 1000,
            '24h': 24 * 60 * 60 * 1000,
            '7d': 7 * 24 * 60 * 60 * 1000
        };

        const filteredHistory = history.filter(entry => {
            const entryTime = new Date(entry.timestamp);
            return (now - entryTime) <= timeRanges[selectedTimeRange];
        });

        // Process temperature and humidity data
        const processedData = filteredHistory.map(entry => ({
            timestamp: new Date(entry.timestamp).toLocaleTimeString(),
            time: new Date(entry.timestamp).getTime(),
            ...entry.settings
        }));

        setChartData(processedData);

        // Process energy consumption data
        const energyProcessed = filteredHistory.map(entry => ({
            timestamp: new Date(entry.timestamp).toLocaleTimeString(),
            energy: entry.energyConsumption || 0,
            appliance: entry.appliance
        }));

        setEnergyData(energyProcessed);

        // Calculate appliance usage statistics
        const usageStats = {};
        filteredHistory.forEach(entry => {
            if (!entry || !entry.appliance || !entry.settings) return;
            
            if (!usageStats[entry.appliance]) {
                usageStats[entry.appliance] = {
                    totalTime: 0,
                    onCount: 0,
                    totalEnergy: 0
                };
            }

            if (entry.settings.status === 'on') {
                usageStats[entry.appliance].onCount++;
                usageStats[entry.appliance].totalEnergy += entry.energyConsumption || 0;
            }
        });

        const applianceUsageData = Object.entries(usageStats).map(([appliance, stats]) => ({
            name: appliance.toUpperCase(),
            usage: stats.onCount,
            energy: stats.totalEnergy,
            percentage: (stats.onCount / filteredHistory.length) * 100
        }));

        setApplianceUsage(applianceUsageData);
    };

    const getComfortTrend = () => {
        if (!chartData.length) return [];

        return chartData.map(entry => {
            const temp = entry.insideTemp || 24;
            const humidity = entry.humidity || 45;
            const comfortScore = Math.max(0, 100 - Math.abs(temp - 24) * 10 - Math.abs(humidity - 45) * 2);

            return {
                timestamp: entry.timestamp,
                comfort: Math.round(comfortScore)
            };
        });
    };

    const getEnergyEfficiencyTrend = () => {
        if (!chartData.length) return [];

        return chartData.map(entry => {
            const outsideTemp = entry.outsideTemp || 25;
            const insideTemp = entry.insideTemp || 24;
            const gap = Math.abs(outsideTemp - insideTemp);
            const efficiency = Math.max(0, 100 - gap * 5);

            return {
                timestamp: entry.timestamp,
                efficiency: Math.round(efficiency)
            };
        });
    };

    const getAIDecisionFrequency = () => {
        if (!history || history.length === 0) return {};

        const decisionCounts = {};
        history.forEach(entry => {
            if (entry.aiDecision && entry.aiDecision.length > 0) {
                entry.aiDecision.forEach(decision => {
                    decisionCounts[decision] = (decisionCounts[decision] || 0) + 1;
                });
            }
        });

        return decisionCounts;
    };

    const decisionFrequency = getAIDecisionFrequency();

    return (
        <div className="analytics">
            {/* Time Range Selector */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">📊Analytics Dashboard</h3>
                    <div className="flex gap-2">
                        {['1h', '6h', '24h', '7d'].map(range => (
                            <button
                                key={range}
                                className={`btn ${selectedTimeRange === range ? 'btn-primary' : 'btn-secondary'}`}
                                onClick={() => setSelectedTimeRange(range)}
                            >
                                {range}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid-4">
                <div className="card text-center">
                    <div className="text-2xl font-bold text-blue-600">{history ? history.length : 0}</div>
                    <div className="text-sm text-gray-600">Total Decisions</div>
                </div>

                <div className="card text-center">
                    <div className="text-2xl font-bold text-green-600">
                        {Object.keys(applianceStatus).filter(app => applianceStatus[app] && applianceStatus[app].status === 'on').length}
                    </div>
                    <div className="text-sm text-gray-600">Active Appliances</div>
                </div>

                <div className="card text-center">
                    <div className="text-2xl font-bold text-purple-600">{sensorData.insideTemp ? Math.round(sensorData.insideTemp) : 'N/A'}°C</div>
                    <div className="text-sm text-gray-600">Current Temperature</div>
                </div>

                <div className="card text-center">
                    <div className="text-2xl font-bold text-orange-600">{sensorData.humidity ? Math.round(sensorData.humidity) : 'N/A'}%</div>
                    <div className="text-sm text-gray-600">Current Humidity</div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid-2">
                {/* Comfort Score Trend */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">🏠Comfort Score Trend</h3>
                    </div>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <LineChart data={getComfortTrend()}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="timestamp" />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Line type="monotone" dataKey="comfort" stroke="#667eea" strokeWidth={2} dot={{ fill: '#667eea', strokeWidth: 2, r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Energy Efficiency Trend */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">⚡Energy Efficiency Trend</h3>
                    </div>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <LineChart data={getEnergyEfficiencyTrend()}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="timestamp" />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Line type="monotone" dataKey="efficiency" stroke="#38a169" strokeWidth={2} dot={{ fill: '#38a169', strokeWidth: 2, r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Appliance Usage Charts */}
            <div className="grid-2">
                {/* Appliance Usage Bar Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">🔌Appliance Usage Frequency</h3>
                    </div>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={applianceUsage}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="usage" fill="#667eea" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Appliance Energy Consumption Pie Chart */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">⚡Energy Consumption by Appliance</h3>
                    </div>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={applianceUsage}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={(entry) => `${entry.name} ${entry.percentage.toFixed(1)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="energy"
                                >
                                    {applianceUsage.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* AI Decision Analysis */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🤖AI Decision Analysis</h3>
                </div>

                {Object.keys(decisionFrequency).length > 0 ? (
                    <div className="grid-2">
                        <div>
                            <h4 className="text-lg font-semibold mb-3">Most Common AI Decisions</h4>
                            <div className="space-y-2">
                                {Object.entries(decisionFrequency)
                                    .sort(([, a], [, b]) => b - a)
                                    .slice(0, 10)
                                    .map(([decision, count]) => (
                                        <div key={decision} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                            <span className="text-sm">{decision}</span>
                                            <span className="text-sm font-semibold text-blue-600">{count}</span>
                                        </div>
                                    ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-lg font-semibold mb-3">Decision Categories</h4>
                            <div className="space-y-2">
                                {Object.entries(
                                    Object.entries(decisionFrequency).reduce((acc, [decision, count]) => {
                                        const category = decision.includes('temperature') ?
                                            'Temperature Control' :
                                            decision.includes('humidity') ?
                                            'Humidity Control' :
                                            decision.includes('energy') ?
                                            'Energy Management' :
                                            decision.includes('time') ?
                                            'Time-based Control' :
                                            'Other';

                                        acc[category] = (acc[category] || 0) + count;
                                        return acc;
                                    }, {})
                                ).map(([category, count]) => (
                                    <div key={category} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                        <span className="text-sm">{category}</span>
                                        <span className="text-sm font-semibold text-green-600">{count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-8">
                        No AI decision data available for the selected time range.
                    </div>
                )}
            </div>

            {/* Recent Decisions Table */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">📋Recent AI Decisions</h3>
                </div>

                {history && history.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left p-2">Time</th>
                                    <th className="text-left p-2">Appliance</th>
                                    <th className="text-left p-2">Action</th>
                                    <th className="text-left p-2">Energy(W)</th>
                                    <th className="text-left p-2">AI Reasoning</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.slice(-10).reverse().map((entry, index) => (
                                    entry && entry.appliance && entry.settings ? (
                                        <tr key={index} className="border-b hover:bg-gray-50">
                                            <td className="p-2 text-sm">{new Date(entry.timestamp).toLocaleString()}</td>
                                            <td className="p-2 text-sm font-semibold">{entry.appliance.toUpperCase()}</td>
                                            <td className="p-2 text-sm">
                                                {entry.settings.status === 'on' ? 'ON' : 'OFF'}
                                                {entry.settings.temperature && ` (${entry.settings.temperature}°C)`}
                                                {entry.settings.speed && ` (Speed: ${entry.settings.speed})`}
                                                {entry.settings.brightness && ` (${entry.settings.brightness}%)`}
                                            </td>
                                            <td className="p-2 text-sm">{entry.energyConsumption || 0}W</td>
                                            <td className="p-2 text-sm">
                                                {entry.aiDecision && entry.aiDecision.length > 0 ? (
                                                    <div className="max-w-xs">
                                                        {entry.aiDecision.slice(0, 2).map((reason, i) => (
                                                            <div key={i} className="text-xs text-gray-600 truncate">
                                                                •{reason}
                                                            </div>
                                                        ))}
                                                        {entry.aiDecision.length > 2 && (
                                                            <div className="text-xs text-gray-500">
                                                                +{entry.aiDecision.length - 2} more...
                                                            </div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400">No reasoning</span>
                                                )}
                                            </td>
                                        </tr>
                                    ) : null
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-8">
                        No decision history available.
                    </div>
                )}
            </div>
        </div>
    );
};

export default Analytics;
