/**
 * 早八恐龙故事页面交互脚本
 * 河地大校园怪谈社区
 */

// 页面状态管理
const PageState = {
  isLiked: false,
  isBookmarked: false,
  isAudioPlaying: false,
  currentChapter: 1,
  comments: [],
  currentCommentPage: 1,
  commentsPerPage: 5
};

// DOM元素引用
const Elements = {
  likeBtn: null,
  bookmarkBtn: null,
  shareBtn: null,
  addCommentBtn: null,
  cancelCommentBtn: null,
  commentForm: null,
  newCommentForm: null,
  commentText: null,
  charRemaining: null,
  loadMoreCommentsBtn: null,
  commentsList: null,
  backToTopBtn: null,
  chapterNavLinks: null,
  likeCount: null,
  viewCount: null
};

// 模拟评论数据
const MockComments = [
  {
    id: 1,
    author: "夜行性动物",
    avatar: "夜",
    time: "3小时前",
    tag: "亲身经历",
    content: "我也曾在深夜看到过奇怪的影子，以前以为是幻觉，现在觉得可能也是某个失眠的古代灵魂。",
    likes: 24,
    replies: 3,
    isFeatured: true
  },
  {
    id: 2,
    author: "古生物爱好者",
    avatar: "古",
    time: "昨天 20:15",
    tag: "科学分析",
    content: "从科学角度，这可能是集体潜意识的表现。恐龙作为远古的象征，触动了人类对时间、存在和孤独的深层思考。",
    likes: 18,
    replies: 2,
    isFeatured: true
  },
  {
    id: 3,
    author: "失眠同好会",
    avatar: "失",
    time: "昨天 15:30",
    tag: "情感共鸣",
    content: "作为一个长期失眠者，我完全理解作者的心情。夜晚的校园确实有另一种生命在涌动。",
    likes: 12,
    replies: 0
  },
  {
    id: 4,
    author: "地质学学生",
    avatar: "地",
    time: "前天 22:45",
    tag: "科学解释",
    content: "地砖破碎的分布确实有规律，但考虑到学校的地基和树木根系生长，也可能是自然现象。不过我还是愿意相信是腕龙在夜间活动。",
    likes: 9,
    replies: 1
  },
  {
    id: 5,
    author: "月光诗人",
    avatar: "月",
    time: "前天 19:20",
    tag: "文学分析",
    content: "这不仅仅是一个怪谈，更是一篇优美的散文诗。失眠者与恐龙，两个孤独的灵魂在月光下相遇，太美了。",
    likes: 15,
    replies: 0
  },
  {
    id: 6,
    author: "雕塑守护者",
    avatar: "雕",
    time: "3天前 14:10",
    tag: "亲身经历",
    content: "我是学校雕塑维护小组的成员，我可以证实，恐龙雕像周围的树叶确实经常莫名消失，地砖也经常破损，我们一直以为是 vandalism...",
    likes: 22,
    replies: 5
  },
  {
    id: 7,
    author: "时间旅行者",
    avatar: "时",
    time: "4天前 11:30",
    tag: "类似遭遇",
    content: "我在图书馆的古老钟楼也有类似经历，每到午夜，钟声会比实际时间慢一秒，仿佛时间在那一刻凝固了。",
    likes: 7,
    replies: 2
  },
  {
    id: 8,
    author: "凌晨四点的校园",
    avatar: "凌",
    time: "5天前 04:20",
    tag: "亲身经历",
    content: "有次赶论文到凌晨四点，看到恐龙雕像在月光下的影子在移动，当时以为是自己眼花了，现在想想可能不是幻觉。",
    likes: 31,
    replies: 7
  }
];

// 初始化函数
function initPage() {
  // 获取DOM元素
  getElements();
  
  // 从localStorage加载状态
  loadState();
  
  // 设置事件监听器
  setupEventListeners();
  
  // 初始化页面组件
  initComponents();
  
  // 添加页面过渡效果
  setTimeout(() => {
    document.body.style.opacity = '1';
  }, 50);
}

