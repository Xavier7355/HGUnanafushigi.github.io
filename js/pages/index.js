/**
 * 河地大校园怪谈社区 - 首页独有脚本
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('首页脚本加载');
    
    if (!window.Utils) {
        console.error('工具函数未加载');
        return;
    }
    
    const { DOM, Event, Storage, Format, Request } = window.Utils;
    
    // 初始化首页功能
    // initStoryFilter();
    initStoryList();
    // initPagination();
    
    // 故事筛选功能
    function initStoryFilter() {
        const filterBtns = DOM.$$('.filter-btn');
        const storyCards = DOM.$$('.story-card');
        
        if (!filterBtns.length || !storyCards.length) return;
        
        filterBtns.forEach(btn => {
            Event.on(btn, 'click', function() {
                // 更新按钮状态
                filterBtns.forEach(b => DOM.removeClass(b, 'active'));
                DOM.addClass(this, 'active');
                
                const filter = this.textContent.trim();
                filterStories(filter);
            });
        });
        
        function filterStories(filter) {
            storyCards.forEach(card => {
                DOM.show(card);
                
                if (filter === '全部') return;
                
                const cardType = DOM.getData(card, 'type') || '';
                if (filter !== cardType) {
                    DOM.hide(card);
                }
            });
        }
    }
    
    // 初始化故事列表
    function initStoryList() {
        
        return;
    }
    
    // 加载示例故事
    function loadSampleStories() {
        const sampleStories = [
            {
                id: 1,
                number: '怪谈 #001',
                title: '旧教学楼的脚步声',
                excerpt: '每到深夜，旧教学楼三楼总会传来规律的脚步声，但监控中从未拍到任何人影...',
                author: '匿名学生',
                date: '2026-03-20',
                views: 1250,
                likes: 89,
                comments: 23,
                type: '灵异',
                featured: true
            },
            {
                id: 2,
                number: '怪谈 #002',
                title: '图书馆的深夜读书声',
                excerpt: '闭馆后的图书馆，总有人在哲学区听到低沉的读书声，但书架间空无一人...',
                author: '书虫',
                date: '2026-03-19',
                views: 980,
                likes: 67,
                comments: 15,
                type: '超自然',
                featured: false
            },
            {
                id: 3,
                number: '怪谈 #003',
                title: '生物实验室的标本',
                excerpt: '据说生物实验室的某个标本会在午夜时分转动眼珠，注视经过的人...',
                author: '科学探索者',
                date: '2026-03-18',
                views: 1560,
                likes: 102,
                comments: 34,
                type: '恐怖',
                featured: true
            }
        ];
        
        Storage.set('stories', sampleStories);
        renderStories(sampleStories);
    }
    
    // 渲染故事列表
    function renderStories(stories) {
        const storyGrid = DOM.$('.story-grid');
        if (!storyGrid) return;
        
        // 清空现有内容
        storyGrid.innerHTML = '';
        
        stories.forEach(story => {
            const storyCard = createStoryCard(story);
            storyGrid.appendChild(storyCard);
        });
    }
    
    // 创建故事卡片
    function createStoryCard(story) {
        const card = DOM.createElement('article', 'story-card');
        DOM.setData(card, 'id', story.id);
        DOM.setData(card, 'type', story.type);
        
        let badge = '';
        if (story.featured) {
            badge = '<div class="story-badge">精选</div>';
        }
        
        card.innerHTML = `
            ${badge}
            <div class="story-number">${story.number}</div>
            <h3 class="story-title">${story.title}</h3>
            <p class="story-excerpt">${story.excerpt}</p>
            <div class="story-meta">
                <span>${story.author}</span>
                <span>${Format.timeAgo(story.date)}</span>
            </div>
            <div class="story-meta">
                <span><i class="fas fa-eye"></i> ${Format.formatNumber(story.views)}</span>
                <span><i class="fas fa-thumbs-up"></i> ${Format.formatNumber(story.likes)}</span>
                <span><i class="fas fa-comment"></i> ${Format.formatNumber(story.comments)}</span>
            </div>
            <button class="story-btn read-btn">阅读全文</button>
        `;
        
        // 添加点击事件
        const readBtn = card.querySelector('.read-btn');
        Event.on(readBtn, 'click', () => {
            viewStory(story.id);
        });
        
        return card;
    }
    
    // 查看故事
    function viewStory(storyId) {
        console.log('查看故事:', storyId);
        
        // 更新浏览计数
        const stories = Storage.get('stories', []);
        const storyIndex = stories.findIndex(s => s.id === storyId);
        
        if (storyIndex !== -1) {
            stories[storyIndex].views++;
            Storage.set('stories', stories);
        }
        
        // 显示阅读模态框
        openStoryModal(storyId);
    }
    
    // 打开故事模态框
    function openStoryModal(storyId) {
        const stories = Storage.get('stories', []);
        const story = stories.find(s => s.id === storyId);
        
        if (!story) return;
        
        // 创建模态框
        const modal = DOM.createElement('div', 'modal');
        modal.id = 'story-modal';
        
        const modalContent = DOM.createElement('div', 'modal-content');
        modalContent.innerHTML = `
            <div class="modal-header">
                <button class="close-modal">&times;</button>
                <h3>${story.title}</h3>
                <div class="story-meta">
                    <span>${story.number}</span>
                    <span>${story.author}</span>
                    <span>${Format.formatDate(story.date)}</span>
                </div>
            </div>
            <div class="modal-body">
                <div class="story-content">
                    <p>${story.excerpt}</p>
                    <p>这里是故事的完整内容...</p>
                    <p>（由于是示例，这里只显示部分内容）</p>
                </div>
                <div class="story-tags">
                    <span class="tag">${story.type}</span>
                    <span class="tag">校园</span>
                    <span class="tag">怪谈</span>
                </div>
            </div>
            <div class="modal-footer">
                <button class="action-btn like-btn"><i class="far fa-thumbs-up"></i> 点赞 (${story.likes})</button>
                <button class="action-btn comment-btn"><i class="far fa-comment"></i> 评论 (${story.comments})</button>
                <button class="action-btn share-btn"><i class="fas fa-share"></i> 分享</button>
            </div>
        `;
        
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // 显示模态框
        DOM.removeClass(modal, 'hidden');
        
        // 添加事件监听
        const closeBtn = modal.querySelector('.close-modal');
        Event.on(closeBtn, 'click', () => {
            document.body.removeChild(modal);
        });
        
        Event.on(modal, 'click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
        
        // 点赞功能
        const likeBtn = modal.querySelector('.like-btn');
        Event.on(likeBtn, 'click', () => {
            const stories = Storage.get('stories', []);
            const storyIndex = stories.findIndex(s => s.id === storyId);
            
            if (storyIndex !== -1) {
                stories[storyIndex].likes++;
                Storage.set('stories', stories);
                
                likeBtn.innerHTML = `<i class="fas fa-thumbs-up"></i> 点赞 (${stories[storyIndex].likes})`;
                DOM.addClass(likeBtn, 'liked');
                
                if (typeof showToast === 'function') {
                    showToast('点赞成功', 'success');
                }
            }
        });
    }
    
    // 分页功能
    function initPagination() {
        const pagination = DOM.$('.pagination');
        if (!pagination) return;
        
        const pageBtns = DOM.$$('.page-btn');
        const prevBtn = DOM.$('.prev-btn');
        const nextBtn = DOM.$('.next-btn');
        
        let currentPage = 1;
        const totalPages = 5;
        
        // 更新分页状态
        function updatePagination() {
            pageBtns.forEach((btn, index) => {
                const pageNum = index + 1;
                if (pageNum === currentPage) {
                    DOM.addClass(btn, 'active');
                } else {
                    DOM.removeClass(btn, 'active');
                }
            });
            
            // 更新按钮状态
            if (prevBtn) {
                prevBtn.disabled = currentPage === 1;
            }
            if (nextBtn) {
                nextBtn.disabled = currentPage === totalPages;
            }
            
            // 加载对应页面的数据
            loadPageData(currentPage);
        }
        
        // 页面按钮点击
        pageBtns.forEach((btn, index) => {
            Event.on(btn, 'click', () => {
                currentPage = index + 1;
                updatePagination();
            });
        });
        
        // 上一页
        if (prevBtn) {
            Event.on(prevBtn, 'click', () => {
                if (currentPage > 1) {
                    currentPage--;
                    updatePagination();
                }
            });
        }
        
        // 下一页
        if (nextBtn) {
            Event.on(nextBtn, 'click', () => {
                if (currentPage < totalPages) {
                    currentPage++;
                    updatePagination();
                }
            });
        }
        
        // 初始加载
        updatePagination();
    }
    
    // 加载页面数据
    function loadPageData(page) {
        console.log('加载第', page, '页数据');
        // 这里可以添加AJAX请求加载实际数据
    }
});