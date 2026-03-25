/**
 * 河地大校园怪谈社区 - 个人中心页独有脚本
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('个人中心页脚本加载');
    
    if (!window.Utils) {
        console.error('工具函数未加载');
        return;
    }
    
    const { DOM, Event, Storage, Format, Validation } = window.Utils;
    
    // 初始化个人中心功能
    initProfileTabs();
    initProfileForm();
    initAvatarUpload();
    initAchievements();
    initActivityStats();
    initAccountSettings();
    
    // 初始化标签页切换
    function initProfileTabs() {
        const menuItems = DOM.$$('.menu-item');
        const profileTabs = DOM.$$('.profile-tab');
        
        menuItems.forEach(item => {
            Event.on(item, 'click', function(e) {
                e.preventDefault();
                
                const tabId = this.getAttribute('href').substring(1) + '-tab';
                
                // 更新菜单项状态
                menuItems.forEach(mi => DOM.removeClass(mi, 'active'));
                DOM.addClass(this, 'active');
                
                // 切换标签页
                profileTabs.forEach(tab => {
                    if (tab.id === tabId) {
                        DOM.removeClass(tab, 'hidden');
                        DOM.addClass(tab, 'active');
                    } else {
                        DOM.addClass(tab, 'hidden');
                        DOM.removeClass(tab, 'active');
                    }
                });
                
                // 更新URL hash
                window.location.hash = this.getAttribute('href').substring(1);
            });
        });
        
        // 检查URL hash
        if (window.location.hash) {
            const hash = window.location.hash.substring(1);
            const targetItem = DOM.$(`.menu-item[href="#${hash}"]`);
            if (targetItem) {
                targetItem.click();
            }
        }
    }
    
    // 个人资料表单
    function initProfileForm() {
        const profileForm = DOM.$('#profile-form');
        if (!profileForm) return;
        
        const nicknameInput = DOM.$('#nickname');
        const emailInput = DOM.$('#email');
        const bioTextarea = DOM.$('#bio');
        const saveBtn = DOM.$('#profile-form .save-btn');
        const cancelBtn = DOM.$('#cancel-profile');
        
        // 加载保存的个人资料
        loadProfileData();
        
        // 保存个人资料
        Event.on(profileForm, 'submit', function(e) {
            e.preventDefault();
            
            const profileData = {
                nickname: nicknameInput.value.trim(),
                email: emailInput.value.trim(),
                bio: bioTextarea.value.trim(),
                interests: getInterests(),
                privacy: DOM.$('input[name="privacy"]:checked')?.value || 'public',
                updatedAt: new Date().toISOString()
            };
            
            // 验证
            if (!Validation.isNotEmpty(profileData.nickname)) {
                if (typeof showToast === 'function') {
                    showToast('请输入昵称', 'error');
                }
                return;
            }
            
            if (!Validation.isValidEmail(profileData.email)) {
                if (typeof showToast === 'function') {
                    showToast('请输入有效的邮箱地址', 'error');
                }
                return;
            }
            
            // 保存到存储
            Storage.set('user_profile', profileData);
            
            // 更新显示
            updateProfileDisplay(profileData);
            
            // 显示成功消息
            if (typeof showToast === 'function') {
                showToast('个人资料保存成功', 'success');
            }
        });
        
        // 取消编辑
        if (cancelBtn) {
            Event.on(cancelBtn, 'click', function() {
                loadProfileData(); // 重新加载原始数据
            });
        }
        
        // 兴趣标签
        initInterestTags();
    }
    
    // 加载个人资料数据
    function loadProfileData() {
        const profileData = Storage.get('user_profile', {
            nickname: '游客',
            email: '',
            bio: '',
            interests: ['校园怪谈', '恐怖故事'],
            privacy: 'public'
        });
        
        DOM.$('#nickname').value = profileData.nickname;
        DOM.$('#email').value = profileData.email;
        DOM.$('#bio').value = profileData.bio;
        
        // 设置隐私选项
        const privacyRadio = DOM.$(`input[name="privacy"][value="${profileData.privacy}"]`);
        if (privacyRadio) {
            privacyRadio.checked = true;
        }
        
        // 更新兴趣标签
        updateInterestTags(profileData.interests);
        
        // 更新显示
        updateProfileDisplay(profileData);
    }
    
    // 更新个人资料显示
    function updateProfileDisplay(profileData) {
        const displayName = DOM.$('#display-name');
        const displayBio = DOM.$('#display-bio');
        
        if (displayName) displayName.textContent = profileData.nickname;
        if (displayBio) displayBio.textContent = profileData.bio || '暂无简介';
    }
    
    // 初始化兴趣标签
    function initInterestTags() {
        const addInterestInput = DOM.$('#add-interest-input');
        const addInterestBtn = DOM.$('#add-interest-btn');
        const interestTagsContainer = DOM.$('.interest-tags');
        
        if (!addInterestInput || !addInterestBtn || !interestTagsContainer) return;
        
        // 添加兴趣标签
        Event.on(addInterestBtn, 'click', addInterestTag);
        Event.on(addInterestInput, 'keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addInterestTag();
            }
        });
        
        // 移除兴趣标签
        Event.delegate(interestTagsContainer, 'click', '.interest-tag i.fa-times', function(e) {
            e.stopPropagation();
            const tagElement = this.parentElement;
            tagElement.remove();
            saveInterests();
        });
    }
    
    // 添加兴趣标签
    function addInterestTag() {
        const input = DOM.$('#add-interest-input');
        const interest = input.value.trim();
        
        if (!interest) return;
        
        const interestTags = DOM.$('.interest-tags');
        const existingTags = Array.from(DOM.$$('.interest-tag')).map(tag => 
            tag.textContent.replace('×', '').trim()
        );
        
        if (existingTags.includes(interest)) {
            if (typeof showToast === 'function') {
                showToast('该兴趣标签已存在', 'warning');
            }
            return;
        }
        
        const tagElement = DOM.createElement('span', 'interest-tag', interest);
        tagElement.innerHTML = `${interest} <i class="fas fa-times"></i>`;
        
        // 插入到输入框之前
        interestTags.insertBefore(tagElement, input);
        
        // 清空输入框
        input.value = '';
        
        // 保存兴趣
        saveInterests();
    }
    
    // 更新兴趣标签显示
    function updateInterestTags(interests) {
        const interestTags = DOM.$('.interest-tags');
        if (!interestTags) return;
        
        // 移除现有的标签（除了输入框和按钮）
        const existingTags = DOM.$$('.interest-tag');
        existingTags.forEach(tag => tag.remove());
        
        // 添加新的标签
        interests.forEach(interest => {
            const tagElement = DOM.createElement('span', 'interest-tag', interest);
            tagElement.innerHTML = `${interest} <i class="fas fa-times"></i>`;
            
            const input = DOM.$('#add-interest-input');
            interestTags.insertBefore(tagElement, input);
        });
    }
    
    // 获取兴趣标签
    function getInterests() {
        const interestTags = DOM.$$('.interest-tag');
        return Array.from(interestTags).map(tag => 
            tag.textContent.replace('×', '').trim()
        );
    }
    
    // 保存兴趣标签
    function saveInterests() {
        const interests = getInterests();
        const profileData = Storage.get('user_profile', {});
        profileData.interests = interests;
        Storage.set('user_profile', profileData);
    }
    
    // 头像上传
    function initAvatarUpload() {
        const changeAvatarBtn = DOM.$('#change-avatar-btn');
        const avatarUpload = DOM.$('#avatar-upload');
        const avatarPreview = DOM.$('#avatar-preview');
        
        if (!changeAvatarBtn || !avatarUpload || !avatarPreview) return;
        
        // 点击按钮触发文件选择
        Event.on(changeAvatarBtn, 'click', function() {
            avatarUpload.click();
        });
        
        // 文件选择变化
        Event.on(avatarUpload, 'change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            
            if (!file.type.match('image.*')) {
                if (typeof showToast === 'function') {
                    showToast('请选择图片文件', 'error');
                }
                return;
            }
            
            if (file.size > 2 * 1024 * 1024) { // 2MB
                if (typeof showToast === 'function') {
                    showToast('图片大小不能超过2MB', 'error');
                }
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(event) {
                // 更新预览
                avatarPreview.style.backgroundImage = `url(${event.target.result})`;
                avatarPreview.textContent = '';
                
                // 保存到存储
                Storage.set('user_avatar', event.target.result);
                
                if (typeof showToast === 'function') {
                    showToast('头像更新成功', 'success');
                }
            };
            
            reader.readAsDataURL(file);
        });
        
        // 加载保存的头像
        const savedAvatar = Storage.get('user_avatar');
        if (savedAvatar) {
            avatarPreview.style.backgroundImage = `url(${savedAvatar})`;
            avatarPreview.textContent = '';
        }
    }
    
    // 成就系统
    function initAchievements() {
        const badges = DOM.$$('.badge');
        
        // 从存储加载成就进度
        const achievements = Storage.get('user_achievements', {
            visitor: true,  // 游客成就
            first_story: false,
            first_comment: false,
            popular_author: false,
            monthly_winner: false
        });
        
        // 更新成就显示
        badges.forEach(badge => {
            const badgeTitle = badge.querySelector('h5')?.textContent;
            if (!badgeTitle) return;
            
            let achievementKey = '';
            
            switch(badgeTitle) {
                case '初访者':
                    achievementKey = 'visitor';
                    break;
                case '首次投稿':
                    achievementKey = 'first_story';
                    break;
                case '评论达人':
                    achievementKey = 'first_comment';
                    break;
                case '人气作者':
                    achievementKey = 'popular_author';
                    break;
                case '月赛冠军':
                    achievementKey = 'monthly_winner';
                    break;
            }
            
            if (achievementKey && achievements[achievementKey]) {
                DOM.removeClass(badge, 'locked');
                DOM.addClass(badge, 'earned');
            }
        });
        
        // 更新成就进度
        updateAchievementProgress(achievements);
    }
    
    // 更新成就进度
    function updateAchievementProgress(achievements) {
        const earnedCount = Object.values(achievements).filter(Boolean).length;
        const totalCount = Object.keys(achievements).length;
        const progressPercentage = (earnedCount / totalCount) * 100;
        
        // 更新计数
        const badgesCount = DOM.$('.badges-count');
        if (badgesCount) {
            badgesCount.textContent = `${earnedCount}/${totalCount}`;
        }
        
        // 更新进度条
        const progressFill = DOM.$('.progress-fill');
        if (progressFill) {
            progressFill.style.width = `${progressPercentage}%`;
        }
        
        // 更新进度文本
        const progressText = DOM.$('.progress-summary span');
        if (progressText) {
            progressText.textContent = `完成度: ${Math.round(progressPercentage)}%`;
        }
    }
    
    // 活动统计
    function initActivityStats() {
        const activityStats = {
            stories: Storage.get('user_stories', []).length,
            posts: Storage.get('user_posts', []).length,
            comments: Storage.get('user_comments', []).length,
            views: Storage.get('total_views', 0),
            likes: Storage.get('total_likes', 0)
        };
        
        // 更新统计数字
        DOM.$('#my-stories-count')?.textContent = activityStats.stories;
        DOM.$('#my-posts-count')?.textContent = activityStats.posts;
        DOM.$('#my-comments-count')?.textContent = activityStats.comments;
        
        // 更新活动统计卡片
        const statCards = DOM.$$('.stat-card .stat-number');
        if (statCards.length >= 4) {
            statCards[0].textContent = activityStats.views;  // 浏览
            statCards[1].textContent = activityStats.likes;  // 获赞
            statCards[2].textContent = activityStats.comments; // 评论
            statCards[3].textContent = activityStats.stories; // 投稿
        }
        
        // 加载最近活动
        loadRecentActivity();
    }
    
    // 加载最近活动
    function loadRecentActivity() {
        const activityList = DOM.$('.activity-list');
        if (!activityList) return;
        
        const activities = Storage.get('user_activities', [
            { action: '注册账号', time: '2026-03-20T10:00:00' },
            { action: '浏览故事#001', time: '2026-03-20T14:30:00' },
            { action: '点赞了故事#003', time: '2026-03-20T15:45:00' }
        ]);
        
        // 清空现有活动
        const emptyItem = activityList.querySelector('.activity-item');
        if (emptyItem) emptyItem.remove();
        
        // 添加活动项目
        activities.forEach(activity => {
            const activityItem = createActivityItem(activity);
            activityList.appendChild(activityItem);
        });
    }
    
    // 创建活动项目
    function createActivityItem(activity) {
        const item = DOM.createElement('div', 'activity-item');
        
        let icon = 'fas fa-user-clock';
        switch(true) {
            case activity.action.includes('注册'):
                icon = 'fas fa-user-plus';
                break;
            case activity.action.includes('浏览'):
                icon = 'fas fa-eye';
                break;
            case activity.action.includes('点赞'):
                icon = 'fas fa-thumbs-up';
                break;
            case activity.action.includes('评论'):
                icon = 'fas fa-comment';
                break;
            case activity.action.includes('投稿'):
                icon = 'fas fa-pen';
                break;
        }
        
        item.innerHTML = `
            <i class="${icon}"></i>
            <div class="activity-content">
                <p>${activity.action}</p>
                <span class="activity-time">${Format.timeAgo(activity.time)}</span>
            </div>
        `;
        
        return item;
    }
    
    // 账户设置
    function initAccountSettings() {
        const settingsForm = DOM.$('#settings-form');
        if (!settingsForm) return;
        
        const exportBtn = DOM.$('.export-btn');
        const deleteBtn = DOM.$('.delete-btn');
        
        // 导出数据
        if (exportBtn) {
            Event.on(exportBtn, 'click', exportUserData);
        }
        
        // 删除账户
        if (deleteBtn) {
            Event.on(deleteBtn, 'click', confirmDeleteAccount);
        }
    }
    
    // 导出用户数据
    function exportUserData() {
        const userData = {
            profile: Storage.get('user_profile', {}),
            stories: Storage.get('user_stories', []),
            posts: Storage.get('user_posts', []),
            comments: Storage.get('user_comments', []),
            achievements: Storage.get('user_achievements', {}),
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(userData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = DOM.createElement('a');
        link.href = url;
        link.download = `河地大怪谈社区_用户数据_${new Date().toISOString().split('T')[0]}.json`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        if (typeof showToast === 'function') {
            showToast('数据导出成功', 'success');
        }
    }
    
    // 确认删除账户
    function confirmDeleteAccount() {
        if (!confirm('确定要删除账户吗？此操作不可恢复，所有数据将被永久删除。')) {
            return;
        }
        
        if (confirm('请再次确认，输入"DELETE"以继续：') === 'DELETE') {
            deleteUserAccount();
        }
    }
    
    // 删除用户账户
    function deleteUserAccount() {
        // 移除用户相关数据
        const userKeys = [
            'user_profile',
            'user_avatar',
            'user_stories',
            'user_posts',
            'user_comments',
            'user_achievements',
            'user_activities'
        ];
        
        userKeys.forEach(key => Storage.remove(key));
        
        if (typeof showToast === 'function') {
            showToast('账户已删除', 'success');
        }
        
        // 跳转到首页
        setTimeout(() => {
            window.location.href = '../index.html';
        }, 2000);
    }
});