const ELEMENT_TYPE_CONFIG = {
  p: { bg: 'bg-blue-100 text-blue-800', text: 'Paragraph' },
  li: { bg: 'bg-purple-100 text-purple-800', text: 'List Item' },
  step: { bg: 'bg-emerald-100 text-emerald-800', text: 'Step' },
  note: { bg: 'bg-amber-100 text-amber-800', text: 'Note' },
  table: { bg: 'bg-teal-100 text-teal-800', text: 'Table' },
  xref: { bg: 'bg-pink-100 text-pink-800', text: 'Xref' },
  ph: { bg: 'bg-indigo-100 text-indigo-800', text: 'Phrase' },
  prolog: { bg: 'bg-gray-100 text-gray-800', text: 'Prolog' },
  context: { bg: 'bg-cyan-100 text-cyan-800', text: 'Context' },
  index: { bg: 'bg-orange-100 text-orange-800', text: 'Index' },
  shortdesc: { bg: 'bg-violet-100 text-violet-800', text: 'Short Description' },
  keyword: { bg: 'bg-lime-100 text-lime-800', text: 'Keyword' },
  indexterm: { bg: 'bg-rose-100 text-rose-800', text: 'Index Term' },
  ul: { bg: 'bg-sky-100 text-sky-800', text: 'Unordered List' },
  ol: { bg: 'bg-fuchsia-100 text-fuchsia-800', text: 'Ordered List' },
};

const ElementTypeBadge = ({ elementType }) => {
  if (!elementType) return null;
  const config = ELEMENT_TYPE_CONFIG[elementType] || { bg: 'bg-gray-100 text-gray-800', text: elementType };

  return (
    <span className={`${config.bg} px-2 py-0.5 rounded-full text-xs font-medium`}>
      {config.text}
    </span>
  );
};

export default ElementTypeBadge;
