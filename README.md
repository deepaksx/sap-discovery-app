# 🤖 SAP Discovery Questionnaire - AI Powered

An intelligent desktop application for conducting SAP discovery interviews with **AI-generated contextual questions** based on your previous answers.

## ✨ Key Features

- **🧠 AI-Powered Questions**: Intelligent question generation based on your previous answers
- **🔄 Multi-AI Provider Support**: Choose between OpenAI GPT-4, Google Gemini, or Anthropic Claude
- **💡 Smart Context Awareness**: Questions adapt to your industry, company size, and specific situation
- **📊 Visual Processing Indicators**: Clear feedback with loading animations during AI generation
- **🐛 Debug Console**: Real-time visibility into AI question generation process
- **📋 Professional Interview Flow**: Structured 32-question discovery across 5 sections
- **⚡ Processing Animations**: Smooth UX with loading states and button management
- **🔒 Secure Local Storage**: API keys and interview data stored locally only

## 🚀 Quick Start

1. **Prerequisites**: Node.js 16+ and npm required

2. **Clone and install**:
   ```bash
   git clone https://github.com/your-username/sap-discovery-ai.git
   cd sap-discovery-ai
   npm install
   ```

3. **Configure API keys**:
   ```bash
   cp config.sample.json config.json
   # Edit config.json with your API keys
   ```

4. **Run the application**:
   ```bash
   # Quick start with AI features
   run-ai-fixed.bat    # Windows
   # or
   npm start           # Cross-platform
   ```

## Building for Distribution

```bash
npm run build
```

This will create installers for your platform in the `dist/` folder.

## Configuration

### Setting up AI Providers

1. Open Settings (gear icon or Ctrl/Cmd+,)
2. Choose your preferred AI provider
3. Enter your API key:

#### OpenAI
- Get API key from: https://platform.openai.com/api-keys
- Format: `sk-...`

#### Google Gemini
- Get API key from: https://makersuite.google.com/app/apikey
- Format: `AI...`

#### Anthropic Claude
- Get API key from: https://console.anthropic.com/
- Format: `sk-ant-...`

### API Key Security

- API keys are stored locally in your user data directory
- Keys are only used for direct API calls to the respective services
- No data is sent to third parties

## Usage

1. **Create New Project**: Enter project name and company
2. **Configure AI**: Set up your preferred AI provider in Settings
3. **Start Interview**: Follow the structured questionnaire
4. **Generate Documents**: Create professional reports from interview data

## Project Structure

```
├── main.js           # Electron main process
├── preload.js        # Secure bridge to renderer
├── index.html        # Main application UI
├── app.js           # Main application logic
├── ai-service.js    # AI provider abstraction
└── package.json     # Dependencies and build config
```

## Development

### Running in Development Mode

```bash
# With dev tools open
NODE_ENV=development npm start
```

### File Structure

- **main.js**: Electron main process, handles file operations and AI API calls
- **preload.js**: Secure communication bridge between main and renderer processes
- **ai-service.js**: Abstraction layer for different AI providers
- **app.js**: Main application logic and UI handling
- **index.html**: Application interface

### Adding New AI Providers

To add a new AI provider:

1. Add the provider to `getAvailableProviders()` in `ai-service.js`
2. Implement the API call logic in `main.js`
3. Add UI elements for the provider in `index.html`
4. Update validation logic in `ai-service.js`

## Troubleshooting

### Common Issues

1. **"No AI provider configured"**: Set up API keys in Settings
2. **"Authentication failed"**: Verify your API key is correct
3. **"Rate limited"**: Wait a moment and try again, or check your API quota

### Debug Mode

Run with `NODE_ENV=development npm start` to open developer tools automatically.

## License

MIT License - see LICENSE file for details.

## Support

For issues and feature requests, please use the GitHub issues tracker.