import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Send } from "lucide-react";
import api from "../api/axios";
import { PriorityBadge, SeverityBadge } from "../components/Badges";

const CATEGORIES = [
    "General",
    "Billing & Payments",
    "Technical & IT",
    "Security & Privacy",
    "Service & Support",
    "Facilities & Safety"
];

const SubmitComplaint = () => {
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [severity, setSeverity] = useState("");
    const [priority, setPriority] = useState("");
    const [assessment, setAssessment] = useState(null);
    const [assessing, setAssessing] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleAssess = async () => {
        if (title.trim().length < 3 || description.trim().length < 5) {
            setError("Enter a title and description first to run AI assessment.");
            return;
        }
        setError("");
        setAssessing(true);
        try {
            const res = await api.post("/complaints/assess", { title, description });
            const ai = res.data.assessment;
            setAssessment(ai);
            if (!category) setCategory(ai.suggestedCategory);
            if (!severity) setSeverity(ai.suggestedSeverity);
            if (!priority) setPriority(ai.suggestedPriority);
        } catch (err) {
            setError(err.response?.data?.message || "AI assessment failed");
        } finally {
            setAssessing(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            const payload = { title, description };
            if (category) payload.category = category;
            if (severity) payload.severity = severity;
            if (priority) payload.priority = priority;

            const res = await api.post("/complaints", payload);
            navigate(`/complaints/${res.data.complaint._id}`);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to submit complaint");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Submit Complaint</h1>
                <p className="text-sm text-slate-500">
                    Describe your issue below. Use AI Assessment to auto-categorise and detect priority.
                </p>
            </div>

            {error && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Complaint Title</label>
                    <input
                        type="text"
                        required
                        minLength={3}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Duplicate charge on monthly invoice"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                    <textarea
                        rows={5}
                        required
                        minLength={10}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Provide clear details, dates, and impact..."
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div className="flex items-center justify-between pt-1">
                    <button
                        type="button"
                        onClick={handleAssess}
                        disabled={assessing}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-medium transition-colors"
                    >
                        <Sparkles className="w-4 h-4" />
                        {assessing ? "Analyzing..." : "Run AI Assessment"}
                    </button>
                    <span className="text-xs text-slate-400">Suggestions can be overridden below</span>
                </div>

                {assessment && (
                    <div className="rounded-xl bg-indigo-50/60 border border-indigo-200 p-4 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-indigo-900">
                            <Sparkles className="w-4 h-4 text-indigo-600" />
                            <span>AI Suggestion:</span>
                            <span className="px-2 py-0.5 rounded bg-white border border-indigo-200">
                                {assessment.suggestedCategory}
                            </span>
                            <SeverityBadge severity={assessment.suggestedSeverity} />
                            <PriorityBadge priority={assessment.suggestedPriority} />
                        </div>
                        <p className="text-xs text-slate-600">{assessment.summary}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Auto-detect</option>
                            {CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Severity</label>
                        <select
                            value={severity}
                            onChange={(e) => setSeverity(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Auto-detect</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">Auto-detect</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="urgent">Urgent</option>
                        </select>
                    </div>
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        <Send className="w-4 h-4" />
                        {submitting ? "Submitting..." : "Submit Complaint"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default SubmitComplaint;
