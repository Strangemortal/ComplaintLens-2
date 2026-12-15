import { useEffect, useState } from "react";
import api from "../api/axios";

const BreakdownCard = ({ title, items, total }) => (
    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {items?.length ? (
            <div className="space-y-3">
                {items.map((item) => {
                    const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
                    return (
                        <div key={item._id || "unknown"} className="space-y-1">
                            <div className="flex justify-between text-sm">
                                <span className="capitalize text-slate-700 font-medium">
                                    {(item._id || "General").replace("_", " ")}
                                </span>
                                <span className="text-slate-500">
                                    {item.count} ({pct}%)
                                </span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-blue-600 rounded-full"
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        ) : (
            <p className="text-sm text-slate-500">No data available.</p>
        )}
    </div>
);

const Analytics = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/complaints/analytics")
            .then((res) => setAnalytics(res.data.analytics))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-sm text-slate-500">Loading analytics...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
                <p className="text-sm text-slate-500">
                    Distribution of complaints across status, priority, severity, and category
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <BreakdownCard title="By Status" items={analytics?.byStatus} total={analytics?.total || 0} />
                <BreakdownCard title="By Priority" items={analytics?.byPriority} total={analytics?.total || 0} />
                <BreakdownCard title="By Severity" items={analytics?.bySeverity} total={analytics?.total || 0} />
                <BreakdownCard title="By Category" items={analytics?.byCategory} total={analytics?.total || 0} />
            </div>
        </div>
    );
};

export default Analytics;
