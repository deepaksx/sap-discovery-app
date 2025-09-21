const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs').promises;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    title: 'SAP Discovery Questionnaire'
  });

  mainWindow.loadFile('index.html');

  // Create application menu
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New Project',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow.webContents.send('menu-new-project');
          }
        },
        {
          label: 'Open Project',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            const result = await dialog.showOpenDialog(mainWindow, {
              properties: ['openFile'],
              filters: [
                { name: 'SAP Discovery Files', extensions: ['json', 'sapdiscovery'] },
                { name: 'All Files', extensions: ['*'] }
              ]
            });
            
            if (!result.canceled && result.filePaths.length > 0) {
              mainWindow.webContents.send('menu-open-project', result.filePaths[0]);
            }
          }
        },
        {
          label: 'Save Project',
          accelerator: 'CmdOrCtrl+S',
          click: () => {
            mainWindow.webContents.send('menu-save-project');
          }
        },
        { type: 'separator' },
        {
          label: 'Settings',
          accelerator: 'CmdOrCtrl+,',
          click: () => {
            mainWindow.webContents.send('menu-settings');
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectall' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About',
              message: 'SAP Discovery Questionnaire',
              detail: 'A desktop application for conducting SAP discovery interviews with AI assistance.'
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  // Development tools
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handlers for file operations
// Save file directly (for auto-save functionality)
ipcMain.handle('save-file', async (event, fileName, content) => {
  try {
    const filePath = path.join(__dirname, 'data', fileName);
    
    // Ensure data directory exists
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    
    await fs.writeFile(filePath, content, 'utf8');
    console.log(`File saved: ${fileName}`);
    return { success: true, path: filePath };
  } catch (error) {
    console.error(`Failed to save file ${fileName}:`, error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('save-file-dialog', async (event, defaultName, content) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    defaultPath: defaultName,
    filters: [
      { name: 'SAP Discovery Files', extensions: ['sapdiscovery'] },
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (!result.canceled) {
    try {
      await fs.writeFile(result.filePath, content, 'utf8');
      return { success: true, filePath: result.filePath };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  
  return { success: false, canceled: true };
});

ipcMain.handle('read-file', async (event, fileName) => {
  try {
    // First try relative to data directory
    let filePath = path.join(__dirname, 'data', fileName);
    let content = await fs.readFile(filePath, 'utf8');
    return { success: true, content };
  } catch (error) {
    try {
      // Fallback to absolute path (for backwards compatibility)
      const content = await fs.readFile(fileName, 'utf8');
      return { success: true, content };
    } catch (fallbackError) {
      return { success: false, error: fallbackError.message };
    }
  }
});

// API key management
const configPath = path.join(app.getPath('userData'), 'config.json');

ipcMain.handle('get-config', async () => {
  try {
    const content = await fs.readFile(configPath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    // Return default config if file doesn't exist
    return {
      apiKeys: {
        openai: '',
        gemini: '',
        claude: ''
      },
      defaultProvider: 'gemini'
    };
  }
});

ipcMain.handle('save-config', async (event, config) => {
  try {
    await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// AI API calls
ipcMain.handle('call-ai', async (event, provider, prompt, isJson, apiKey) => {
  const fetch = require('node-fetch').default;
  
  try {
    let response;
    
    switch (provider) {
      case 'openai':
        response = await callOpenAI(prompt, isJson, apiKey, fetch);
        break;
      case 'gemini':
        response = await callGemini(prompt, isJson, apiKey, fetch);
        break;
      case 'claude':
        response = await callClaude(prompt, isJson, apiKey, fetch);
        break;
      default:
        throw new Error(`Unsupported AI provider: ${provider}`);
    }
    
    return { success: true, data: response };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

async function callOpenAI(prompt, isJson, apiKey, fetch) {
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  };
  
  const payload = {
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7
  };
  
  if (isJson) {
    payload.response_format = { type: 'json_object' };
  }
  
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  
  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }
  
  const data = await response.json();
  const content = data.choices[0].message.content;
  
  return isJson ? JSON.parse(content) : content;
}

async function callGemini(prompt, isJson, apiKey, fetch) {
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
  
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: isJson ? { responseMimeType: "application/json" } : {}
  };
  
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  
  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`);
  }
  
  const data = await response.json();
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!content) {
    throw new Error('Empty response from Gemini API');
  }
  
  return isJson ? JSON.parse(content) : content;
}

async function callClaude(prompt, isJson, apiKey, fetch) {
  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': apiKey,
    'anthropic-version': '2023-06-01'
  };
  
  let processedPrompt = prompt;
  if (isJson) {
    processedPrompt += '\n\nPlease respond with valid JSON only.';
  }
  
  const payload = {
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 4000,
    messages: [{ role: 'user', content: processedPrompt }]
  };
  
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  
  if (!response.ok) {
    throw new Error(`Claude API error: ${response.status}`);
  }
  
  const data = await response.json();
  const content = data.content[0].text;
  
  return isJson ? JSON.parse(content) : content;
}