// 获取DOM元素
function getElements() {
  Elements.likeBtn = document.getElementById('like-story');
  Elements.bookmarkBtn = document.getElementById('bookmark-story');
  Elements.shareBtn = document.getElementById('share-story');
  Elements.addCommentBtn = document.getElementById('add-comment-btn');
  Elements.cancelCommentBtn = document.getElementById('cancel-comment');
  Elements.commentForm = document.getElementById('comment-form');
  Elements.newCommentForm = document.getElementById('new-comment-form');
  Elements.commentText = document.getElementById('comment-text');
  Elements.charRemaining = document.getElementById('char-remaining');
  Elements.loadMoreCommentsBtn = document.getElementById('load-more-comments');
  Elements.commentsList = document.getElementById('comments-list');
  Elements.backToTopBtn = document.getElementById('back-to-top');
  Elements.chapterNavLinks = document.querySelectorAll('.chapter-nav .nav-link');
  Elements.likeCount = document.getElementById('like-count');
  Elements.viewCount = document.getElementById('view-count');
}

// 从localStorage加载状态
function loadState() {
  // 点赞状态
  PageState.isLiked = localStorage.getItem('dinosaurStoryLiked') === 'true';
  PageState.likeCount = parseInt(localStorage.getItem('dinosaurStoryLikeCount')) || 89;
  
  // 收藏状态
  PageState.isBookmarked = localStorage.getItem('dinosaurStoryBookmarked') === 'true';
  
  // 浏览量（模拟增加）
  const storedViewCount = parseInt(localStorage.getItem('dinosaurStoryViewCount')) || 1245;
  PageState.viewCount = storedViewCount + Math.floor(Math.random() * 3) + 1;
  localStorage.setItem('dinosaurStoryViewCount', PageState.viewCount.toString());
  
  // 评论数据
  const storedComments = localStorage.getItem('dinosaurStoryComments');
  PageState.comments = storedComments ? JSON.parse(storedComments) : MockComments;
}

// 保存状态到localStorage
function saveState() {
  localStorage.setItem('dinosaurStoryLiked', PageState.isLiked.toString());
  localStorage.setItem('dinosaurStoryLikeCount', PageState.likeCount.toString());
  localStorage.setItem('dinosaurStoryBookmarked', PageState.isBookmarked.toString());
  localStorage.setItem('dinosaurStoryViewCount', PageState.viewCount.toString());
  localStorage.setItem('dinosaurStoryComments', JSON.stringify(PageState.comments));
}

// 设置事件监听器
function setupEventListeners() {
  // 点赞按钮
  Elements.likeBtn.addEventListener('click', handleLike);
  
  // 收藏按钮
  Elements.bookmarkBtn.addEventListener('click', handleBookmark);
  
  // 分享按钮
  Elements.shareBtn.addEventListener('click', handleShare);
  
  // 评论相关
  Elements.addCommentBtn.addEventListener('click', showCommentForm);
  Elements.cancelCommentBtn.addEventListener('click', hideCommentForm);
  Elements.commentText.addEventListener('input', updateCharCount);
  Elements.newCommentForm.addEventListener('submit', handleCommentSubmit);
  Elements.loadMoreCommentsBtn.addEventListener('click', loadMoreComments);
    
  // 回到顶部
  Elements.backToTopBtn.addEventListener('click', scrollToTop);
  window.addEventListener('scroll', toggleBackToTopButton);
  
  // 章节导航
  Elements.chapterNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      scrollToChapter(targetId);
    });
  });
  
  // 窗口滚动事件
  window.addEventListener('scroll', highlightCurrentChapter);
  
  // 情感共鸣度动画
  window.addEventListener('load', animateEmpathyBars);
}

// 初始化页面组件
function initComponents() {
  // 更新点赞按钮状态
  updateLikeButton();
  
  // 更新收藏按钮状态
  updateBookmarkButton();
  
  // 更新统计数据
  updateStats();
  
  // 加载评论
  loadComments();
  
  // 隐藏回到顶部按钮
  Elements.backToTopBtn.style.display = 'none';
  
  // 添加CSS动画
  addCSSAnimations();
}

