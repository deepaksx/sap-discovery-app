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

  // Temporarily force dev tools for debugging
  mainWindow.webContents.openDevTools();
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
ipcMain.handle('save-file', async (event, fileName, content, projectName = null) => {
  try {
    let filePath;

    if (projectName) {
      // Save in project-specific folder
      const sanitizedProjectName = projectName.replace(/[^a-zA-Z0-9]/g, '_');
      filePath = path.join(__dirname, 'data', sanitizedProjectName, fileName);
    } else {
      // Fallback to data root for backwards compatibility
      filePath = path.join(__dirname, 'data', fileName);
    }

    // Ensure target directory exists
    await fs.mkdir(path.dirname(filePath), { recursive: true });

    await fs.writeFile(filePath, content, 'utf8');
    console.log(`File saved: ${fileName} in ${projectName ? 'project folder' : 'data folder'}`);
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

ipcMain.handle('read-file', async (event, fileName, projectName = null) => {
  try {
    let filePath;

    if (projectName) {
      // Try project-specific folder first
      const sanitizedProjectName = projectName.replace(/[^a-zA-Z0-9]/g, '_');
      filePath = path.join(__dirname, 'data', sanitizedProjectName, fileName);
    } else {
      // Try data root
      filePath = path.join(__dirname, 'data', fileName);
    }

    let content = await fs.readFile(filePath, 'utf8');
    return { success: true, content };
  } catch (error) {
    try {
      if (projectName) {
        // Fallback to data root if project folder doesn't have the file
        filePath = path.join(__dirname, 'data', fileName);
        const content = await fs.readFile(filePath, 'utf8');
        return { success: true, content };
      } else {
        // Fallback to absolute path (for backwards compatibility)
        const content = await fs.readFile(fileName, 'utf8');
        return { success: true, content };
      }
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

// Delete all data files
ipcMain.handle('delete-data-files', async () => {
  try {
    const dataDir = path.join(__dirname, 'data');
    const files = await fs.readdir(dataDir);

    let deletedCount = 0;
    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(dataDir, file);
        await fs.unlink(filePath);
        deletedCount++;
        console.log('Deleted file:', filePath);
      }
    }

    return { success: true, deletedCount };
  } catch (error) {
    console.error('Error deleting data files:', error);
    return { success: false, error: error.message };
  }
});

// List available project files
ipcMain.handle('list-project-files', async () => {
  try {
    const dataDir = path.join(__dirname, 'data');
    const projects = [];

    // Check if data directory exists
    try {
      await fs.access(dataDir);
    } catch (error) {
      return { success: true, projects: [] };
    }

    const items = await fs.readdir(dataDir, { withFileTypes: true });

    // First, check for project folders
    for (const item of items) {
      if (item.isDirectory()) {
        try {
          const projectDir = path.join(dataDir, item.name);
          const projectFiles = await fs.readdir(projectDir);

          // Look for session file in project folder
          const sessionFile = projectFiles.find(file => file.startsWith('session-') && file.endsWith('.json'));

          if (sessionFile) {
            const filePath = path.join(projectDir, sessionFile);
            const content = await fs.readFile(filePath, 'utf8');
            const data = JSON.parse(content);

            // Extract project name from folder name (preferred) or filename
            const projectName = item.name.replace(/_/g, ' ');

            projects.push({
              name: projectName,
              phase: data.phase || 1,
              questionIndex: data.questionIndex || 0,
              hasProjectFolder: true,
              totalAnswers: data.project?.answers?.length || 0,
              lastModified: data.timestamp || null,
              user: data.user?.name || 'Unknown',
              canContinue: data.phase >= 1 && (data.project?.answers?.length || 0) > 0,
              hasPhase1Report: !!(data.project?.phase1Report?.fileName)
            });
          }
        } catch (error) {
          console.warn(`Failed to parse project folder ${item.name}:`, error);
        }
      }
    }

    // Also check for legacy session files in data root (backwards compatibility)
    for (const item of items) {
      if (item.isFile() && item.name.startsWith('session-') && item.name.endsWith('.json')) {
        try {
          const filePath = path.join(dataDir, item.name);
          const content = await fs.readFile(filePath, 'utf8');
          const data = JSON.parse(content);

          // Extract project name from filename
          const projectName = item.name.replace('session-', '').replace('.json', '').replace(/_/g, ' ');

          // Check if this project already exists in a folder (avoid duplicates)
          if (!projects.find(p => p.name === projectName)) {
            projects.push({
              name: projectName,
              phase: data.phase || 1,
              questionIndex: data.questionIndex || 0,
              hasProjectFolder: false,
              totalAnswers: data.project?.answers?.length || 0,
              lastModified: data.timestamp || null,
              user: data.user?.name || 'Unknown',
              canContinue: data.phase >= 1 && (data.project?.answers?.length || 0) > 0,
              hasPhase1Report: !!(data.project?.phase1Report?.fileName)
            });
          }
        } catch (error) {
          console.warn(`Failed to parse legacy project file ${item.name}:`, error);
        }
      }
    }

    // Sort by last modified (newest first)
    projects.sort((a, b) => {
      if (!a.lastModified) return 1;
      if (!b.lastModified) return -1;
      return new Date(b.lastModified) - new Date(a.lastModified);
    });

    return { success: true, projects };
  } catch (error) {
    console.error('Error listing project files:', error);
    return { success: false, error: error.message, projects: [] };
  }
});

// AI API calls
ipcMain.handle('call-ai', async (event, provider, prompt, isJson, apiKey) => {
  const fetch = require('node-fetch');
  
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