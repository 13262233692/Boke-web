export const SEPOLIA_CHAIN_ID = 11155111

export const CONTRACT_ADDRESS = typeof process !== 'undefined' && process.env?.CONTRACT_ADDRESS
  ? process.env.CONTRACT_ADDRESS
  : ''

export const BLOG_REGISTRY_ADDRESS = CONTRACT_ADDRESS

export interface ArticleMeta {
  cid: string
  author: string
  title: string
  tags: string[]
  timestamp: number
  txHash: string
  blockNumber: number
}

export interface AuthorStats {
  address: string
  articleCount: number
  subscriberCount: number
}

export interface CachedArticle extends ArticleMeta {
  content: string
  pinnedAt: number
}

export const CONTRACT_ABI = [
  'event ArticlePublished(uint256 indexed id, address indexed author, string cid, string title)',
  'event Subscribed(address indexed subscriber, address indexed author)',
  'event Unsubscribed(address indexed subscriber, address indexed author)',
  'function publishArticle(string calldata cid, string calldata title, string[] calldata tags) external',
  'function subscribe(address author) external',
  'function unsubscribe(address author) external',
  'function getAuthorArticles(address author) external view returns (uint256[] memory)',
  'function getArticle(uint256 id) external view returns (tuple(string cid, string title, string[] tags, uint256 timestamp, address author))',
  'function articleCount() external view returns (uint256)',
  'function isSubscribed(address subscriber, address author) external view returns (bool)',
  'function subscriberCount(address author) external view returns (uint256)',
]

export const BLOG_REGISTRY_ABI = CONTRACT_ABI