// 处理点赞
function handleLike() {
  PageState.isLiked = !PageState.isLiked;
  
  if (PageState.isLiked) {
    PageState.likeCount++;
    showNotification('感谢你的共鸣！');
  } else {
    PageState.likeCount--;
  }
  
  updateLikeButton();
  saveState();
}

// 更新点赞按钮
function updateLikeButton() {
  if (PageState.isLiked) {
    Elements.likeBtn.innerHTML = '<i class="fas fa-thumbs-up"></i> <span class="stat-count" id="like-count">' + PageState.likeCount.toLocaleString() + '</span>';
    Elements.likeBtn.style.backgroundColor = 'var(--color-primary)';
    Elements.likeBtn.style.color = 'var(--color-bg)';
  } else {
    Elements.likeBtn.innerHTML = '<i class="far fa-thumbs-up"></i> <span class="stat-count" id="like-count">' + PageState.likeCount.toLocaleString() + '</span>';
    Elements.likeBtn.style.backgroundColor = '';
    Elements.likeBtn.style.color = '';
  }
}

// 处理收藏
function handleBookmark() {
  PageState.isBookmarked = !PageState.isBookmarked;
  
  if (PageState.isBookmarked) {
    showNotification('故事已收藏！');
  } else {
    showNotification('已取消收藏');
  }
  
  updateBookmarkButton();
  saveState();
}

// 更新收藏按钮
function updateBookmarkButton() {
  if (PageState.isBookmarked) {
    Elements.bookmarkBtn.innerHTML = '<i class="fas fa-bookmark"></i> <span>已收藏</span>';
    Elements.bookmarkBtn.style.backgroundColor = 'var(--color-warning)';
    Elements.bookmarkBtn.style.color = 'var(--color-bg)';
  } else {
    Elements.bookmarkBtn.innerHTML = '<i class="far fa-bookmark"></i> <span>收藏</span>';
    Elements.bookmarkBtn.style.backgroundColor = '';
    Elements.bookmarkBtn.style.color = '';
  }
}

// 处理分享
function handleShare() {
  const shareData = {
    title: '早八恐龙：与亿万年前同族的夜会',
    text: '一个关于失眠者与恐龙雕像的校园怪谈，跨越亿万年的孤独共鸣。',
    url: window.location.href
  };
  
  if (navigator.share) {
    navigator.share(shareData)
      .then(() => console.log('分享成功'))
      .catch(error => {
        console.log('分享失败:', error);
        copyToClipboard();
      });
  } else {
    copyToClipboard();
  }
}

// 复制到剪贴板
function copyToClipboard() {
  navigator.clipboard.writeText(window.location.href)
    .then(() => {
      showNotification('链接已复制到剪贴板！');
    })
    .catch(err => {
      console.error('复制失败:', err);
      // 备用方案
      const textArea = document.createElement('textarea');
      textArea.value = window.location.href;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showNotification('链接已复制到剪贴板！');
    });
}

// 更新统计数据
function updateStats() {
  Elements.likeCount.textContent = PageState.likeCount.toLocaleString();
  Elements.viewCount.textContent = PageState.viewCount.toLocaleString();
}

// 显示评论表单
function showCommentForm() {
  Elements.commentForm.style.display = 'block';
  Elements.commentText.focus();
  Elements.addCommentBtn.style.display = 'none';
}

// 隐藏评论表单
function hideCommentForm() {
  Elements.commentForm.style.display = 'none';
  Elements.addCommentBtn.style.display = 'block';
  Elements.newCommentForm.reset();
  updateCharCount();
}

// 更新字符计数
function updateCharCount() {
  const maxLength = 1000;
  const currentLength = Elements.commentText.value.length;
  const remaining = maxLength - currentLength;
  Elements.charRemaining.textContent = remaining;
  
  if (remaining < 0) {
    Elements.charRemaining.style.color = 'var(--color-warning)';
  } else if (remaining < 100) {
    Elements.charRemaining.style.color = 'var(--color-primary)';
  } else {
    Elements.charRemaining.style.color = '';
  }
}

