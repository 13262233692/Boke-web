## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        FE["React 前端<br/>Vite + TailwindCSS"]
        MM["MetaMask<br/>钱包交互"]
    end
    
    subgraph "智能合约层"
        SC["BlogRegistry 合约<br/>Sepolia 测试网"]
    end
    
    subgraph "后端服务层"
        BE["Node.js 后端<br/>Express"]
        PIN["IPFS Pinning<br/>服务"]
        IDX["合约事件<br/>索引缓存"]
        DB["SQLite<br/>缓存数据库"]
    end
    
    subgraph "存储层"
        IPFS["IPFS 网络<br/>Kubo 节点 / 公共网关"]
    end
    
    FE -->|"ethers.js 调用合约"| SC
    FE -->|"MetaMask 签名交易"| MM
    MM -->|"交易广播"| SC
    FE -->|"HTTP API"| BE
    FE -->|"IPFS 网关读取"| IPFS
    BE -->|"Pin/Add 内容"| IPFS
    BE -->|"监听合约事件"| SC
    IDX -->|"存储索引"| DB
    BE -->|"查询缓存"| DB
```

## 2. 技术说明

- **前端**: React@18 + TailwindCSS@3 + Vite + ethers.js@6 + Motion (动画)
- **初始化工具**: Vite (create-vite)
- **智能合约**: Solidity@0.8.x + Hardhat + OpenZeppelin
- **后端**: Express@4 + ethers.js@6 + ipfs-http-client + better-sqlite3
- **数据库**: SQLite（轻量索引缓存）
- **IPFS**: 公共网关 + ipfs-http-client 连接本地/远程节点
- **测试网**: Ethereum Sepolia

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 首页 - 最新文章、热门作者、平台统计 |
| `/publish` | 发布编辑器 - Markdown 编辑与 IPFS 上传 |
| `/article/:cid` | 文章详情 - IPFS 内容渲染 |
| `/profile` | 个人中心 - 我的文章、我的订阅 |
| `/subscriptions` | 订阅列表 - 订阅动态流与发现作者 |

## 4. API 定义

### 4.1 后端 REST API

```typescript
interface ArticleMeta {
  cid: string
  author: string
  title: string
  tags: string[]
  timestamp: number
  txHash: string
  blockNumber: number
}

interface AuthorStats {
  address: string
  articleCount: number
  subscriberCount: number
}

interface CachedArticle extends ArticleMeta {
  content: string
  pinnedAt: number
}

// GET /api/articles?page=1&limit=20
// 获取文章列表（从缓存）
type GetArticlesResponse = {
  articles: ArticleMeta[]
  total: number
  page: number
}

// GET /api/articles/:cid
// 获取文章内容（缓存优先，回退 IPFS 网关）
type GetArticleResponse = CachedArticle

// POST /api/pin
// 请求 Pin 内容到 IPFS
type PinRequest = { cid: string }
type PinResponse = { success: boolean; cid: string; pinnedAt: number }

// GET /api/authors/:address
// 获取作者统计信息
type GetAuthorResponse = AuthorStats & {
  articles: ArticleMeta[]
}

// GET /api/subscriptions/:address
// 获取某地址的订阅列表
type GetSubscriptionsResponse = {
  subscriptions: string[]
  feed: ArticleMeta[]
}

// GET /api/stats
// 平台统计
type GetStatsResponse = {
  totalArticles: number
  totalAuthors: number
  totalSubscriptions: number
  pinnedCIDs: number
}

// GET /api/search?q=keyword&tag=tag
// 搜索文章
type SearchResponse = {
  articles: ArticleMeta[]
}
```

## 5. 服务器架构图

```mermaid
graph LR
    A["Express Router"] --> B["Article Controller"]
    A --> C["Pin Controller"]
    A --> D["Stats Controller"]
    B --> E["Article Service"]
    C --> F["IPFS Service"]
    D --> G["Stats Service"]
    E --> H["SQLite Repository"]
    F --> I["IPFS Node"]
    E --> I
    G --> H
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    ARTICLES {
        string cid PK
        string author
        string title
        string tags
        integer timestamp
        string tx_hash
        integer block_number
        text content
        integer pinned_at
        integer created_at
    }
    
    AUTHORS {
        string address PK
        integer article_count
        integer subscriber_count
        integer last_active
    }
    
    SUBSCRIPTIONS {
        integer id PK
        string subscriber
        string author
        integer timestamp
        string tx_hash
    }
    
    PIN_QUEUE {
        integer id PK
        string cid
        string status
        integer created_at
        integer pinned_at
    }
    
    AUTHORS ||--o{ ARTICLES : "publishes"
    SUBSCRIPTIONS }o--|| AUTHORS : "subscribes_to"
    PIN_QUEUE }o--|| ARTICLES : "pins"
```

### 6.2 数据定义语言

```sql
CREATE TABLE articles (
  cid TEXT PRIMARY KEY,
  author TEXT NOT NULL,
  title TEXT NOT NULL,
  tags TEXT DEFAULT '[]',
  timestamp INTEGER NOT NULL,
  tx_hash TEXT NOT NULL,
  block_number INTEGER NOT NULL,
  content TEXT,
  pinned_at INTEGER,
  created_at INTEGER DEFAULT (strftime('%s', 'now'))
);

CREATE TABLE authors (
  address TEXT PRIMARY KEY,
  article_count INTEGER DEFAULT 0,
  subscriber_count INTEGER DEFAULT 0,
  last_active INTEGER DEFAULT (strftime('%s', 'now'))
);

CREATE TABLE subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subscriber TEXT NOT NULL,
  author TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  tx_hash TEXT NOT NULL,
  UNIQUE(subscriber, author)
);

CREATE TABLE pin_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cid TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  pinned_at INTEGER
);

CREATE INDEX idx_articles_author ON articles(author);
CREATE INDEX idx_articles_timestamp ON articles(timestamp DESC);
CREATE INDEX idx_subscriptions_subscriber ON subscriptions(subscriber);
CREATE INDEX idx_subscriptions_author ON subscriptions(author);
CREATE INDEX idx_pin_queue_status ON pin_queue(status);
```

## 7. 智能合约接口

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BlogRegistry {
    struct Article {
        string cid;
        string title;
        string[] tags;
        uint256 timestamp;
        address author;
    }
    
    struct Subscription {
        address subscriber;
        address author;
        uint256 timestamp;
    }
    
    mapping(uint256 => Article) public articles;
    mapping(address => uint256[]) public authorArticles;
    mapping(address => mapping(address => bool)) public isSubscribed;
    mapping(address => uint256) public subscriberCount;
    
    uint256 public articleCount;
    
    event ArticlePublished(uint256 indexed id, address indexed author, string cid, string title);
    event Subscribed(address indexed subscriber, address indexed author);
    event Unsubscribed(address indexed subscriber, address indexed author);
    
    function publishArticle(string calldata cid, string calldata title, string[] calldata tags) external;
    function subscribe(address author) external;
    function unsubscribe(address author) external;
    function getAuthorArticles(address author) external view returns (uint256[] memory);
    function getArticle(uint256 id) external view returns (Article memory);
}
```
