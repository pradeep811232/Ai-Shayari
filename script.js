// API Keys setup
const SUPABASE_URL = 'https://xxleqigqivndpiihijrl.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh4bGVxaWdxaXZuZHBpaWhpanJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU4NDExMzUsImV4cCI6MjA3MTQxNzEzNX0.5p0aMv_HuFVD-tuhJJKrYT28Zu_0VF-1uI9Hx5AY_gg';
const GEMINI_API_KEY = 'AIzaSyAVAcjnQHraVWCfiaWCiFCJe-g-Vk9mokM';

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Supabase client
     const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    
    // Check if user is logged in
     const user = JSON.parse(localStorage.getItem('user'));
     // signInButton is already declared below, so we don't need to declare it again
    
    // Update sign-in button if user is logged in
     if (user) {
        // User is logged in
        const signInBtn = document.getElementById('sign-in-button');
        if (signInBtn) {
            signInBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Sign Out';
            signInBtn.onclick = async () => {
                try {
                    await supabase.auth.signOut();
                    localStorage.removeItem('user');
                    window.location.reload();
                } catch (error) {
                    console.error('Error signing out:', error);
                }
            };
        }
    }

    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-button');
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const chatContainer = document.querySelector('.chat-container');
    const chatBox = document.getElementById('chat-box');
    const h1 = document.querySelector('h1');
    const signInButton = document.getElementById('sign-in-button');
    const inputContainer = document.querySelector('.input-container');
    const clearChatButton = document.getElementById('clear-chat');
    const saveChatButton = document.getElementById('save-chat');
    const emojiButton = document.getElementById('emoji-button');
    const emojiPicker = document.getElementById('emoji-picker');
    const emojis = document.querySelectorAll('.emoji');
    const voiceButton = document.getElementById('voice-button');
    
    // Variables for voice recording
    let mediaRecorder;
    let audioChunks = [];
    let isRecording = false;
    let timerInterval;
    let recordingTime = 0;
    let maxRecordingTime = 60; // Maximum recording time in seconds

    sendButton.addEventListener('click', async () => {
        const message = userInput.value.trim();
        if (message === '') return;

        appendMessage(message, 'user-message');
        userInput.value = '';
        
        try {
            const response = await fetch('http://127.0.0.1:5000/generate_shayari', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ prompt: message }),
            });
            const data = await response.json();
            if (data.shayari) {
                appendMessage(data.shayari, 'ai-message');
            } else if (data.error) {
                appendMessage(`Error: ${data.error}`, 'ai-message');
            }
        } catch (error) {
            appendMessage(`Error connecting to the AI: ${error.message}`, 'ai-message');
        }
    });
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Sign-in button functionality is now handled by the onclick attribute in HTML
    
    // Emoji picker functionality
    emojiButton.addEventListener('click', () => {
        emojiPicker.classList.toggle('active');
    });
    
    // Voice recording functionality
    voiceButton.addEventListener('click', toggleVoiceRecording);
    
    // Function to toggle voice recording
    function toggleVoiceRecording() {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    }
    
    // Function to start voice recording
    function startRecording() {
        // Check if browser supports getUserMedia
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('Your browser does not support voice recording.');
            return;
        }
        
        // Request microphone access
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                isRecording = true;
                recordingTime = 0;
                voiceButton.classList.add('recording');
                
                // Create timer display
                const remainingTime = maxRecordingTime - recordingTime;
                voiceButton.innerHTML = `<i class="fas fa-stop"></i> ${remainingTime}s`;
                
                // Start timer
                timerInterval = setInterval(() => {
                    recordingTime++;
                    const remainingTime = maxRecordingTime - recordingTime;
                    voiceButton.innerHTML = `<i class="fas fa-stop"></i> ${remainingTime}s`;
                    
                    // Auto-stop when time is up
                    if (recordingTime >= maxRecordingTime) {
                        stopRecording();
                    }
                }, 1000);
                
                // Create media recorder
                mediaRecorder = new MediaRecorder(stream);
                audioChunks = [];
                
                // Event listener for data available
                mediaRecorder.addEventListener('dataavailable', event => {
                    audioChunks.push(event.data);
                });
                
                // Event listener for recording stop
                mediaRecorder.addEventListener('stop', () => {
                    // Create audio blob
                    const audioBlob = new Blob(audioChunks, { type: 'audio/mp3' });
                    processAudioMessage(audioBlob);
                    
                    // Release microphone
                    stream.getTracks().forEach(track => track.stop());
                });
                
                // Start recording
                mediaRecorder.start();
                
                // Auto-stop after 60 seconds
                setTimeout(() => {
                    if (isRecording) {
                        stopRecording();
                    }
                }, 60000);
            })
            .catch(error => {
                console.error('Error accessing microphone:', error);
                alert('Could not access your microphone. Please check permissions.');
            });
    }
    
    // Function to stop voice recording
    function stopRecording() {
        if (mediaRecorder && isRecording) {
            isRecording = false;
            voiceButton.classList.remove('recording');
            voiceButton.innerHTML = '<i class="fas fa-microphone"></i>';
            mediaRecorder.stop();
            
            // Clear timer interval
            if (timerInterval) {
                clearInterval(timerInterval);
                timerInterval = null;
            }
        }
    }
    
    // Function to process audio message
    function processAudioMessage(audioBlob) {
        // Create audio element
        const audioURL = URL.createObjectURL(audioBlob);
        const audio = document.createElement('audio');
        audio.src = audioURL;
        audio.controls = true;
        
        // Create message container
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', 'user-message');
        messageElement.innerHTML = `<i class="fas fa-user message-icon"></i> <div class="audio-message">Voice message</div>`;
        messageElement.querySelector('.audio-message').appendChild(audio);
        
        // Add to chat
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        
        // Add animation class
        setTimeout(() => {
            messageElement.classList.add('show');
        }, 10);
        
        // Convert audio to text using Supabase Edge Function (simulated here)
        // In a real implementation, you would send the audio to a speech-to-text service
        simulateVoiceToText(audioBlob).then(transcribedText => {
            // Show the transcribed text
            appendMessage(`I heard: "${transcribedText}"`, 'ai-message');
            
            // Process voice command
            processVoiceCommand(transcribedText).then(isCommand => {
                // If it's not a command, proceed with normal response
                if (!isCommand) {
                    // Show typing indicator
                    const typingIndicator = document.createElement('div');
                    typingIndicator.className = 'message ai-message typing-indicator';
                    typingIndicator.innerHTML = '<span></span><span></span><span></span>';
                    chatBox.appendChild(typingIndicator);
                    chatBox.scrollTop = chatBox.scrollHeight;
                    
                    // Remove typing indicator after delay and show response
                    setTimeout(() => {
                        chatBox.removeChild(typingIndicator);
                        
                        // Generate shayari using Gemini API
                        generateShayari().then(shayari => {
                            appendMessage(shayari, 'ai-message');
                        }).catch(error => {
                            console.error('Error generating shayari:', error);
                            appendMessage('मुझे माफ़ कीजिए, मैं इस समय शायरी नहीं सुना पा रहा हूँ।', 'ai-message');
                        });
                    }, 1500);
                }
            });
        });
    }
    
    // Simulate voice-to-text conversion (in a real app, this would use a speech-to-text API)
    async function simulateVoiceToText(audioBlob) {
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simulate possible voice commands
        const possibleCommands = [
            "set timer for 1 minute",
            "set timer for 5 minutes",
            "set timer for 10 minutes",
            "tell me a shayari",
            "what's the weather today"
        ];
        
        // Return a random command 30% of the time, otherwise return generic text
        if (Math.random() < 0.3) {
            return possibleCommands[Math.floor(Math.random() * possibleCommands.length)];
        } else {
            return "I would like to hear a beautiful shayari";
        }
    }
    
    // Close emoji picker when clicking outside
    document.addEventListener('click', (e) => {
        if (!emojiButton.contains(e.target) && !emojiPicker.contains(e.target)) {
            emojiPicker.classList.remove('active');
        }
    });
    
    // Add emoji to input when clicked
    emojis.forEach(emoji => {
        emoji.addEventListener('click', () => {
            const emojiChar = emoji.getAttribute('data-emoji');
            userInput.value += emojiChar;
            userInput.focus();
            // Optional: close picker after selection
            // emojiPicker.classList.remove('active');
        });
    });
    
    // Clear chat functionality
