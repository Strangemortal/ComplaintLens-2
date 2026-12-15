const CATEGORY_RULES = [
    {
        category: "Billing & Payments",
        keywords: ["bill", "invoice", "payment", "refund", "charge", "charged", "overcharge", "subscription", "fee", "transaction"]
    },
    {
        category: "Technical & IT",
        keywords: ["bug", "crash", "error", "login", "password", "server", "down", "outage", "slow", "broken", "api", "app", "website", "system"]
    },
    {
        category: "Security & Privacy",
        keywords: ["breach", "hack", "unauthorized", "leak", "privacy", "security", "phishing", "fraud", "stolen", "data"]
    },
    {
        category: "Service & Support",
        keywords: ["support", "agent", "rude", "delay", "wait", "response", "service", "staff", "unhelpful", "ignored"]
    },
    {
        category: "Facilities & Safety",
        keywords: ["safety", "hazard", "fire", "water", "electricity", "elevator", "broken", "clean", "maintenance", "injury"]
    }
];

const CRITICAL_KEYWORDS = ["breach", "fraud", "unauthorized", "safety", "injury", "fire", "outage", "down", "stolen", "emergency", "critical"];
const HIGH_KEYWORDS = ["crash", "overcharge", "refund", "broken", "urgent", "blocked", "cannot", "failed", "stuck", "escalate"];
const LOW_KEYWORDS = ["typo", "suggestion", "minor", "cosmetic", "question", "feedback", "feature"];

const RECOMMENDED_ACTIONS_BY_CATEGORY = {
    "Billing & Payments": [
        "Verify transaction history and invoice records for the affected account.",
        "Issue a temporary hold or initiate refund review if duplicate/erroneous charge is confirmed.",
        "Notify the user with a clear timeline for billing adjustment."
    ],
    "Technical & IT": [
        "Reproduce the reported issue and capture server/client error logs.",
        "Assign to engineering/IT triage to check recent deployments or service health.",
        "Provide a workaround or status update to the affected user."
    ],
    "Security & Privacy": [
        "Immediately escalate to the Security & Compliance team for incident triage.",
        "Audit recent access logs and temporarily secure affected credentials.",
        "Document findings and prepare user notification if data exposure is confirmed."
    ],
    "Service & Support": [
        "Review interaction logs or ticket history with the support supervisor.",
        "Assign a senior representative to follow up directly with the complainant.",
        "Log coaching or process feedback to prevent recurrence."
    ],
    "Facilities & Safety": [
        "Dispatch facilities/maintenance team for an on-site inspection.",
        "Cordon off or mitigate any immediate physical hazard.",
        "Update the complainant once the area is verified safe."
    ],
    "General": [
        "Review complaint details and request any missing context from the user.",
        "Assign to the appropriate department lead for initial triage.",
        "Set status to Under Review and communicate expected SLA."
    ]
};

const assessComplaintText = (title = "", description = "") => {
    const text = `${title} ${description}`.toLowerCase();

    let bestCategory = "General";
    let bestScore = 0;

    for (const rule of CATEGORY_RULES) {
        const score = rule.keywords.reduce((acc, kw) => (text.includes(kw) ? acc + 1 : acc), 0);
        if (score > bestScore) {
            bestScore = score;
            bestCategory = rule.category;
        }
    }

    let suggestedSeverity = "medium";
    let suggestedPriority = "medium";

    const hasCritical = CRITICAL_KEYWORDS.some((kw) => text.includes(kw));
    const hasHigh = HIGH_KEYWORDS.some((kw) => text.includes(kw));
    const hasLow = LOW_KEYWORDS.some((kw) => text.includes(kw));

    if (hasCritical || bestCategory === "Security & Privacy") {
        suggestedSeverity = "critical";
        suggestedPriority = "urgent";
    } else if (hasHigh) {
        suggestedSeverity = "high";
        suggestedPriority = "high";
    } else if (hasLow) {
        suggestedSeverity = "low";
        suggestedPriority = "low";
    }

    const recommendedActions = RECOMMENDED_ACTIONS_BY_CATEGORY[bestCategory] || RECOMMENDED_ACTIONS_BY_CATEGORY.General;

    const summary = `Classified under ${bestCategory} with ${suggestedSeverity} severity and ${suggestedPriority} priority based on complaint indicators.`;

    return {
        suggestedCategory: bestCategory,
        suggestedSeverity,
        suggestedPriority,
        recommendedActions,
        summary,
        assessedAt: new Date()
    };
};

module.exports = { assessComplaintText };
