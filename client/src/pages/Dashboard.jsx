import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Clock, CheckCircle2, AlertTriangle, PlusCircle } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { StatusBadge } from "../components/Badges";

const Dashboard = () => {
    const { user } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/complaints/analytics")
            .then((res) => setAnalytics(res.data.analytics))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <div className="text-sm text-slate-500">Loading dashboard...</div>;
    }

    const getCount = (arr, key) => arr?.find((item) => item._id === key)?.count || 0;
    const total = analytics?.total || 0;
    const openCount = getCount(analytics?.byStatus, "submitted") + getCount(analytics?.byStatus, "under_review") + getCount(analytics?.byStatus, "in_progress");
    const resolvedCount = getCount(analytics?.byStatus, "resolved");
    const urgentCount = getCount(analytics?.byPriority, "urgent") + getCount(analytics?.byPriority, "high");

    const stats = [
        { label: "Total Complaints", value: total, icon: FileText, color: "text-blue-600 bg-blue-50" },
        { label: "Active / Open", value: openCount, icon: Clock, color: "text-amber-600 bg-amber-50" },
        { label: "Resolved", value: resolvedCount, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
        { label: "High / Urgent", value: urgentCount, icon: AlertTriangle, color: "text-rose-600 bg-rose-50" }
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {user?.role === "admin" ? "Admin Dashboard" : "My Dashboard"}
                    </h1>
                    <p className="text-sm text-slate-500">
                        Overview of complaint activity and resolution progress
                    </p>
                </div>
                <Link
                    to="/submit"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors self-start"
                >
                    <PlusCircle className="w-4 h-4" />
                    Submit Complaint
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
                            <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${stat.color}`}>
                                <Icon className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
                                <p className="text-2xl font-bold text-slate-900 mt-0.5">{stat.value}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
                    <Link to="/complaints" className="text-sm text-blue-600 hover:underline font-medium">
                        View all complaints
                    </Link>
                </div>

                {analytics?.recentActivities?.length ? (
                    <div className="divide-y divide-slate-100">
                        {analytics.recentActivities.map((act) => (
                            <div key={act._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                    <p className="text-sm font-medium text-slate-900">
                                        {act.complaintId?.title || "Complaint"}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {act.description} &bull; by {act.performedBy?.name || "System"}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    {act.newStatus && <StatusBadge status={act.newStatus} />}
                                    <span className="text-xs text-slate-400">
                                        {new Date(act.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-slate-500">No recent activity yet. Submit a complaint to get started.</p>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
