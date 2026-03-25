/**
 * 河地大校园怪谈社区 - 投稿页独有脚本
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('投稿页脚本加载');
    
    if (!window.Utils) {
        console.error('工具函数未加载');
        return;
    }
    
    const { DOM, Event, Storage, Format, Validation } = window.Utils;
    
    // 初始化投稿功能
    initSubmitForm();
    initPreview();
    initTagSelector();
    initCharCount();
    initDraftSave();
    
    // 投稿表单
    function initSubmitForm() {
        const submitForm = DOM.$('#story-submit-form');
        if (!submitForm) return;
        
        const titleInput = DOM.$('#story-title');
        const contentTextarea = DOM.$('#story-content');
        const submitBtn = DOM.$('.submit-btn');
        const previewBtn = DOM.$('#preview-btn');
        const resetBtn = DOM.$('.reset-btn');
        
        // 加载草稿
        loadDraft();
        
        // 表单提交
        Event.on(submitForm, 'submit', async function(e) {
            e.preventDefault();
            
            if (!validateForm()) {
                return;
            }
            
            // 禁用提交按钮
            submitBtn.disabled = true;
            submitBtn.textContent = '提交中...';
            
            try {
                // 获取表单数据
                const storyData = getFormData();
                
                // 保存故事
                const result = await saveStory(storyData);
                
                if (result.success) {
                    // 显示成功消息
                    if (typeof showToast === 'function') {
                        showToast('投稿提交成功！审核结果将在1-3个工作日内通知', 'success');
                    }
                    
                    // 清空表单
                    submitForm.reset();
                    
                    // 清除草稿
                    Storage.remove('story_draft');
                    
                    // 重置字符计数
                    updateCharCount();
                    
                    // 显示成功模态框
                    showSubmitSuccessModal(result.data);
                } else {
                    throw new Error(result.message || '提交失败');
                }
            } catch (error) {
                console.error('投稿失败:', error);
                
                if (typeof showToast === 'function') {
                    showToast(`提交失败: ${error.message}`, 'error');
                }
                
                // 重新启用提交按钮
                submitBtn.disabled = false;
                submitBtn.textContent = '立即投稿';
            }
        });
        
        // 预览按钮
        if (previewBtn) {
            Event.on(previewBtn, 'click', function() {
                if (validateForm()) {
                    const storyData = getFormData();
                    showPreview(storyData);
                }
            });
        }
        
        // 重置按钮
        if (resetBtn) {
            Event.on(resetBtn, 'click', function() {
                if (confirm('确定要重置表单吗？未保存的内容将会丢失。')) {
                    submitForm.reset();
                    updateCharCount();
                    
                    // 清除草稿
                    Storage.remove('story_draft');
                    
                    if (typeof showToast === 'function') {
                        showToast('表单已重置', 'info');
                    }
                }
            });
        }
    }
    
    // 验证表单
    function validateForm() {
        const titleInput = DOM.$('#story-title');
        const contentTextarea = DOM.$('#story-content');
        const storyType = DOM.$('#story-type');
        const storyTime = DOM.$('#story-time');
        const storyLocation = DOM.$('#story-location');
        const agreeCheckbox = DOM.$('#agree-rules');
        
        // 验证标题
        if (!titleInput.value.trim()) {
            if (typeof showToast === 'function') {
                showToast('请填写故事标题', 'error');
            }
            titleInput.focus();
            return false;
        }
        
        if (titleInput.value.trim().length < 5) {
            if (typeof showToast === 'function') {
                showToast('标题至少5个字符', 'error');
            }
            titleInput.focus();
            return false;
        }
        
        // 验证内容
        if (!contentTextarea.value.trim()) {
            if (typeof showToast === 'function') {
                showToast('请填写故事内容', 'error');
            }
            contentTextarea.focus();
            return false;
        }
        
        if (contentTextarea.value.trim().length < 200) {
            if (typeof showToast === 'function') {
                showToast('故事内容至少200个字符', 'error');
            }
            contentTextarea.focus();
            return false;
        }
        
        // 验证故事类型
        if (!storyType.value) {
            if (typeof showToast === 'function') {
                showToast('请选择故事类型', 'error');
            }
            storyType.focus();
            return false;
        }
        
        // 验证时间
        if (!storyTime.value.trim()) {
            if (typeof showToast === 'function') {
                showToast('请填写发生时间', 'error');
            }
            storyTime.focus();
            return false;
        }
        
        // 验证地点
        if (!storyLocation.value.trim()) {
            if (typeof showToast === 'function') {
                showToast('请填写发生地点', 'error');
            }
            storyLocation.focus();
            return false;
        }
        
        // 验证协议
        if (!agreeCheckbox.checked) {
            if (typeof showToast === 'function') {
                showToast('请同意投稿协议', 'error');
            }
            agreeCheckbox.focus();
            return false;
        }
        
        return true;
    }
    
    // 获取表单数据
    function getFormData() {
        const title = DOM.$('#story-title').value.trim();
        const content = DOM.$('#story-content').value.trim();
        const storyType = DOM.$('#story-type').value;
        const time = DOM.$('#story-time').value.trim();
        const location = DOM.$('#story-location').value.trim();
        const author = DOM.$('#author-name').value.trim() || '匿名投稿者';
        const contact = DOM.$('#contact-method').value.trim();
        const isContestEntry = DOM.$('#contest-entry').checked;
        
        // 获取选中的标签
        const selectedTags = [];
        const tagCheckboxes = DOM.$$('input[name="story-tags"]:checked');
        tagCheckboxes.forEach(checkbox => {
            selectedTags.push(checkbox.value);
        });
        
        return {
            id: Date.now(),
            title: title,
            content: content,
            type: storyType,
            time: time,
            location: location,
            author: author,
            contact: contact,
            tags: selectedTags,
            isContestEntry: isContestEntry,
            status: 'pending', // pending, reviewing, accepted, rejected
            createdAt: new Date().toISOString(),
            views: 0,
            likes: 0,
            comments: 0
        };
    }
    
    // 保存故事
    async function saveStory(storyData) {
        // 模拟API请求
        return new Promise((resolve) => {
            setTimeout(() => {
                // 获取现有的故事
                const stories = Storage.get('stories', []);
                const userStories = Storage.get('user_stories', []);
                
                // 添加到故事列表
                stories.unshift(storyData);
                userStories.unshift(storyData);
                
                // 保存到存储
                Storage.set('stories', stories);
                Storage.set('user_stories', userStories);
                
                // 如果是参赛作品，添加到参赛列表
                if (storyData.isContestEntry) {
                    const contestEntries = Storage.get('contest_entries', []);
                    contestEntries.unshift(storyData);
                    Storage.set('contest_entries', contestEntries);
                }
                
                // 更新用户成就
                updateUserAchievements();
                
                resolve({
                    success: true,
                    data: storyData,
                    message: '投稿成功'
                });
            }, 1500);
        });
    }
    
    // 更新用户成就
    function updateUserAchievements() {
        const achievements = Storage.get('user_achievements', {
            visitor: true,
            first_story: false,
            first_comment: false,
            popular_author: false,
            monthly_winner: false
        });
        
        // 检查是否是首次投稿
        const userStories = Storage.get('user_stories', []);
        if (userStories.length === 1 && !achievements.first_story) {
            achievements.first_story = true;
            Storage.set('user_achievements', achievements);
            
            if (typeof showToast === 'function') {
                showToast('? 恭喜获得成就：首次投稿！', 'success');
            }
        }
    }
    
    // 显示提交成功模态框
    function showSubmitSuccessModal(storyData) {
        const modal = DOM.createElement('div', 'modal');
        modal.id = 'success-modal';
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <button class="close-modal">&times;</button>
                    <h3><i class="fas fa-check-circle success-icon"></i> 投稿成功！</h3>
                </div>
                <div class="modal-body">
                    <div class="success-message">
                        <p>您的作品 <strong>"${storyData.title}"</strong> 已成功提交！</p>
                        <p>投稿编号: <code>#${storyData.id.toString().slice(-6)}</code></p>
                        <p>提交时间: ${Format.formatDate(storyData.createdAt)}</p>
                        <p>状态: <span class="status-pending">审核中</span></p>
                        
                        <div class="next-steps">
                            <h4><i class="fas fa-list-check"></i> 接下来会怎样？</h4>
                            <ul>
                                <li>编辑将在1-3个工作日内审核您的投稿</li>
                                <li>审核通过后，作品将出现在故事列表中</li>
                                <li>如果被选为精选，您将收到通知</li>
                                <li>您可以在"个人中心"查看投稿状态</li>
                            </ul>
                        </div>
                        
                        ${storyData.isContestEntry ? 
                            `<div class="contest-info">
                                <h4><i class="fas fa-trophy"></i> 参赛信息</h4>
                                <p>您的作品已成功报名参加"三月怪谈创作大赛"！</p>
                                <p>评选结果将在3月31日公布，祝您好运！</p>
                            </div>` 
                            : ''
                        }
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="action-btn" onclick="window.location.href='../index.html'">返回首页</button>
                    <button class="action-btn" onclick="window.location.href='../profile.html#my-stories'">查看我的投稿</button>
                    <button class="action-btn" onclick="window.location.href='submit.html'">继续投稿</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        DOM.removeClass(modal, 'hidden');
        
        // 添加CSS样式
        const style = document.createElement('style');
        style.textContent = `
            .success-icon {
                color: #4a9c7c;
                margin-right: 10px;
            }
            .success-message {
                line-height: 1.8;
            }
            .status-pending {
                background-color: #f39c12;
                color: white;
                padding: 2px 8px;
                border-radius: 12px;
                font-size: 0.9em;
            }
            .next-steps, .contest-info {
                margin-top: 20px;
                padding: 15px;
                background-color: #1a1d25;
                border-radius: 8px;
                border-left: 4px solid #4a9c7c;
            }
            .next-steps h4, .contest-info h4 {
                margin-top: 0;
                color: #4a9c7c;
            }
            .next-steps ul, .contest-info ul {
                margin: 10px 0 0 20px;
            }
            .next-steps li, .contest-info li {
                margin-bottom: 5px;
            }
        `;
        document.head.appendChild(style);
        
        // 关闭按钮事件
        const closeBtn = modal.querySelector('.close-modal');
        Event.on(closeBtn, 'click', () => {
            document.body.removeChild(modal);
        });
        
        Event.on(modal, 'click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }
    
    // 初始化预览功能
    function initPreview() {
        const previewModal = DOM.$('#preview-modal');
        if (!previewModal) return;
        
        const closePreviewBtn = DOM.$('#close-preview-modal');
        const cancelPreviewBtn = DOM.$('#cancel-preview');
        const confirmSubmitBtn = DOM.$('#confirm-submit');
        
        if (closePreviewBtn) {
            Event.on(closePreviewBtn, 'click', () => {
                DOM.addClass(previewModal, 'hidden');
            });
        }
        
        if (cancelPreviewBtn) {
            Event.on(cancelPreviewBtn, 'click', () => {
                DOM.addClass(previewModal, 'hidden');
            });
        }
        
        if (confirmSubmitBtn) {
            Event.on(confirmSubmitBtn, 'click', () => {
                // 触发表单提交
                const submitForm = DOM.$('#story-submit-form');
                if (submitForm) {
                    submitForm.dispatchEvent(new Event('submit'));
                }
                DOM.addClass(previewModal, 'hidden');
            });
        }
    }
    
    // 显示预览
    function showPreview(storyData) {
        const previewContent = DOM.$('#preview-content');
        if (!previewContent) return;
        
        const typeLabels = {
            'experience': '亲身经历',
            'friend': '朋友经历',
            'history': '历史见证',
            'theory': '理论分析',
            'creative': '创作故事',
            'exploration': '探险记录',
            'interview': '访谈记录'
        };
        
        const typeLabel = typeLabels[storyData.type] || storyData.type;
        
        previewContent.innerHTML = `
            <div class="story-preview">
                <h3 class="preview-title">${storyData.title}</h3>
                
                <div class="preview-meta">
                    <div class="meta-item">
                        <strong>类型：</strong>${typeLabel}
                    </div>
                    <div class="meta-item">
                        <strong>时间：</strong>${storyData.time}
                    </div>
                    <div class="meta-item">
                        <strong>地点：</strong>${storyData.location}
                    </div>
                    <div class="meta-item">
                        <strong>作者：</strong>${storyData.author}
                    </div>
                    ${storyData.contact ? 
                        `<div class="meta-item">
                            <strong>联系方式：</strong>${storyData.contact}
                        </div>` 
                        : ''
                    }
                </div>
                
                <div class="preview-content">
                    <h4>故事内容：</h4>
                    <div class="content-text">${storyData.content.replace(/\n/g, '<br>')}</div>
                </div>
                
                ${storyData.tags.length > 0 ? 
                    `<div class="preview-tags">
                        <strong>标签：</strong>
                        ${storyData.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>` 
                    : ''
                }
                
                ${storyData.isContestEntry ? 
                    `<div class="preview-contest">
                        <p><i class="fas fa-trophy"></i> 此作品将参加"三月怪谈创作大赛"</p>
                    </div>` 
                    : ''
                }
            </div>
        `;
        
        // 添加CSS样式
        const style = document.createElement('style');
        style.textContent = `
            .story-preview {
                max-width: 100%;
            }
            .preview-title {
                color: #e0e0e0;
                border-bottom: 2px solid #4a9c7c;
                padding-bottom: 10px;
                margin-bottom: 20px;
            }
            .preview-meta {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 10px;
                margin-bottom: 20px;
                padding: 15px;
                background-color: #1a1d25;
                border-radius: 8px;
            }
            .meta-item {
                margin-bottom: 5px;
            }
            .preview-content {
                margin: 20px 0;
            }
            .preview-content h4 {
                color: #4a9c7c;
                margin-bottom: 10px;
            }
            .content-text {
                line-height: 1.8;
                max-height: 300px;
                overflow-y: auto;
                padding: 15px;
                background-color: #1a1d25;
                border-radius: 8px;
                border: 1px solid #2a2f3d;
            }
            .preview-tags {
                margin: 20px 0;
            }
            .preview-tags .tag {
                display: inline-block;
                background-color: #2a2f3d;
                color: #e0e0e0;
                padding: 4px 12px;
                border-radius: 20px;
                margin-right: 8px;
                margin-bottom: 8px;
                font-size: 0.9em;
            }
            .preview-contest {
                background-color: rgba(155, 89, 182, 0.1);
                border-left: 4px solid #9b59b6;
                padding: 10px 15px;
                border-radius: 4px;
                margin-top: 20px;
            }
            .preview-contest i {
                color: #9b59b6;
                margin-right: 8px;
            }
        `;
        document.head.appendChild(style);
        
        // 显示预览模态框
        const previewModal = DOM.$('#preview-modal');
        if (previewModal) {
            DOM.removeClass(previewModal, 'hidden');
        }
    }
    
    // 初始化标签选择器
    function initTagSelector() {
        const tagOptions = DOM.$$('.tag-option input[type="checkbox"]');
        
        // 限制最多选择3个标签
        tagOptions.forEach(checkbox => {
            Event.on(checkbox, 'change', function() {
                const checkedCount = DOM.$$('input[name="story-tags"]:checked').length;
                
                if (checkedCount > 3) {
                    if (typeof showToast === 'function') {
                        showToast('最多只能选择3个标签', 'warning');
                    }
                    this.checked = false;
                }
            });
        });
    }
    
    // 初始化字符计数
    function initCharCount() {
        const contentTextarea = DOM.$('#story-content');
        const charCounter = DOM.$('#char-counter');
        
        if (!contentTextarea || !charCounter) return;
        
        // 初始计数
        updateCharCount();
        
        // 输入时更新计数
        Event.on(contentTextarea, 'input', updateCharCount);
        
        function updateCharCount() {
            const charCount = contentTextarea.value.length;
            charCounter.textContent = charCount;
            
            // 根据字符数改变颜色
            if (charCount < 200) {
                charCounter.style.color = '#c0392b';
            } else if (charCount < 1000) {
                charCounter.style.color = '#f39c12';
            } else if (charCount < 3000) {
                charCounter.style.color = '#4a9c7c';
            } else if (charCount < 5000) {
                charCounter.style.color = '#9b59b6';
            } else {
                charCounter.style.color = '#c0392b';
            }
        }
    }
    
    // 初始化草稿保存
    function initDraftSave() {
        const titleInput = DOM.$('#story-title');
        const contentTextarea = DOM.$('#story-content');
        const storyType = DOM.$('#story-type');
        const storyTime = DOM.$('#story-time');
        const storyLocation = DOM.$('#story-location');
        const authorInput = DOM.$('#author-name');
        const contactInput = DOM.$('#contact-method');
        const contestCheckbox = DOM.$('#contest-entry');
        
        if (!titleInput || !contentTextarea) return;
        
        // 保存草稿的函数（防抖处理）
        const saveDraft = Event.debounce(() => {
            const draft = {
                title: titleInput.value,
                content: contentTextarea.value,
                type: storyType.value,
                time: storyTime.value,
                location: storyLocation.value,
                author: authorInput.value,
                contact: contactInput.value,
                isContestEntry: contestCheckbox.checked,
                savedAt: new Date().toISOString()
            };
            
            // 保存选中的标签
            const selectedTags = [];
            const tagCheckboxes = DOM.$$('input[name="story-tags"]:checked');
            tagCheckboxes.forEach(checkbox => {
                selectedTags.push(checkbox.value);
            });
            draft.tags = selectedTags;
            
            Storage.set('story_draft', draft);
            console.log('草稿已保存');
        }, 2000);
        
        // 监听输入事件
        const inputs = [titleInput, contentTextarea, storyTime, storyLocation, authorInput, contactInput];
        inputs.forEach(input => {
            Event.on(input, 'input', saveDraft);
        });
        
        Event.on(storyType, 'change', saveDraft);
        Event.on(contestCheckbox, 'change', saveDraft);
        
        const tagCheckboxes = DOM.$$('input[name="story-tags"]');
        tagCheckboxes.forEach(checkbox => {
            Event.on(checkbox, 'change', saveDraft);
        });
    }
    
    // 加载草稿
    function loadDraft() {
        const draft = Storage.get('story_draft');
        
        if (!draft) return;
        
        // 计算草稿保存时间
        const savedTime = new Date(draft.savedAt);
        const now = new Date();
        const hoursDiff = (now - savedTime) / (1000 * 60 * 60);
        
        // 如果草稿超过24小时，不自动加载
        if (hoursDiff > 24) {
            if (confirm('检测到有超过24小时的未完成草稿，是否加载？')) {
                loadDraftData(draft);
            } else {
                Storage.remove('story_draft');
            }
            return;
        }
        
        // 询问是否加载草稿
        if (confirm('检测到有未完成的投稿草稿，是否加载？')) {
            loadDraftData(draft);
        } else {
            Storage.remove('story_draft');
        }
    }
    
    // 加载草稿数据
    function loadDraftData(draft) {
        DOM.$('#story-title').value = draft.title || '';
        DOM.$('#story-content').value = draft.content || '';
        DOM.$('#story-type').value = draft.type || '';
        DOM.$('#story-time').value = draft.time || '';
        DOM.$('#story-location').value = draft.location || '';
        DOM.$('#author-name').value = draft.author || '';
        DOM.$('#contact-method').value = draft.contact || '';
        DOM.$('#contest-entry').checked = draft.isContestEntry || false;
        
        // 加载标签
        const tagCheckboxes = DOM.$$('input[name="story-tags"]');
        tagCheckboxes.forEach(checkbox => {
            checkbox.checked = draft.tags?.includes(checkbox.value) || false;
        });
        
        // 更新字符计数
        updateCharCount();
        
        if (typeof showToast === 'function') {
            showToast('草稿已加载', 'info');
        }
    }
    
    // 自动保存提示
    function initAutoSaveNotice() {
        // 显示自动保存提示
        const notice = DOM.createElement('div', 'auto-save-notice');
        notice.innerHTML = '<i class="fas fa-save"></i> 自动保存已启用';
        notice.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background-color: #2a2f3d;
            color: #a0a0a0;
            padding: 8px 15px;
            border-radius: 20px;
            font-size: 0.9em;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s;
        `;
        
        document.body.appendChild(notice);
        
        // 保存时显示提示
        const originalSet = Storage.set;
        Storage.set = function(key, value) {
            if (key === 'story_draft') {
                notice.style.opacity = 1;
                setTimeout(() => {
                    notice.style.opacity = 0;
                }, 2000);
            }
            return originalSet.call(this, key, value);
        };
    }
    
    // 初始化所有功能
    initAutoSaveNotice();
});


// window.location.href='index.html'