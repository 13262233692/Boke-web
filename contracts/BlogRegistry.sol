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

    mapping(uint256 => Article) public articles;
    mapping(address => uint256[]) public authorArticles;
    mapping(address => mapping(address => bool)) public isSubscribed;
    mapping(address => uint256) public subscriberCount;

    uint256 public articleCount;

    event ArticlePublished(uint256 id, address author, string cid, string title);
    event Subscribed(address subscriber, address author);
    event Unsubscribed(address subscriber, address author);

    function publishArticle(string memory cid, string memory title, string[] memory tags) public {
        uint256 id = articleCount;
        articles[id].cid = cid;
        articles[id].title = title;
        articles[id].tags = tags;
        articles[id].timestamp = block.timestamp;
        articles[id].author = msg.sender;
        authorArticles[msg.sender].push(id);
        articleCount++;
        emit ArticlePublished(id, msg.sender, cid, title);
    }

    function subscribe(address author) public {
        require(!isSubscribed[msg.sender][author], "Already subscribed");
        isSubscribed[msg.sender][author] = true;
        subscriberCount[author]++;
        emit Subscribed(msg.sender, author);
    }

    function unsubscribe(address author) public {
        require(isSubscribed[msg.sender][author], "Not subscribed");
        isSubscribed[msg.sender][author] = false;
        subscriberCount[author]--;
        emit Unsubscribed(msg.sender, author);
    }

    function getAuthorArticles(address author) public view returns (uint256[] memory) {
        return authorArticles[author];
    }

    function getArticle(uint256 id) public view returns (string memory cid, string memory title, string[] memory tags, uint256 timestamp, address author) {
        Article storage a = articles[id];
        return (a.cid, a.title, a.tags, a.timestamp, a.author);
    }

    function getArticleCount() public view returns (uint256) {
        return articleCount;
    }
}
