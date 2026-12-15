const STATUS_STYLES = {
    submitted: "bg-slate-100 text-slate-700 border-slate-200",
    under_review: "bg-amber-50 text-amber-700 border-amber-200",
    in_progress: "bg-blue-50 text-blue-700 border-blue-200",
    resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    rejected: "bg-rose-50 text-rose-700 border-rose-200"
};

const PRIORITY_STYLES = {
    low: "bg-slate-100 text-slate-600",
    medium: "bg-sky-50 text-sky-700",
    high: "bg-orange-50 text-orange-700",
    urgent: "bg-rose-100 text-rose-700 font-semibold"
};

const SEVERITY_STYLES = {
    low: "bg-slate-100 text-slate-600",
    medium: "bg-yellow-50 text-yellow-700",
    high: "bg-orange-50 text-orange-700",
    critical: "bg-red-100 text-red-700 font-semibold"
};

export const StatusBadge = ({ status }) => {
    const label = (status || "submitted").replace("_", " ");
    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border capitalize ${STATUS_STYLES[status] || STATUS_STYLES.submitted}`}>
            {label}
        </span>
    );
};

export const PriorityBadge = ({ priority }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium capitalize ${PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium}`}>
        {priority || "medium"}
    </span>
);

export const SeverityBadge = ({ severity }) => (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium capitalize ${SEVERITY_STYLES[severity] || SEVERITY_STYLES.medium}`}>
        {severity || "medium"}
    </span>
);
