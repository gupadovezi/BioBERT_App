document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();

    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');
    const sendBtn = document.getElementById('send-btn');
    const sourcesContainer = document.getElementById('sources-container');

    // Auto-resize textarea
    userInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
        
        // Reset if empty
        if (this.value === '') {
            this.style.height = 'auto';
        }
    });

    // Handle Enter to submit (Shift+Enter for newline)
    userInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (this.value.trim() !== '') {
                chatForm.dispatchEvent(new Event('submit'));
            }
        }
    });

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const query = userInput.value.trim();
        if (!query) return;

        // Reset input
        userInput.value = '';
        userInput.style.height = 'auto';
        
        // Disable input while processing
        userInput.disabled = true;
        sendBtn.disabled = true;

        // Add User Message
        addMessage(query, 'user');

        // Add Loading Bot Message
        const loadingId = addLoadingMessage();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ query: query })
            });

            const data = await response.json();

            // Remove loading
            removeMessage(loadingId);

            if (response.ok) {
                // Add Bot Message
                addMessage(data.answer, 'bot');
                // Update Sources
                updateSources(data.chunks);
            } else {
                throw new Error(data.error || 'Failed to get response');
            }

        } catch (error) {
            console.error('Error:', error);
            removeMessage(loadingId);
            addMessage('Sorry, an error occurred while processing your request: ' + error.message, 'bot');
        } finally {
            // Re-enable input
            userInput.disabled = false;
            sendBtn.disabled = false;
            userInput.focus();
        }
    });

    function addMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'avatar';
        avatarDiv.innerHTML = sender === 'bot' 
            ? '<i data-lucide="bot"></i>' 
            : '<i data-lucide="user"></i>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'content';
        
        // Basic markdown-like formatting (bold)
        let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Handle newlines
        formattedText = formattedText.replace(/\n/g, '<br>');
        
        contentDiv.innerHTML = formattedText;

        msgDiv.appendChild(avatarDiv);
        msgDiv.appendChild(contentDiv);
        chatMessages.appendChild(msgDiv);
        
        // Re-initialize icons for new DOM elements
        lucide.createIcons();
        scrollToBottom();
    }

    function addLoadingMessage() {
        const id = 'loading-' + Date.now();
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message bot';
        msgDiv.id = id;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'avatar';
        avatarDiv.innerHTML = '<i data-lucide="bot"></i>';

        const contentDiv = document.createElement('div');
        contentDiv.className = 'content';
        contentDiv.innerHTML = `
            <div class="loading-indicator">
                <span></span><span></span><span></span>
            </div>
        `;

        msgDiv.appendChild(avatarDiv);
        msgDiv.appendChild(contentDiv);
        chatMessages.appendChild(msgDiv);
        
        lucide.createIcons();
        scrollToBottom();
        return id;
    }

    function removeMessage(id) {
        const msg = document.getElementById(id);
        if (msg) {
            msg.remove();
        }
    }

    function updateSources(chunks) {
        sourcesContainer.innerHTML = '';
        if (!chunks || chunks.length === 0) {
            sourcesContainer.innerHTML = '<p class="empty-state">No sources found.</p>';
            return;
        }

        chunks.forEach((chunk, index) => {
            const el = document.createElement('div');
            el.className = 'source-item';
            // Show only first ~150 chars as preview
            const preview = chunk.length > 150 ? chunk.substring(0, 150) + '...' : chunk;
            el.innerHTML = `<strong>Source ${index + 1}:</strong> ${preview}`;
            el.title = chunk; // Show full text on hover
            sourcesContainer.appendChild(el);
        });
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
});
