import React, { useState, useEffect } from 'react';
import { Activity, Server, Database, AlertCircle, RefreshCw, Cpu, HardDrive, Clock, CheckCircle, Send, MessageSquare, Trash2 } from 'lucide-react';
import SentinelService from '../../../services/SentinelService';
import toast from 'react-hot-toast';

const GaugyanAIDashboard = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [running, setRunning] = useState(false);
    const [logType, setLogType] = useState('all');
    const [chatMessage, setChatMessage] = useState('');
    const [messages, setMessages] = useState([
        { id: 1, sender: 'ai', text: 'Hello! I am Gaugyan AI Sentinel. I monitor your platform health. Click "Run Check" to get the latest diagnostics.' }
    ]);
    const [sessionStart] = useState(Date.now());

    const fetchAlerts = async () => {
        setLoading(true);
        try {
            const data = await SentinelService.getAlerts();
            setAlerts(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Dashboard fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const runCheck = async () => {
        setRunning(true);
        try {
            const result = await SentinelService.runcheck();
            if (result) {
                toast.success('Sentinel check completed');
                await fetchAlerts();
                setMessages(prev => [...prev, {
                    id: Date.now(),
                    sender: 'ai',
                    text: `Check complete. Found ${result.issues || 0} issues. System status: ${result.status || 'OK'}`
                }]);
            }
        } catch (e) {
            toast.error('Sentinel check failed');
        } finally {
            setRunning(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
        const interval = setInterval(fetchAlerts, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleSendMessage = () => {
        if (!chatMessage.trim()) return;
        const userMsg = { id: Date.now(), sender: 'user', text: chatMessage };
        setMessages(prev => [...prev, userMsg]);
        setChatMessage('');

        // Simple rule-based response
        const lower = chatMessage.toLowerCase();
        let response = 'I can help analyze system health. Try running a Sentinel check above for live diagnostics.';
        if (lower.includes('error') || lower.includes('issue')) {
            response = `There are currently ${alerts.filter(a => a.severity === 'critical').length} critical alerts. Click "Run Check" for a full diagnostic.`;
        } else if (lower.includes('status') || lower.includes('health')) {
            response = alerts.length === 0 ? 'System appears healthy — no active alerts detected.' : `${alerts.length} alert(s) active. Review the Sentinel Alerts panel.`;
        } else if (lower.includes('run') || lower.includes('check')) {
            runCheck();
            response = 'Running Sentinel check now...';
        }

        setTimeout(() => {
            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: response }]);
        }, 600);
    };

    const getUptimeStr = () => {
        const secs = Math.floor((Date.now() - sessionStart) / 1000);
        const h = Math.floor(secs / 3600);
        const m = Math.floor((secs % 3600) / 60);
        return `${h}h ${m}m`;
    };

    const filteredAlerts = logType === 'all' ? alerts : alerts.filter(a => a.severity === logType);
    const criticalCount = alerts.filter(a => a.severity === 'critical').length;

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[#1F5B6B] flex items-center gap-2">
                        <Activity className="h-8 w-8" />
                        Gaugyan AI Monitor (Shunya Sentinel)
                    </h1>
                    <p className="text-gray-500">Real-time system health, error trapping, and diagnostics</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={runCheck}
                        disabled={running}
                        className="flex items-center gap-2 px-4 py-2 bg-[#1F5B6B] text-white rounded-lg hover:bg-[#164450] transition-colors text-sm font-medium disabled:opacity-60"
                    >
                        <RefreshCw size={16} className={running ? 'animate-spin' : ''} />
                        {running ? 'Running...' : 'Run Check'}
                    </button>
                    <button
                        onClick={fetchAlerts}
                        className={`p-2 rounded-full hover:bg-gray-100 transition-all ${loading ? 'animate-spin' : ''}`}
                        title="Refresh Alerts"
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>
            </div>

            {/* Health Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Clock size={20} /></div>
                        <span className="text-gray-500 text-sm font-medium">Session Uptime</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-800">{getUptimeStr()}</div>
                    <div className="text-xs text-green-600 flex items-center gap-1 mt-1">
                        <CheckCircle size={10} /> Online
                    </div>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Server size={20} /></div>
                        <span className="text-gray-500 text-sm font-medium">Total Alerts</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-800">{alerts.length}</div>
                    <span className="text-xs text-gray-400">Active monitoring</span>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertCircle size={20} /></div>
                        <span className="text-gray-500 text-sm font-medium">Critical</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-800">{criticalCount}</div>
                    <div className="text-xs text-gray-400 mt-1">Require attention</div>
                </div>

                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Cpu size={20} /></div>
                        <span className="text-gray-500 text-sm font-medium">Sentinel Status</span>
                    </div>
                    <div className="text-2xl font-bold text-gray-800">
                        {criticalCount > 0 ? 'Review' : 'Healthy'}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">PostgreSQL + Node.js</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Module Status */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <HardDrive size={18} /> Module Health
                    </h3>
                    <div className="space-y-4">
                        {[
                            { name: 'Frontend Bundle', status: 'operational' },
                            { name: 'Gateway API', status: alerts.length > 0 ? 'degraded' : 'operational' },
                            { name: 'Sentinel', status: 'operational' },
                            { name: 'PostgreSQL', status: criticalCount > 0 ? 'review' : 'operational' },
                        ].map((module, idx) => (
                            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <span className="text-sm font-medium text-gray-700">{module.name}</span>
                                <span className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-full uppercase ${module.status === 'operational' ? 'text-green-600 bg-green-100' :
                                        module.status === 'degraded' ? 'text-yellow-600 bg-yellow-100' :
                                            'text-red-600 bg-red-100'
                                    }`}>
                                    <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${module.status === 'operational' ? 'bg-green-600' :
                                            module.status === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'
                                        }`}></div>
                                    {module.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chat Widget */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-[500px]">
                    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                        <MessageSquare size={18} /> Chat with Gaugyan AI
                    </h3>
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 mb-4 p-2 bg-gray-50 rounded-xl border border-gray-100">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.sender === 'user'
                                    ? 'bg-[#1F5B6B] text-white rounded-br-none'
                                    : 'bg-white border border-gray-200 text-gray-700 rounded-bl-none shadow-sm'
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={chatMessage}
                            onChange={(e) => setChatMessage(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                            placeholder="Ask about system health, errors..."
                            className="flex-1 p-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                        />
                        <button
                            onClick={handleSendMessage}
                            className="p-2 bg-[#1F5B6B] text-white rounded-lg hover:bg-[#164450] transition-colors"
                        >
                            <Send size={18} />
                        </button>
                    </div>
                </div>

                {/* Alerts Panel */}
                <div className="lg:col-span-1 bg-[#1e1e1e] p-6 rounded-xl shadow-sm border border-gray-800 text-gray-300 font-mono text-sm max-h-[500px] flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-white flex items-center gap-2">
                            <AlertCircle size={18} /> Sentinel Alerts
                        </h3>
                    </div>

                    <div className="flex gap-2 bg-gray-800 p-1 rounded-lg mb-2">
                        <button onClick={() => setLogType('all')} className={`px-2 py-1 text-xs rounded ${logType === 'all' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}>All</button>
                        <button onClick={() => setLogType('critical')} className={`px-2 py-1 text-xs rounded ${logType === 'critical' ? 'bg-red-600 text-white' : 'text-gray-400'}`}>Critical</button>
                        <button onClick={() => setLogType('warning')} className={`px-2 py-1 text-xs rounded ${logType === 'warning' ? 'bg-yellow-600 text-white' : 'text-gray-400'}`}>Warning</button>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/30 p-2 rounded-lg leading-relaxed space-y-2">
                        {loading ? (
                            <div className="text-gray-500 text-center italic mt-10 animate-pulse">Loading alerts...</div>
                        ) : filteredAlerts.length === 0 ? (
                            <div className="text-gray-500 text-center italic mt-10">
                                {alerts.length === 0 ? '✅ No active alerts — system is healthy.' : 'No alerts for this filter.'}
                            </div>
                        ) : (
                            filteredAlerts.map((alert, idx) => (
                                <div key={alert.id || idx} className={`p-2 rounded border-l-2 text-xs ${alert.severity === 'critical' ? 'border-red-500 bg-red-900/10' :
                                        alert.severity === 'warning' ? 'border-yellow-500 bg-yellow-900/10' :
                                            'border-blue-500 bg-blue-900/10'
                                    }`}>
                                    <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                                        <span>{alert.createdAt ? new Date(alert.createdAt).toLocaleTimeString() : 'now'}</span>
                                        <span className="uppercase font-bold">{alert.severity || 'info'}</span>
                                    </div>
                                    <div className="font-semibold text-white mb-1">{alert.message || alert.title || 'Alert'}</div>
                                    {alert.details && (
                                        <div className="text-gray-400 break-all">{String(alert.details).substring(0, 100)}</div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GaugyanAIDashboard;