clearChatButton.addEventListener('click', function() {
    if (confirm('Are you sure you want to clear the chat history?')) {
        chatBox.innerHTML = '';
        // Add a system message indicating chat was cleared
        appendMessage('Chat history has been cleared.', 'ai-message');
    }
});

    // Save chat functionality
    saveChatButton.addEventListener('click', function() {
        if (chatBox.children.length === 0) {
            alert('There is no chat history to save.');
            return;
        }
        
        // Get all messages and format them for saving
        const messages = chatBox.querySelectorAll('.message');
        let chatContent = '';
        
        messages.forEach(message => {
            const isUser = message.classList.contains('user-message');
            const sender = isUser ? 'You' : 'AI';
            const messageText = message.textContent.trim();
            chatContent += `${sender}: ${messageText}\n`;
        });
        
        // Create a blob and download link
        const blob = new Blob([chatContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `chat-history-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    });

    // Check for saved theme preference
    if (localStorage.getItem('darkMode') === 'enabled') {
        enableDarkMode();
    }

    darkModeToggle.addEventListener('click', () => {
        if (document.body.classList.contains('dark-mode')) {
            disableDarkMode();
        } else {
            enableDarkMode();
        }
    });

    function enableDarkMode() {
        document.body.classList.add('dark-mode');
        chatContainer.classList.add('dark-mode');
        chatBox.classList.add('dark-mode');
        userInput.classList.add('dark-mode');
        sendButton.classList.add('dark-mode');
        inputContainer.classList.add('dark-mode');
        clearChatButton.classList.add('dark-mode');
        saveChatButton.classList.add('dark-mode');
        emojiButton.classList.add('dark-mode');
        voiceButton.classList.add('dark-mode');
        h1.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        localStorage.setItem('darkMode', 'enabled');
    }

    function disableDarkMode() {
        document.body.classList.remove('dark-mode');
        chatContainer.classList.remove('dark-mode');
        chatBox.classList.remove('dark-mode');
        userInput.classList.remove('dark-mode');
        sendButton.classList.remove('dark-mode');
        inputContainer.classList.remove('dark-mode');
        clearChatButton.classList.remove('dark-mode');
        saveChatButton.classList.remove('dark-mode');
        emojiButton.classList.remove('dark-mode');
        voiceButton.classList.remove('dark-mode');
        h1.classList.remove('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        localStorage.setItem('darkMode', 'disabled');
    }

    // Function to set timer in Supabase
    async function setTimerInSupabase(minutes) {
        try {
            // Get current user
            const { data: { user } } = await supabase.auth.getUser();
            
            if (!user) {
                appendMessage('Please sign in to set a timer.', 'ai-message');
                return false;
            }
            
            // Calculate end time
            const endTime = new Date();
            endTime.setMinutes(endTime.getMinutes() + minutes);
            
            // Insert timer data into Supabase
            const { data, error } = await supabase
                .from('timers')
                .insert([
                    { 
                        user_id: user.id,
                        duration_minutes: minutes,
                        end_time: endTime.toISOString(),
                        created_at: new Date().toISOString()
                    }
                ]);
                
            if (error) {
                console.error('Error setting timer:', error);
                return false;
            }
            
            return true;
        } catch (error) {
            console.error('Error setting timer:', error);
            return false;
        }
    }
    
    // Function to save shayari to Supabase
    async function saveShayariToSupabase(shayari) {
        try {
            // Get current user
            const { data: { user } } = await supabase.auth.getUser();
            
            if (!user) {
                console.log('User not logged in, shayari not saved');
                return false;
            }
            
            // Insert shayari data into Supabase
            const { data, error } = await supabase
                .from('shayaris')
                .insert([{ 
                    user_id: user.id,
                    content: shayari,
                    created_at: new Date().toISOString()
                }]);
                
            if (error) {
                console.error('Error saving shayari:', error);
                return false;
            }
            
            console.log('Shayari saved successfully');
            return true;
        } catch (error) {
            console.error('Error saving shayari:', error);
            return false;
        }
    }

    // Function to generate shayari using Gemini API
    async function generateShayari() {
        const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
        
        try {
            console.log('Generating shayari with Gemini API...');
            const requestBody = {
                contents: [{
                    parts: [{
                        text: 'Generate a beautiful Hindi shayari about life, love, or nature. Make it emotional, meaningful and creative. Use metaphors and deep emotions.'
                    }]
                }],
                generationConfig: {
                    temperature: 0.9,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024
                }
            };
            console.log('Request body:', JSON.stringify(requestBody, null, 2));

            const response = await fetch(`${API_URL}?key=${GEMINI_API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            console.log('Response status:', response.status);
            const responseText = await response.text();
            console.log('Raw response:', responseText);

            if (!response.ok) {
                throw new Error(`Failed to generate shayari: ${response.status} ${responseText}`);
            }

            const data = JSON.parse(responseText);
            console.log('Parsed response:', data);

            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts || !data.candidates[0].content.parts[0]) {
                throw new Error('Invalid response format from Gemini API');
            }

            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            console.error('Error generating shayari:', error);
            console.error('Error details:', {
                message: error.message,
                stack: error.stack,
                apiKey: GEMINI_API_KEY ? 'Present' : 'Missing'
            });
            throw new Error(`शायरी जनरेट करने में समस्या: ${error.message}`);
        }
    }

    // Function to process voice commands
    async function processVoiceCommand(message) {
        // Convert message to lowercase for easier matching
        const lowerMessage = message.toLowerCase();
        
        // Check for timer command
        // Pattern: set timer for X minutes/minute
        const timerRegex = /set timer for (\d+) minute(?:s)?/i;
        const timerMatch = lowerMessage.match(timerRegex);
        
        if (timerMatch && timerMatch[1]) {
            const minutes = parseInt(timerMatch[1]);
            
            if (minutes > 0) {
                // Show processing message
                appendMessage(`Setting timer for ${minutes} minute${minutes > 1 ? 's' : ''}...`, 'ai-message');
                
                // Set timer in Supabase
                const success = await setTimerInSupabase(minutes);
                
                if (success) {
                    appendMessage(`Timer set for ${minutes} minute${minutes > 1 ? 's' : ''}.`, 'ai-message');
                    
                    // Start local countdown for user feedback
                    let remainingMinutes = minutes;
                    const timerInterval = setInterval(() => {
                        remainingMinutes--;
                        if (remainingMinutes <= 0) {
                            clearInterval(timerInterval);
                            appendMessage('Your timer is complete!', 'ai-message');
                            // Play notification sound
                            const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3');
                            audio.play();
                        }
                    }, 60000); // Check every minute
                    
                    return true;
                } else {
                    appendMessage('Sorry, I couldn\'t set the timer. Please try again.', 'ai-message');
                    return true;
                }
            }
        }
        
        return false; // Not a timer command
    }
    
    function sendMessage() {
        const message = userInput.value.trim();
        if (message === '') return;

        appendMessage(message, 'user-message');
        userInput.value = '';
        
        // Show typing indicator
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'message ai-message typing-indicator';
        typingIndicator.innerHTML = '<span></span><span></span><span></span>';
        chatBox.appendChild(typingIndicator);
        chatBox.scrollTop = chatBox.scrollHeight;

        // Process message for voice commands first
        processVoiceCommand(message).then(isCommand => {
            // If it's not a command, proceed with normal response
            if (!isCommand) {
                setTimeout(() => {
                    // Remove typing indicator
                    chatBox.removeChild(typingIndicator);
                    
                    // Generate shayari using Gemini API
                    generateShayari().then(shayari => {
                        appendMessage(shayari, 'ai-message');
                        
                        // Save shayari to Supabase
                        saveShayariToSupabase(shayari).then(success => {
                            if (success) {
                                console.log('Shayari saved to database with type: shayari');
                                
                                // Save message to messages table with type 'shayari'
                                const { data: { user } } = supabase.auth.getUser();
                                if (user) {
                                    supabase
                                        .from('messages')
                                        .insert([{ 
                                            user_id: user.id,
                                            content: shayari,
                                            message_type: 'shayari',
                                            created_at: new Date().toISOString()
                                        }])
                                        .then(({ error }) => {
                                            if (error) console.error('Error saving shayari message:', error);
                                        });
                                }
                            }
                        });
                    }).catch(error => {
                        console.error('Error generating shayari:', error);
                        // Fallback shayari when API fails
                        const fallbackShayaris = [
                            "जिंदगी के सफर में मिलते हैं कई लोग, कुछ बन जाते हैं यादें, कुछ बन जाते हैं सबक।",
                            "दिल की बात होठों तक आती नहीं, आती है तो शब्दों में ढलती नहीं।",
                            "हम तो आपके ख्यालों में खो जाते हैं, जब भी तनहाई में बैठ जाते हैं।",
                            "वक़्त हर जख्म भर देता है, बस याद न करो तो।"
                        ];
                        const randomShayari = fallbackShayaris[Math.floor(Math.random() * fallbackShayaris.length)];
                        appendMessage(randomShayari, 'ai-message');
                    });
                }, 1500);
            } else {
                // Remove typing indicator if it was a command
                chatBox.removeChild(typingIndicator);
            }
        });
    }

    function appendMessage(message, className) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', className);
        
        // Add icon for AI messages
        if (className === 'ai-message') {
            messageElement.innerHTML = `<i class="fas fa-robot message-icon"></i> ${message}`;
        } else {
            messageElement.innerHTML = `<i class="fas fa-user message-icon"></i> ${message}`;
        }
        
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        
        // Add animation class
        setTimeout(() => {
            messageElement.classList.add('show');
        }, 10);
    }
});