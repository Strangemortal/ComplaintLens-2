import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Sparkles, Clock, Save } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { PriorityBadge, SeverityBadge, StatusBadge } from "../components/Badges";

const ComplaintDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [complaint, setComplaint] = useState(null);
    const [activities, setActivities] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const [status, setStatus] = useState("");
    const [priority, setPriority] = useState("");
    const [severity, setSeverity] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [note, setNote] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get(`/complaints/${id}`);
                const c = res.data.complaint;
                setComplaint(c);
                setActivities(res.data.activities);
                setStatus(c.status);
                setPriority(c.priority);
                setSeverity(c.severity);
                setAssignedTo(c.assignedTo?._id || "");

                if (user?.role === "admin") {
                    const usersRes = await api.get("/users");
                    setAdmins(usersRes.data.users.filter((u) => u.role === "admin"));
                }
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id, user?.role]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage("");
        try {
            const res = await api.put(`/complaints/${id}`, {
                status,
                priority,
                severity,
                assignedTo: assignedTo || null,
                note: note.trim() || undefined
            });
            setComplaint(res.data.complaint);
            setActivities(res.data.activities);
            setNote("");
            setMessage("Complaint updated successfully.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="text-sm text-slate-500">Loading complaint details...</div>;
    if (!complaint) return <div className="text-sm text-rose-600">Complaint not found.</div>;

    return (
        <div className="space-y-6">
            <Link to="/complaints" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
                <ArrowLeft className="w-4 h-4" />
                Back to Complaints
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h1 className="text-xl font-bold text-slate-900">{complaint.title}</h1>
                                <p className="text-xs text-slate-500 mt-1">
                                    Submitted by {complaint.submittedBy?.name} on{" "}
                                    {new Date(complaint.createdAt).toLocaleString()}
                                </p>
                            </div>
                            <StatusBadge status={complaint.status} />
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                            <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                                {complaint.category}
                            </span>
                            <SeverityBadge severity={complaint.severity} />
                            <PriorityBadge priority={complaint.priority} />
                        </div>

                        <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed pt-2 border-t border-slate-100">
                            {complaint.description}
                        </p>
                    </div>

                    {/* AI Assessment */}
                    {complaint.aiAssessment?.summary && (
                        <div className="bg-white rounded-xl border border-indigo-200 p-6 space-y-3">
                            <div className="flex items-center gap-2 text-indigo-700 font-semibold text-sm">
                                <Sparkles className="w-4 h-4" />
                                Intelligent Complaint Assessment
                            </div>
                            <p className="text-sm text-slate-700">{complaint.aiAssessment.summary}</p>
                            {complaint.aiAssessment.recommendedActions?.length > 0 && (
                                <div>
                                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                                        Recommended Actions
                                    </p>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                                        {complaint.aiAssessment.recommendedActions.map((act, idx) => (
                                            <li key={idx}>{act}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Activity Timeline */}
                    <div className="bg-white rounded-xl border border-slate-200 p-6">
                        <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-500" />
                            Activity History
                        </h2>
                        <div className="space-y-4">
                            {activities.map((act) => (
                                <div key={act._id} className="flex items-start gap-3 text-sm border-l-2 border-slate-200 pl-4">
                                    <div className="flex-1">
                                        <p className="font-medium text-slate-900">{act.description}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            {act.performedBy?.name} &bull; {new Date(act.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    {act.newStatus && <StatusBadge status={act.newStatus} />}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Admin Controls */}
                {user?.role === "admin" && (
                    <div className="bg-white rounded-xl border border-slate-200 p-6 h-fit space-y-4">
                        <h2 className="text-base font-semibold text-slate-900">Admin Management</h2>
                        {message && (
                            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
                                {message}
                            </div>
                        )}
                        <form onSubmit={handleUpdate} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                                >
                                    <option value="submitted">Submitted</option>
                                    <option value="under_review">Under Review</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
                                <select
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="urgent">Urgent</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Severity</label>
                                <select
                                    value={severity}
                                    onChange={(e) => setSeverity(e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Assign To</label>
                                <select
                                    value={assignedTo}
                                    onChange={(e) => setAssignedTo(e.target.value)}
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                                >
                                    <option value="">Unassigned</option>
                                    {admins.map((a) => (
                                        <option key={a._id} value={a._id}>{a.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1">Activity Note</label>
                                <textarea
                                    rows={3}
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Optional resolution note..."
                                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50"
                            >
                                <Save className="w-4 h-4" />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ComplaintDetails;
