const TOPIC_TYPE_CONFIG = {
  concept: { bg: 'bg-purple-100 text-purple-800', text: 'Concept' },
  task: { bg: 'bg-blue-100 text-blue-800', text: 'Task' },
  reference: { bg: 'bg-teal-100 text-teal-800', text: 'Reference' },
  topic: { bg: 'bg-gray-100 text-gray-800', text: 'Topic' },
  glossary: { bg: 'bg-amber-100 text-amber-800', text: 'Glossary' },
};

const TopicTypeBadge = ({ topicType }) => {
  if (!topicType) return null;
  const config = TOPIC_TYPE_CONFIG[topicType] || { bg: 'bg-gray-100 text-gray-800', text: topicType };

  return (
    <span className={`${config.bg} px-2 py-0.5 rounded-full text-xs font-medium`}>
      {config.text}
    </span>
  );
};

export default TopicTypeBadge;
