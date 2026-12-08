/**
 * Comprehensive English stop words list excluded by default during text processing.
 */
export const ENGLISH_STOP_WORDS: ReadonlySet<string> = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'also', 'am', 'an',
  'and', 'any', 'are', 'arent', "aren't", 'as', 'at', 'be', 'because', 'been',
  'before', 'being', 'below', 'between', 'both', 'but', 'by', 'can', 'cannot',
  'cant', "can't", 'could', 'couldnt', "couldn't", 'did', 'didnt', "didn't",
  'do', 'does', 'doesnt', "doesn't", 'doing', 'dont', "don't", 'down', 'during',
  'each', 'even', 'few', 'for', 'from', 'further', 'get', 'got', 'had', 'hadnt',
  "hadn't", 'has', 'hasnt', "hasn't", 'have', 'havent', "haven't", 'having',
  'he', 'hed', "he'd", 'hell', "he'll", 'her', 'here', 'heres', "here's",
  'hers', 'herself', 'hes', "he's", 'him', 'himself', 'his', 'how', 'hows',
  "how's", 'however', 'i', 'id', "i'd", 'if', 'ill', "i'll", 'im', "i'm", 'in',
  'into', 'is', 'isnt', "isn't", 'it', 'its', "it's", 'itself', 'ive', "i've",
  'just', 'let', 'lets', "let's", 'like', 'may', 'me', 'might', 'more', 'most',
  'must', 'mustnt', "mustn't", 'my', 'myself', 'never', 'no', 'nor', 'not',
  'now', 'of', 'off', 'on', 'once', 'one', 'only', 'or', 'other', 'ought',
  'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'shall', 'shant',
  "shan't", 'she', 'shed', "she'd", 'shell', "she'll", 'shes', "she's",
  'should', 'shouldnt', "shouldn't", 'since', 'so', 'some', 'still', 'such',
  'than', 'that', 'thats', "that's", 'the', 'their', 'theirs', 'them',
  'themselves', 'then', 'there', 'theres', "there's", 'these', 'they', 'theyd',
  "they'd", 'theyll', "they'll", 'theyre', "they're", 'theyve', "they've",
  'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'upon', 'us',
  'very', 'was', 'wasnt', "wasn't", 'we', 'wed', "we'd", 'well', "we'll",
  'were', "we're", 'werent', "weren't", 'weve', "we've", 'what', 'whats',
  "what's", 'when', 'whens', "when's", 'where', 'wheres', "where's", 'whether',
  'which', 'while', 'who', 'whos', "who's", 'whom', 'whose', 'why', 'whys',
  "why's", 'will', 'with', 'within', 'without', 'wont', "won't", 'would',
  'wouldnt', "wouldn't", 'yet', 'you', 'youd', "you'd", 'youll', "you'll",
  'your', 'youre', "you're", 'yours', 'yourself', 'yourselves', 'youve',
  "you've",
])

export function isStopWord(word: string): boolean {
  return ENGLISH_STOP_WORDS.has(word.toLowerCase())
}
