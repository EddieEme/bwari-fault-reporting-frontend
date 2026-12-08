export default function TicketChip({ ticketId, className = "" }) {
  return (
    <span className={`font-mono text-xs tracking-tight text-ink/70 ${className}`}>
      {ticketId}
    </span>
  );
}
