class VirtualKeyboard {
    constructor() {
        this.textDisplay = document.getElementById('textDisplay');
        this.clearBtn = document.getElementById('clearBtn');
        this.keys = document.querySelectorAll('.key');
        this.shiftActive = false;
        this.capsLockActive = false;
        
        this.init();
        this.autoOpenNewWindow();
    }
    
    init() {
        // Add event listeners to all keys
        this.keys.forEach(key => {
            key.addEventListener('click', (e) => this.handleKeyClick(e));
            key.addEventListener('mousedown', (e) => this.handleKeyDown(e));
            key.addEventListener('mouseup', (e) => this.handleKeyUp(e));
        });
        
        // Clear button
        this.clearBtn.addEventListener('click', () => {
            this.textDisplay.value = '';
            this.textDisplay.focus();
        });
        
        // Physical keyboard support
        document.addEventListener('keydown', (e) => this.handlePhysicalKeydown(e));
        document.addEventListener('keyup', (e) => this.handlePhysicalKeyup(e));
        
        // Focus the text display
        this.textDisplay.focus();
    }
    
    autoOpenNewWindow() {
        // Check if we're already in a popup window
        if (window.opener || window.location.search.includes('popup=true')) {
            return;
        }
        
        // Create a new window with the same content
        const newWindow = window.open(
            window.location.href + '?popup=true',
            'VirtualKeyboard',
            'width=1200,height=800,scrollbars=yes,resizable=yes,location=no,menubar=no,toolbar=no'
        );
        
        if (newWindow) {
            // Focus the new window
            newWindow.focus();
            
            // Show message in original window
            document.body.innerHTML = `
                <div style="
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    color: white;
                    text-align: center;
                ">
                    <div style="
                        background: rgba(255, 255, 255, 0.1);
                        padding: 40px;
                        border-radius: 20px;
                        backdrop-filter: blur(10px);
                        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
                    ">
                        <h1 style="margin-bottom: 20px; font-size: 2.5em;">🚀 Virtual Keyboard Launched!</h1>
                        <p style="font-size: 1.2em; margin-bottom: 15px;">The virtual keyboard has opened in a new window.</p>
                        <p style="font-size: 1em; opacity: 0.8;">If you don't see it, check if popups are blocked.</p>
                        <button onclick="location.reload()" style="
                            margin-top: 20px;
                            padding: 10px 20px;
                            background: #3498db;
                            color: white;
                            border: none;
                            border-radius: 5px;
                            cursor: pointer;
                            font-size: 16px;
                        ">Reload Page</button>
                    </div>
                </div>
            `;
        }
    }
    
    handleKeyClick(e) {
        const key = e.target;
        const keyData = key.dataset.key;
        
        this.processKey(keyData);
        this.animateKey(key);
    }
    
    handleKeyDown(e) {
        e.target.classList.add('active');
    }
    
    handleKeyUp(e) {
        setTimeout(() => {
            e.target.classList.remove('active');
        }, 100);
    }
    
    handlePhysicalKeydown(e) {
        const virtualKey = this.findVirtualKey(e.key);
        if (virtualKey) {
            virtualKey.classList.add('active');
        }
        
        if (e.key === 'Shift') {
            this.shiftActive = true;
            this.updateShiftKeys();
        }
        
        if (e.key === 'CapsLock') {
            this.capsLockActive = !this.capsLockActive;
            this.updateCapsLock();
        }
    }
    
    handlePhysicalKeyup(e) {
        const virtualKey = this.findVirtualKey(e.key);
        if (virtualKey) {
            setTimeout(() => {
                virtualKey.classList.remove('active');
            }, 100);
        }
        
        if (e.key === 'Shift') {
            this.shiftActive = false;
            this.updateShiftKeys();
        }
    }
    
    findVirtualKey(physicalKey) {
        return Array.from(this.keys).find(key => {
            const keyData = key.dataset.key;
            return keyData === physicalKey || keyData.toLowerCase() === physicalKey.toLowerCase();
        });
    }
    
    processKey(keyData) {
        switch(keyData) {
            case 'Backspace':
                this.textDisplay.value = this.textDisplay.value.slice(0, -1);
                break;
            case 'Enter':
                this.textDisplay.value += '\n';
                break;
            case 'Tab':
                this.textDisplay.value += '\t';
                break;
            case 'Shift':
                this.shiftActive = !this.shiftActive;
                this.updateShiftKeys();
                break;
            case 'CapsLock':
                this.capsLockActive = !this.capsLockActive;
                this.updateCapsLock();
                break;
            case 'Control':
            case 'Alt':
            case 'Meta':
            case 'ContextMenu':
            case 'Escape':
                // These keys don't produce visible output
                break;
            default:
                if (keyData.startsWith('F')) {
                    // Function keys don't produce visible output
                    break;
                }
                this.insertCharacter(keyData);
                break;
        }
        
        // Reset shift after typing (except for shift key itself)
        if (keyData !== 'Shift' && keyData !== 'CapsLock' && this.shiftActive) {
            this.shiftActive = false;
            this.updateShiftKeys();
        }
    }
    
    insertCharacter(keyData) {
        let char = keyData;
        
        // Handle special characters with shift
        if (this.shiftActive) {
            const shiftMap = {
                '1': '!', '2': '@', '3': '#', '4': '$', '5': '%',
                '6': '^', '7': '&', '8': '*', '9': '(', '0': ')',
                '-': '_', '=': '+', '[': '{', ']': '}', '\\': '|',
                ';': ':', "'": '"', ',': '<', '.': '>', '/': '?',
                '`': '~'
            };
            char = shiftMap[keyData] || keyData.toUpperCase();
        } else if (this.capsLockActive && /^[a-z]$/.test(keyData)) {
            char = keyData.toUpperCase();
        }
        
        this.textDisplay.value += char;
    }
    
    updateShiftKeys() {
        const shiftKeys = document.querySelectorAll('.shift-key');
        shiftKeys.forEach(key => {
            if (this.shiftActive) {
                key.classList.add('active');
            } else {
                key.classList.remove('active');
            }
        });
    }
    
    updateCapsLock() {
        const capsLockKey = document.querySelector('.caps-lock');
        if (this.capsLockActive) {
            capsLockKey.classList.add('active');
        } else {
            capsLockKey.classList.remove('active');
        }
    }
    
    animateKey(key) {
        key.style.transform = 'scale(0.95)';
        setTimeout(() => {
            key.style.transform = '';
        }, 150);
    }
}

// Initialize the keyboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new VirtualKeyboard();
});

// Add some fun effects
document.addEventListener('DOMContentLoaded', () => {
    // Add typing sound effect simulation
    const textDisplay = document.getElementById('textDisplay');
    textDisplay.addEventListener('input', () => {
        // Visual feedback for typing
        textDisplay.style.backgroundColor = '#e8f5e8';
        setTimeout(() => {
            textDisplay.style.backgroundColor = '#f8f9fa';
        }, 100);
    });
    
    // Add welcome message
    setTimeout(() => {
        const welcome = "Welcome to the Virtual Keyboard WebSim! 🎉\nTry typing with the virtual keys or your physical keyboard.\n\n";
        textDisplay.value = welcome;
    }, 500);
});

