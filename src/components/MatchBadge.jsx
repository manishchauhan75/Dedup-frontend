const MatchBadge = ({ matchPercentage, matchType }) => {
  const isExact = matchType === 'exact';

  return (
    <span
      className={`text-sm px-3 py-1 rounded-full font-medium ${
        isExact ? 'text-purple-800 bg-purple-200' : 'text-yellow-900 bg-yellow-200'
      }`}
    >
      {Number(matchPercentage).toFixed(2)}% &bull; {matchType}
    </span>
  );
};

export default MatchBadge;
