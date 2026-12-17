import React, {
    useState,
    useEffect
} from 'react';
import io from 'socket.io-client';
import './App.css';
import Dashboard from './components/Dashboard';
import ControlPanel from './components/ControlPanel';
import Analytics from './components/Analytics';
import SensorDisplay from './components/SensorDisplay';
import ApplianceStatus from './components/ApplianceStatus';

const socket = io('http://localhost:8081');

function App() {
    const [currentData, setCurrentData] = useState(null);
    const [applianceStatus, setApplianceStatus] = useState({});
    const [sensorData, setSensorData] = useState({});
    const [aiDecision, setAiDecision] = useState(null);
    const [history, setHistory] = useState([]);
    const [activeTab, setActiveTab] = useState('dashboard');

    useEffect(() => {
        // Fetch initial data
        fetchData();

        // Listen for real-time updates
        socket.on('applianceUpdate', (data) => {
            setApplianceStatus(prev => ({
                ...prev,
                [data.appliance]: data.status
            }));
        });

        // Fetch data every 5 seconds
        const interval = setInterval(fetchData, 5000);

        return () => {
            clearInterval(interval);
            socket.disconnect();
        };
    }, []);

    const fetchData = async () => {
        try {
            const response = await fetch('http://localhost:8081/api/status');
            const data = await response.json();

            setCurrentData(data);
            setApplianceStatus(data.appliances.appliances || {});
            setSensorData(data.sensors || {});
            setAiDecision(data.aiDecision || null);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const fetchHistory = async () => {
        try {
            const response = await fetch('http://localhost:8081/api/history');
            const data = await response.json();
            setHistory(data);
        } catch (error) {
            console.error('Error fetching history:', error);
        }
    };

    const adjustEnvironment = async (params) => {
        try {
            await fetch('http://localhost:8081/api/adjust-environment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(params),
            });
            fetchData();
        } catch (error) {
            console.error('Error adjusting environment:', error);
        }
    };

    const setAppliance = async (appliance, settings) => {
        try {
            await fetch('http://localhost:8081/api/set-appliance', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    appliance,
                    settings
                }),
            });
            fetchData();
        } catch (error) {
            console.error('Error setting appliance:', error);
        }
    };

    const tabs = [{
            id: 'dashboard',
            label: 'Dashboard',
            icon: '🏠'
        },
        {
            id: 'control',
            label: 'Control Panel',
            icon: '🎛️'
        },
        {
            id: 'analytics',
            label: 'Analytics',
            icon: '📊'
        },
        {
            id: 'sensors',
            label: 'Sensors',
            icon: '🌡️'
        },
        {
            id: 'appliances',
            label: 'Appliances',
            icon: '🔌'
        }
    ];

    return (
        <div className="App">
            <header className="app-header">
                <h1>🏠AI Home Appliance Manager</h1>
                <div className="status-indicator">
                    <div className={`status-dot ${currentData ? 'online' : 'offline'}`}></div>
                    <span>{currentData ? 'Online' : 'Offline'}</span>
                </div>
            </header>

            <nav className="tab-navigation">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => {
                            setActiveTab(tab.id);
                            if (tab.id === 'analytics') {
                                fetchHistory();
                            }
                        }}
                    >
                        <span className="tab-icon">{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </nav>

            <main className="main-content">
                {activeTab === 'dashboard' && (
                    <Dashboard
                        sensorData={sensorData}
                        applianceStatus={applianceStatus}
                        aiDecision={aiDecision}
                    />
                )}

                {activeTab === 'control' && (
                    <ControlPanel
                        sensorData={sensorData}
                        applianceStatus={applianceStatus}
                        onAdjustEnvironment={adjustEnvironment}
                        onSetAppliance={setAppliance}
                    />
                )}

                {activeTab === 'analytics' && (
                    <Analytics
                        history={history}
                        applianceStatus={applianceStatus}
                        sensorData={sensorData}
                    />
                )}

                {activeTab === 'sensors' && (
                    <SensorDisplay
                        sensorData={sensorData}
                        onAdjustEnvironment={adjustEnvironment}
                    />
                )}

                {activeTab === 'appliances' && (
                    <ApplianceStatus
                        applianceStatus={applianceStatus}
                        onSetAppliance={setAppliance}
                    />
                )}
            </main>
        </div>
    );
}

export default App;