// 处理评论提交
function handleCommentSubmit(e) {
  e.preventDefault();
  
  const commentTextValue = Elements.commentText.value.trim();
  if (!commentTextValue) {
    showNotification('评论内容不能为空！', 'error');
    return;
  }
  
  const tags = Array.from(document.querySelectorAll('input[name="comment-tag"]:checked'))
    .map(checkbox => checkbox.value);
  
  const isAnonymous = document.getElementById('anonymous-comment').checked;
  
  // 创建新评论
  const newComment = {
    id: PageState.comments.length + 1,
    author: isAnonymous ? '匿名用户' : '我',
    avatar: isAnonymous ? '匿' : '我',
    time: '刚刚',
    tag: tags.length > 0 ? tags[0] : '用户评论',
    content: commentTextValue,
    likes: 0,
    replies: 0
  };
  
  // 添加到评论列表
  PageState.comments.unshift(newComment);
  saveState();
  
  // 添加到DOM
  addCommentToDOM(newComment, true);
  
  // 重置表单
  Elements.newCommentForm.reset();
  Elements.commentForm.style.display = 'none';
  Elements.addCommentBtn.style.display = 'block';
  updateCharCount();
  
  // 显示成功消息
  showNotification('评论发布成功！');
  
  // 更新评论数量
  updateCommentCount();
}

// 添加评论到DOM
function addCommentToDOM(comment, isNew = false) {
  const commentElement = document.createElement('div');
  commentElement.className = 'comment-card';
  if (comment.isFeatured) {
    commentElement.classList.add('featured');
  }
  
  if (isNew) {
    commentElement.classList.add('new-comment');
  }
  
  commentElement.innerHTML = `
    <div class="comment-header">
      <div class="comment-author">
        <div class="author-avatar">${comment.avatar}</div>
        <div class="author-info">
          <h4>${comment.author}</h4>
          <span class="comment-time">${comment.time}</span>
        </div>
      </div>
      <div class="comment-tag">${comment.tag}</div>
    </div>
    <div class="comment-body">
      <p>${comment.content}</p>
    </div>
    <div class="comment-stats">
      <span class="like-comment" data-id="${comment.id}">
        <i class="far fa-thumbs-up"></i> ${comment.likes}
      </span>
      <span class="reply-comment">
        <i class="fas fa-reply"></i> ${comment.replies || 0}
      </span>
    </div>
  `;
  
  // 添加到评论列表
  if (isNew) {
    Elements.commentsList.prepend(commentElement);
  } else {
    Elements.commentsList.appendChild(commentElement);
  }
  
  // 添加点赞事件
  const likeBtn = commentElement.querySelector('.like-comment');
  likeBtn.addEventListener('click', function() {
    const commentId = parseInt(this.getAttribute('data-id'));
    const likeCountElement = this.querySelector('i');
    const currentLikes = parseInt(this.textContent.match(/\d+/)[0]);
    
    // 更新UI
    this.innerHTML = `<i class="fas fa-thumbs-up"></i> ${currentLikes + 1}`;
    this.style.color = 'var(--color-primary)';
    
    // 更新数据
    const commentIndex = PageState.comments.findIndex(c => c.id === commentId);
    if (commentIndex !== -1) {
      PageState.comments[commentIndex].likes++;
      saveState();
    }
  });
}

// 加载评论
function loadComments() {
  const startIndex = (PageState.currentCommentPage - 1) * PageState.commentsPerPage;
  const endIndex = startIndex + PageState.commentsPerPage;
  
  // 显示加载动画
  Elements.loadMoreCommentsBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 加载中...';
  Elements.loadMoreCommentsBtn.disabled = true;
  
  // 模拟网络延迟
  setTimeout(() => {
    const commentsToShow = PageState.comments.slice(startIndex, endIndex);
    
    commentsToShow.forEach(comment => {
      // 如果是精选评论且已在页面显示，跳过
      if (comment.isFeatured && PageState.currentCommentPage === 1) {
        return;
      }
      addCommentToDOM(comment);
    });
    
    // 更新按钮状态
    if (endIndex >= PageState.comments.length) {
      Elements.loadMoreCommentsBtn.style.display = 'none';
    } else {
      Elements.loadMoreCommentsBtn.innerHTML = '<i class="fas fa-sync-alt"></i> 加载更多共鸣';
      Elements.loadMoreCommentsBtn.disabled = false;
    }
    
    // 更新评论数量
    updateCommentCount();
  }, 500);
}

