import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Trash2, Eye, PlusCircle } from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { PriorityBadge, SeverityBadge, StatusBadge } from "../components/Badges";

const Complaints = () => {
    const { user } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("");

    useEffect(() => {
        let active = true;
        const params = {};
        if (search) params.search = search;
        if (statusFilter) params.status = statusFilter;
        if (priorityFilter) params.priority = priorityFilter;

        api.get("/complaints", { params })
            .then((res) => {
                if (active) setComplaints(res.data.complaints);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [search, statusFilter, priorityFilter]);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this complaint permanently?")) return;
        await api.delete(`/complaints/${id}`);
        setComplaints((prev) => prev.filter((c) => c._id !== id));
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {user?.role === "admin" ? "All Complaints" : "My Complaints"}
                    </h1>
                    <p className="text-sm text-slate-500">
                        Search, filter, and track complaint resolution status
                    </p>
                </div>
                <Link
                    to="/submit"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium self-start"
                >
                    <PlusCircle className="w-4 h-4" />
                    New Complaint
                </Link>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search title or description..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="">All Statuses</option>
                    <option value="submitted">Submitted</option>
                    <option value="under_review">Under Review</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                </select>
                <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="">All Priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                </select>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {loading ? (
                    <div className="p-6 text-sm text-slate-500">Loading complaints...</div>
                ) : complaints.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">No complaints found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase">
                                    <th className="py-3 px-4">Title</th>
                                    <th className="py-3 px-4">Category</th>
                                    <th className="py-3 px-4">Severity</th>
                                    <th className="py-3 px-4">Priority</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4">Date</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-sm">
                                {complaints.map((c) => (
                                    <tr key={c._id} className="hover:bg-slate-50/70">
                                        <td className="py-3.5 px-4 font-medium text-slate-900">
                                            <Link to={`/complaints/${c._id}`} className="hover:text-blue-600">
                                                {c.title}
                                            </Link>
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-600">{c.category}</td>
                                        <td className="py-3.5 px-4"><SeverityBadge severity={c.severity} /></td>
                                        <td className="py-3.5 px-4"><PriorityBadge priority={c.priority} /></td>
                                        <td className="py-3.5 px-4"><StatusBadge status={c.status} /></td>
                                        <td className="py-3.5 px-4 text-slate-500">
                                            {new Date(c.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-3.5 px-4 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link
                                                    to={`/complaints/${c._id}`}
                                                    className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                                                    title="View details"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Link>
                                                {user?.role === "admin" && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(c._id)}
                                                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Complaints;
