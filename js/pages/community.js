/**
 * 河地大校园怪谈社区 - 社区讨论页独有脚本
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('社区页脚本加载');
    
    if (!window.Utils) {
        console.error('工具函数未加载');
        return;
    }
    
    const { DOM, Event, Storage, Format, Validation } = window.Utils;
    
    // 初始化社区功能
    initPostForm();
    initPostsList();
    initTopicFilter();
    initSearch();
    initPostInteractions();
    
    // 发帖表单
    function initPostForm() {
        const postForm = DOM.$('.post-form');
        if (!postForm) return;
        
        const titleInput = DOM.$('#post-title');
        const contentTextarea = DOM.$('#post-content');
        const submitBtn = DOM.$('.submit-post');
        
        if (!titleInput || !contentTextarea || !submitBtn) return;
        
        // 输入监听
        Event.on(titleInput, 'input', updateCharCount);
        Event.on(contentTextarea, 'input', updateCharCount);
        
        function updateCharCount() {
            const titleCount = titleInput.value.length;
            const contentCount = contentTextarea.value.length;
            
            // 可以在这里添加字符数显示
            console.log(`标题: ${titleCount}/100, 内容: ${contentCount}/1000`);
            
            // 验证输入
            const isValid = titleCount > 0 && titleCount <= 100 && 
                           contentCount > 0 && contentCount <= 1000;
            
            submitBtn.disabled = !isValid;
        }
        
        // 表单提交
        Event.on(postForm, 'submit', function(e) {
            e.preventDefault();
            
            const title = titleInput.value.trim();
            const content = contentTextarea.value.trim();
            const tag = DOM.$('#post-category')?.value || '讨论';
            
            if (!title || !content) {
                if (typeof showToast === 'function') {
                    showToast('请填写标题和内容', 'error');
                }
                return;
            }
            
            // 创建新帖子
            const newPost = {
                id: Date.now(),
                title: title,
                content: content,
                author: Storage.get('user_name', '匿名用户'),
                authorId: Storage.get('user_id', 'guest'),
                date: new Date().toISOString(),
                tag: tag,
                views: 0,
                likes: 0,
                comments: 0,
                isLiked: false
            };
            
            // 保存到存储
            const posts = Storage.get('community_posts', []);
            posts.unshift(newPost); // 添加到开头
            Storage.set('community_posts', posts);
            
            // 清空表单
            titleInput.value = '';
            contentTextarea.value = '';
            
            // 显示成功消息
            if (typeof showToast === 'function') {
                showToast('帖子发布成功', 'success');
            }
            
            // 刷新帖子列表
            renderPosts();
        });
    }
    
    // 初始化帖子列表
    function initPostsList() {
        renderPosts();
    }
    
    // 渲染帖子列表
    function renderPosts() {
        const postsContainer = DOM.$('.posts-container');
        if (!postsContainer) return;
        
        const posts = Storage.get('community_posts', []);
        
        if (posts.length === 0) {
            loadSamplePosts();
            return;
        }
        
        // 清空现有内容
        postsContainer.innerHTML = '';
        
        // 渲染每个帖子
        posts.forEach(post => {
            const postElement = createPostElement(post);
            postsContainer.appendChild(postElement);
        });
    }
    
    // 加载示例帖子
    function loadSamplePosts() {
        const samplePosts = [
            {
                id: 1,
                title: '大家有听说过旧教学楼的怪谈吗？',
                content: '最近听学长说起旧教学楼的怪事，想听听大家的经历...',
                author: '好奇新生',
                authorId: 'user001',
                date: '2026-03-20 14:30',
                tag: '讨论',
                views: 256,
                likes: 34,
                comments: 12,
                isLiked: false
            },
            {
                id: 2,
                title: '关于图书馆深夜事件的亲身经历',
                content: '昨晚在图书馆复习到很晚，遇到了不可思议的事情...',
                author: '夜读学子',
                authorId: 'user002',
                date: '2026-03-19 21:15',
                tag: '经历',
                views: 189,
                likes: 45,
                comments: 8,
                isLiked: true
            },
            {
                id: 3,
                title: '校园怪谈收集帖',
                content: '开个帖专门收集河地大的各种怪谈，欢迎大家分享...',
                author: '怪谈爱好者',
                authorId: 'user003',
                date: '2026-03-18 10:45',
                tag: '收集',
                views: 421,
                likes: 67,
                comments: 23,
                isLiked: false
            }
        ];
        
        Storage.set('community_posts', samplePosts);
        renderPosts();
    }
    
    // 创建帖子元素
    function createPostElement(post) {
        const postCard = DOM.createElement('article', 'post-card');
        DOM.setData(postCard, 'id', post.id);
        
        const authorInitial = post.author.charAt(0);
        const timeAgo = Format.timeAgo(post.date);
        
        postCard.innerHTML = `
            <div class="post-header">
                <div class="post-author">
                    <div class="author-avatar">${authorInitial}</div>
                    <div class="author-info">
                        <div class="author-name">${post.author}</div>
                        <div class="post-time">${timeAgo}</div>
                    </div>
                </div>
                <div class="post-tag">${post.tag}</div>
            </div>
            <h3 class="post-title">${post.title}</h3>
            <p class="post-excerpt">${Format.truncateText(post.content, 150)}</p>
            <div class="post-footer">
                <div class="post-stats">
                    <span><i class="fas fa-eye"></i> ${Format.formatNumber(post.views)}</span>
                    <span class="like-count"><i class="far fa-thumbs-up"></i> ${Format.formatNumber(post.likes)}</span>
                    <span><i class="far fa-comment"></i> ${Format.formatNumber(post.comments)}</span>
                </div>
                <a href="#" class="read-more">阅读全文</a>
            </div>
        `;
        
        // 添加事件监听
        const likeBtn = postCard.querySelector('.like-count');
        const readMoreBtn = postCard.querySelector('.read-more');
        
        // 点赞功能
        Event.on(likeBtn, 'click', function(e) {
            e.preventDefault();
            toggleLike(post.id, likeBtn);
        });
        
        // 阅读全文
        Event.on(readMoreBtn, 'click', function(e) {
            e.preventDefault();
            viewPostDetail(post.id);
        });
        
        return postCard;
    }
    
    // 点赞/取消点赞
    function toggleLike(postId, likeBtn) {
        const posts = Storage.get('community_posts', []);
        const postIndex = posts.findIndex(p => p.id === postId);
        
        if (postIndex === -1) return;
        
        const post = posts[postIndex];
        const isLiked = post.isLiked;
        
        if (isLiked) {
            // 取消点赞
            post.likes = Math.max(0, post.likes - 1);
            post.isLiked = false;
            likeBtn.innerHTML = `<i class="far fa-thumbs-up"></i> ${Format.formatNumber(post.likes)}`;
        } else {
            // 点赞
            post.likes++;
            post.isLiked = true;
            likeBtn.innerHTML = `<i class="fas fa-thumbs-up"></i> ${Format.formatNumber(post.likes)}`;
        }
        
        Storage.set('community_posts', posts);
        
        if (typeof showToast === 'function') {
            showToast(isLiked ? '已取消点赞' : '点赞成功', 'success');
        }
    }
    
    // 查看帖子详情
    function viewPostDetail(postId) {
        console.log('查看帖子详情:', postId);
        // 这里可以打开详情模态框或跳转到详情页
    }
    
    // 话题筛选
    function initTopicFilter() {
        const topicItems = DOM.$$('.topic-list li');
        
        topicItems.forEach(item => {
            Event.on(item, 'click', function() {
                const topic = this.querySelector('span:first-child')?.textContent;
                if (topic) {
                    filterPostsByTopic(topic);
                }
            });
        });
    }
    
    // 按话题筛选帖子
    function filterPostsByTopic(topic) {
        const postsContainer = DOM.$('.posts-container');
        const postCards = DOM.$$('.post-card');
        
        if (!postsContainer) return;
        
        if (topic === '全部') {
            postCards.forEach(card => DOM.show(card));
            return;
        }
        
        postCards.forEach(card => {
            const tag = card.querySelector('.post-tag')?.textContent;
            if (tag === topic) {
                DOM.show(card);
            } else {
                DOM.hide(card);
            }
        });
    }
    
    // 搜索功能
    function initSearch() {
        const searchInput = DOM.$('.search-box input');
        const searchBtn = DOM.$('.search-box button');
        
        if (!searchInput || !searchBtn) return;
        
        // 按钮点击搜索
        Event.on(searchBtn, 'click', performSearch);
        
        // 回车键搜索
        Event.on(searchInput, 'keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // 实时搜索（防抖）
        Event.on(searchInput, 'input', Event.debounce(performSearch, 300));
        
        function performSearch() {
            const keyword = searchInput.value.trim();
            
            if (!keyword) {
                // 清空搜索，显示所有
                const postCards = DOM.$$('.post-card');
                postCards.forEach(card => DOM.show(card));
                return;
            }
            
            const postCards = DOM.$$('.post-card');
            postCards.forEach(card => {
                const title = card.querySelector('.post-title')?.textContent.toLowerCase();
                const content = card.querySelector('.post-excerpt')?.textContent.toLowerCase();
                
                if (title.includes(keyword.toLowerCase()) || 
                    content.includes(keyword.toLowerCase())) {
                    DOM.show(card);
                } else {
                    DOM.hide(card);
                }
            });
        }
    }
    
    // 帖子交互功能
    function initPostInteractions() {
        // 可以添加更多交互功能
    }
});