// 加载更多评论
function loadMoreComments() {
  PageState.currentCommentPage++;
  loadComments();
}

// 更新评论数量
function updateCommentCount() {
  const commentCount = document.querySelector('.comments-count');
  if (commentCount) {
    commentCount.textContent = `(${PageState.comments.length})`;
  }
}



// 滚动到章节
function scrollToChapter(targetId) {
  const targetElement = document.querySelector(targetId);
  if (targetElement) {
    const offset = 80;
    const elementPosition = targetElement.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;
    
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
    
    // 更新导航高亮
    Elements.chapterNavLinks.forEach(link => link.classList.remove('active'));
    const activeLink = document.querySelector(`.chapter-nav .nav-link[href="${targetId}"]`);
    if (activeLink) {
      activeLink.classList.add('active');
    }
  }
}

// 高亮当前章节
function highlightCurrentChapter() {
  const chapters = document.querySelectorAll('.story-chapter');
  const navLinks = document.querySelectorAll('.chapter-nav .nav-link');
  
  let currentChapterId = '';
  const scrollPosition = window.pageYOffset + 100;
  
  chapters.forEach(chapter => {
    const chapterTop = chapter.offsetTop;
    const chapterHeight = chapter.offsetHeight;
    
    if (scrollPosition >= chapterTop && scrollPosition < chapterTop + chapterHeight) {
      currentChapterId = '#' + chapter.id;
    }
  });
  
  // 更新导航高亮
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === currentChapterId) {
      link.classList.add('active');
    }
  });
}

// 切换回到顶部按钮显示
function toggleBackToTopButton() {
  if (window.pageYOffset > 300) {
    Elements.backToTopBtn.style.display = 'block';
  } else {
    Elements.backToTopBtn.style.display = 'none';
  }
}

// 滚动到顶部
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

// 动画情感共鸣度条
function animateEmpathyBars() {
  const empathyBars = document.querySelectorAll('.empathy-fill');
  empathyBars.forEach((bar, index) => {
    const width = bar.style.width;
    bar.style.width = '0';
    
    setTimeout(() => {
      bar.style.width = width;
    }, index * 200);
  });
}

// 显示通知
function showNotification(message, type = 'success') {
  // 移除现有的通知
  const existingNotification = document.querySelector('.notification');
  if (existingNotification) {
    existingNotification.remove();
  }
  
  // 创建通知元素
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'error' ? 'var(--color-warning)' : 'var(--color-primary)'};
    color: var(--color-bg);
    padding: 1rem 1.5rem;
    border-radius: var(--border-radius);
    z-index: 1000;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    font-weight: 500;
  `;
  
  // 添加动画样式
  notification.style.animation = 'slideIn 0.3s ease';
  
  // 添加到页面
  document.body.appendChild(notification);
  
  // 3秒后移除
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// 添加CSS动画
function addCSSAnimations() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
    
    @keyframes pulse {
      0%, 100% { opacity: 0.7; }
      50% { opacity: 1; }
    }
    
    @keyframes highlight {
      0% { background-color: rgba(74, 156, 124, 0.1); }
      50% { background-color: rgba(74, 156, 124, 0.3); }
      100% { background-color: rgba(74, 156, 124, 0.1); }
    }
    
    .new-comment {
      animation: highlight 2s;
    }
    
    .ending-symbol {
      animation: pulse 2s infinite;
    }
  `;
  document.head.appendChild(style);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
  // 添加页面加载过渡
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.3s ease';
  
  // 初始化页面
  initPage();
  
  // 添加窗口resize事件
  window.addEventListener('resize', function() {
    // 重新计算章节高亮
    highlightCurrentChapter();
  });
});