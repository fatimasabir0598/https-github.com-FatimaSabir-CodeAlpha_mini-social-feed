(function() {
    'use strict';

    const state = {
        posts: [
            {
                id: 1,
                userId: 1,
                username: 'Jane Doe',
                handle: '@janedoe',
                content: 'Just launched my new portfolio 🚀 check it out!',
                likes: 12,
                likedByCurrent: false,
                comments: [
                    { id: 101, username: 'Alex', text: 'looks amazing! 🔥' },
                    { id: 102, username: 'Sam', text: 'great work!' }
                ]
            },
            {
                id: 2,
                userId: 2,
                username: 'John Smith',
                handle: '@johnsmith',
                content: 'Sunset vibes 🌅✨',
                likes: 7,
                likedByCurrent: false,
                comments: [
                    { id: 201, username: 'Taylor', text: 'beautiful!' }
                ]
            }
        ],
        currentUser: {
            id: 1,
            username: 'Jane Doe',
            handle: '@janedoe',
            followers: 142,
            following: 88,
            postCount: 3
        },
        isFollowing: false,
        nextPostId: 3,
        nextCommentId: 301
    };

    const feed = document.getElementById('feedContainer');
    const postInput = document.getElementById('postInput');
    const createBtn = document.getElementById('createPostBtn');
    const followBtn = document.getElementById('followBtn');
    const postCountSpan = document.getElementById('postCount');
    const followerCountSpan = document.getElementById('followerCount');
    const followingCountSpan = document.getElementById('followingCount');

    function renderFeed() {
        if (!feed) return;
        feed.innerHTML = '';

        state.posts.forEach(post => {
            const postEl = document.createElement('div');
            postEl.className = 'post';
            postEl.dataset.postId = post.id;

            const header = document.createElement('div');
            header.className = 'post-header';
            header.innerHTML = `
                <div class="post-avatar">${post.username.charAt(0).toUpperCase()}</div>
                <div class="post-user">${post.username} <span>${post.handle}</span></div>
            `;
            postEl.appendChild(header);

            const content = document.createElement('div');
            content.className = 'post-content';
            content.textContent = post.content;
            postEl.appendChild(content);

            const actions = document.createElement('div');
            actions.className = 'post-actions';

            const likeBtn = document.createElement('button');
            likeBtn.className = `action-btn ${post.likedByCurrent ? 'liked' : ''}`;
            likeBtn.innerHTML = `<i class="fas fa-heart"></i> <span>${post.likes}</span>`;
            likeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleLike(post.id);
            });
            actions.appendChild(likeBtn);

            const commentToggle = document.createElement('button');
            commentToggle.className = 'action-btn';
            commentToggle.innerHTML = `<i class="fas fa-comment"></i> ${post.comments.length}`;
            commentToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const section = postEl.querySelector('.comment-section');
                if (section) {
                    const input = section.querySelector('input');
                    if (input) input.focus();
                }
            });
            actions.appendChild(commentToggle);

            postEl.appendChild(actions);

            const commentSection = document.createElement('div');
            commentSection.className = 'comment-section';

            const commentInputWrapper = document.createElement('div');
            commentInputWrapper.className = 'comment-input';

            const commentInput = document.createElement('input');
            commentInput.type = 'text';
            commentInput.placeholder = 'Write a comment...';
            commentInputWrapper.appendChild(commentInput);

            const commentSendBtn = document.createElement('button');
            commentSendBtn.textContent = 'Reply';
            commentSendBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                addComment(post.id, commentInput.value);
            });
            commentInputWrapper.appendChild(commentSendBtn);
            commentSection.appendChild(commentInputWrapper);

            const commentList = document.createElement('ul');
            commentList.className = 'comment-list';

            if (post.comments.length === 0) {
                const empty = document.createElement('li');
                empty.className = 'empty-comments';
                empty.textContent = 'No comments yet. Be the first!';
                commentList.appendChild(empty);
            } else {
                post.comments.forEach(c => {
                    const li = document.createElement('li');
                    li.innerHTML = `<strong>${c.username}</strong> ${c.text}`;
                    commentList.appendChild(li);
                });
            }
            commentSection.appendChild(commentList);
            postEl.appendChild(commentSection);

            feed.appendChild(postEl);
        });
    }

    function updateProfileStats() {
        postCountSpan.textContent = state.posts.length;
        followerCountSpan.textContent = state.currentUser.followers;
        followingCountSpan.textContent = state.currentUser.following;
    }

    function toggleLike(postId) {
        const post = state.posts.find(p => p.id === postId);
        if (!post) return;
        if (post.likedByCurrent) {
            post.likes -= 1;
            post.likedByCurrent = false;
        } else {
            post.likes += 1;
            post.likedByCurrent = true;
        }
        renderFeed();
        updateProfileStats();
    }

    function addComment(postId, text) {
        if (!text || text.trim() === '') return;
        const post = state.posts.find(p => p.id === postId);
        if (!post) return;
        const newComment = {
            id: state.nextCommentId++,
            username: state.currentUser.username,
            text: text.trim()
        };
        post.comments.push(newComment);
        renderFeed();
        updateProfileStats();
    }

    function createPost(content) {
        if (!content || content.trim() === '') return;
        const newPost = {
            id: state.nextPostId++,
            userId: state.currentUser.id,
            username: state.currentUser.username,
            handle: state.currentUser.handle,
            content: content.trim(),
            likes: 0,
            likedByCurrent: false,
            comments: []
        };
        state.posts.unshift(newPost);
        renderFeed();
        updateProfileStats();
        postInput.value = '';
    }

    function toggleFollow() {
        state.isFollowing = !state.isFollowing;
        if (state.isFollowing) {
            state.currentUser.followers += 1;
            followBtn.innerHTML = `<i class="fas fa-user-check"></i> Following`;
            followBtn.classList.add('following');
        } else {
            state.currentUser.followers -= 1;
            followBtn.innerHTML = `<i class="fas fa-user-plus"></i> Follow`;
            followBtn.classList.remove('following');
        }
        updateProfileStats();
    }

    function setupDelegation() {
        feed.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const target = e.target;
                if (target && target.closest('.comment-section')) {
                    const input = target.closest('.comment-input')?.querySelector('input');
                    if (input && input === target) {
                        const postEl = target.closest('.post');
                        if (postEl) {
                            const postId = parseInt(postEl.dataset.postId, 10);
                            addComment(postId, target.value);
                            target.value = '';
                        }
                    }
                }
            }
        });

        feed.addEventListener('click', (e) => {
            const btn = e.target.closest('.comment-input button');
            if (btn) {
                const wrapper = btn.closest('.comment-input');
                const input = wrapper?.querySelector('input');
                const postEl = btn.closest('.post');
                if (input && postEl) {
                    const postId = parseInt(postEl.dataset.postId, 10);
                    addComment(postId, input.value);
                    input.value = '';
                }
            }
        });
    }

    function init() {
        renderFeed();
        updateProfileStats();

        followBtn.innerHTML = `<i class="fas fa-user-plus"></i> Follow`;
        followBtn.classList.remove('following');

        createBtn.addEventListener('click', () => {
            createPost(postInput.value);
        });
        postInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                createPost(postInput.value);
            }
        });

        followBtn.addEventListener('click', toggleFollow);

        setupDelegation();
    }

    init();
})();