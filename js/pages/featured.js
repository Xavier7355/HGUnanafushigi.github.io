/**
 * 河地大校园怪谈社区 - 精选投稿页独有脚本
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('精选投稿页脚本加载');
    
    if (!window.Utils) {
        console.error('工具函数未加载');
        return;
    }
    
    const { DOM, Event, Storage, Format } = window.Utils;
    
    // 初始化精选页功能
    initFeaturedStories();
    initSortOptions();
    initContestInfo();
    
    // 初始化精选故事
    function initFeaturedStories() {
        const featuredContainer = DOM.$('.featured-stories');
        if (!featuredContainer) return;
        
        // 从存储获取故事
        const allStories = Storage.get('stories', []);
        const featuredStories = allStories.filter(story => story.featured);
        
        if (featuredStories.length === 0) {
            loadSampleFeaturedStories();
        } else {
            renderFeaturedStories(featuredStories);
        }
    }
    
    // 加载示例精选故事
    function loadSampleFeaturedStories() {
        const featuredStories = [
            {
                id: 101,
                number: '精选 #001',
                title: '被诅咒的音乐教室',
                excerpt: '传闻音乐教室的钢琴会在午夜自动演奏，音符中藏着不为人知的秘密...',
                author: '音乐系学生',
                date: '2026-03-15',
                views: 2100,
                likes: 156,
                comments: 42,
                tags: ['灵异', '音乐', '诅咒'],
                rating: 4.8,
                featured: true
            },
            {
                id: 102,
                number: '精选 #002',
                title: '实验楼的午夜访客',
                excerpt: '保安声称每晚都能在监控中看到白影穿梭于实验楼，但白天检查却毫无痕迹...',
                author: '夜班保安',
                date: '2026-03-10',
                views: 1850,
                likes: 128,
                comments: 31,
                tags: ['超自然', '实验楼', '监控'],
                rating: 4.5,
                featured: true
            },
            {
                id: 103,
                number: '精选 #003',
                title: '宿舍楼的镜子传说',
                excerpt: '据说对着304宿舍的镜子在午夜12点说出特定咒语，就能看到...',
                author: '住宿生',
                date: '2026-03-05',
                views: 2450,
                likes: 189,
                comments: 56,
                tags: ['恐怖', '宿舍', '镜子'],
                rating: 4.9,
                featured: true
            }
        ];
        
        renderFeaturedStories(featuredStories);
    }
    
    // 渲染精选故事
    function renderFeaturedStories(stories) {
        const featuredContainer = DOM.$('.featured-stories');
        if (!featuredContainer) return;
        
        featuredContainer.innerHTML = '';
        
        stories.forEach(story => {
            const storyCard = createFeaturedStoryCard(story);
            featuredContainer.appendChild(storyCard);
        });
    }
    
    // 创建精选故事卡片
    function createFeaturedStoryCard(story) {
        const card = DOM.createElement('article', 'featured-story');
        DOM.setData(card, 'id', story.id);
        
        const tagsHtml = story.tags.map(tag => 
            `<span class="tag">${tag}</span>`
        ).join('');
        
        const ratingStars = '★'.repeat(Math.floor(story.rating)) + 
                          (story.rating % 1 >= 0.5 ? '½' : '') +
                          '☆'.repeat(5 - Math.ceil(story.rating));
        
        card.innerHTML = `
            <div class="featured-badge">精选</div>
            <div class="story-number">${story.number}</div>
            <h3 class="story-title">${story.title}</h3>
            <p class="story-excerpt">${story.excerpt}</p>
            <div class="story-meta">
                <span>作者: ${story.author}</span>
                <span>${Format.timeAgo(story.date)}</span>
            </div>
            <div class="story-tags">${tagsHtml}</div>
            <div class="story-footer">
                <div class="story-stats">
                    <span>评分: ${ratingStars} (${story.rating})</span>
                    <span><i class="fas fa-eye"></i> ${Format.formatNumber(story.views)}</span>
                    <span><i class="fas fa-thumbs-up"></i> ${Format.formatNumber(story.likes)}</span>
                </div>
                <button class="read-btn">阅读</button>
            </div>
        `;
        
        // 添加阅读按钮事件
        const readBtn = card.querySelector('.read-btn');
        Event.on(readBtn, 'click', () => {
            readFeaturedStory(story.id);
        });
        
        return card;
    }
    
    // 阅读精选故事
    function readFeaturedStory(storyId) {
        console.log('阅读精选故事:', storyId);
        // 可以打开详情页面或模态框
    }
    
    // 排序选项
    function initSortOptions() {
        const sortSelect = DOM.$('#sort-stories');
        if (!sortSelect) return;
        
        Event.on(sortSelect, 'change', function() {
            const sortBy = this.value;
            sortStories(sortBy);
        });
    }
    
    // 排序故事
    function sortStories(sortBy) {
        const featuredContainer = DOM.$('.featured-stories');
        if (!featuredContainer) return;
        
        const storyCards = Array.from(DOM.$$('.featured-story'));
        
        storyCards.sort((a, b) => {
            const aId = parseInt(DOM.getData(a, 'id') || 0);
            const bId = parseInt(DOM.getData(b, 'id') || 0);
            
            switch(sortBy) {
                case 'newest':
                    return bId - aId; // 按ID降序（新的在前）
                case 'popular':
                    const aViews = parseInt(a.querySelector('.story-stats span:nth-child(2)')?.textContent?.match(/\d+/)?.[0] || 0);
                    const bViews = parseInt(b.querySelector('.story-stats span:nth-child(2)')?.textContent?.match(/\d+/)?.[0] || 0);
                    return bViews - aViews;
                case 'rating':
                    const aRating = parseFloat(a.querySelector('.story-stats span:first-child')?.textContent?.match(/\(([\d.]+)\)/)?.[1] || 0);
                    const bRating = parseFloat(b.querySelector('.story-stats span:first-child')?.textContent?.match(/\(([\d.]+)\)/)?.[1] || 0);
                    return bRating - aRating;
                default:
                    return 0;
            }
        });
        
        // 重新排序DOM元素
        storyCards.forEach(card => {
            featuredContainer.appendChild(card);
        });
    }
    
    // 月赛信息
    function initContestInfo() {
        const contestBtn = DOM.$('.contest-btn');
        if (!contestBtn) return;
        
        Event.on(contestBtn, 'click', function() {
            showContestDetails();
        });
    }
    
    // 显示月赛详情
    function showContestDetails() {
        const modal = DOM.createElement('div', 'modal');
        modal.id = 'contest-modal';
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <button class="close-modal">&times;</button>
                    <h3>📅 三月怪谈创作大赛</h3>
                </div>
                <div class="modal-body">
                    <div class="contest-info">
                        <h4><i class="fas fa-trophy"></i> 比赛主题</h4>
                        <p>"春之异象" - 围绕春季校园发生的奇异现象创作怪谈故事</p>
                        
                        <h4><i class="fas fa-calendar"></i> 时间安排</h4>
                        <ul>
                            <li>投稿时间: 3月1日 - 3月25日</li>
                            <li>评选时间: 3月26日 - 3月30日</li>
                            <li>结果公布: 3月31日</li>
                        </ul>
                        
                        <h4><i class="fas fa-award"></i> 奖项设置</h4>
                        <ul>
                            <li>🏆 一等奖 (1名): 神秘大礼包 + 500积分</li>
                            <li>🥈 二等奖 (2名): 精选徽章 + 300积分</li>
                            <li>🥉 三等奖 (3名): 创作基金 + 200积分</li>
                            <li>🎉 参与奖: 所有参赛者获得50积分</li>
                        </ul>
                        
                        <h4><i class="fas fa-edit"></i> 参赛要求</h4>
                        <ul>
                            <li>故事必须为原创作品</li>
                            <li>需围绕河地大校园背景</li>
                            <li>字数在500-2000字之间</li>
                            <li>符合社区内容规范</li>
                        </ul>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="action-btn" onclick="window.location.href='submit.html'">立即投稿</button>
                    <button class="cancel-btn close-contest">稍后再说</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        DOM.removeClass(modal, 'hidden');
        
        // 关闭按钮事件
        const closeBtn = modal.querySelector('.close-modal');
        const closeContestBtn = modal.querySelector('.close-contest');
        
        Event.on(closeBtn, 'click', () => {
            document.body.removeChild(modal);
        });
        
        Event.on(closeContestBtn, 'click', () => {
            document.body.removeChild(modal);
        });
        
        Event.on(modal, 'click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
});