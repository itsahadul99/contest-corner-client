/* eslint-disable react/prop-types */

// Small square mono tag. tone: solid (filled, important), outline, success, warn, error.
const TONES = {
    solid: "border-primary bg-primary text-primary-content",
    outline: "border-base-content text-base-content",
    success: "border-success text-success",
    warn: "border-warning text-warning",
    error: "border-error text-error",
    muted: "border-base-content/40 text-base-content/60",
};

const StatusTag = ({ children, tone = "outline" }) => (
    <span className={`label-mono inline-block whitespace-nowrap border-[1.5px] px-2 py-0.5 ${TONES[tone] || TONES.outline}`}>
        {children}
    </span>
);

export default StatusTag;
