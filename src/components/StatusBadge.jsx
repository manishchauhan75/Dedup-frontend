const STATUS_CONFIG = {
  // Duplicate-group status — reviewed is non-terminal (still awaiting
  // promote/dismiss), unlike promoted/dismissed/archived. "archived" =
  // promoted and every original file archived (the normal end state of a
  // promotion); "promoted" = promoted but files not (all) archived.
  pending: { bg: 'bg-amber-100 text-amber-800', text: 'Pending' },
  reviewed: { bg: 'bg-blue-100 text-blue-800', text: 'Reviewed' },
  promoted: { bg: 'bg-green-100 text-green-800', text: 'Promoted' },
  dismissed: { bg: 'bg-red-100 text-red-800', text: 'Dismissed' },
  archived: { bg: 'bg-slate-200 text-slate-700', text: 'Archived' },
  // Activity status - partial_success = promoted, but a reference rewrite
  // or the archive step failed (see the item's details.errors).
  success: { bg: 'bg-green-100 text-green-800', text: 'Success' },
  partial_success: { bg: 'bg-orange-100 text-orange-800', text: 'Partial' },
  failed: { bg: 'bg-red-100 text-red-800', text: 'Failed' },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || { bg: 'bg-gray-100 text-gray-800', text: status || 'Unknown' };

  return (
    <span className={`${config.bg} px-3 py-1 rounded-full text-sm font-medium`}>
      {config.text}
    </span>
  );
};

export default StatusBadge;
