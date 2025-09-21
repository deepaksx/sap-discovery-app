# 📁 SAP Discovery Data Storage

## Where Your Progress is Saved

The SAP Discovery application automatically saves your progress in the following locations:

### 📂 **Local Data Directory**
```
C:\Dev\SAP-Discovery\data\
```

### 📄 **File Types Created**

#### **Session Files** (Resume Capability)
- **Format**: `session-[ProjectName].json`
- **Purpose**: Allows you to quit and resume anytime
- **Contains**: Current question index, phase, user info, project details
- **Example**: `session-Acme_Corp_SAP_Discovery.json`

#### **Transcript Files** (Complete Q&A Records)
- **Format**: `transcript-[ProjectName]-Phase[X]-[UserName].json`
- **Purpose**: Complete interview records for each user
- **Contains**: All questions and answers, timestamps, user details
- **Example**: `transcript-Acme_Corp_SAP_Discovery-Phase1-John_Doe.json`

### 🔄 **Auto-Save Features**

#### **Continuous Auto-Save**
- ✅ **Every 30 seconds** during active sessions
- ✅ **After each answer** is submitted
- ✅ **Before generating next question**
- ✅ **When switching phases**

#### **Multi-User Support**
- 📋 **Phase 1**: Single session file for main user
- 👥 **Phase 2**: Separate transcript for each department head
- 👨‍💼 **Phase 3**: Individual transcripts for each business user
- 🔗 **Same Project**: All users contribute to same project directory

### 📊 **File Structure Example**
```
data/
├── session-Acme_Corp_Discovery.json           # Current session state
├── transcript-Acme_Corp_Discovery-Phase1-Sarah_Johnson.json
├── transcript-Acme_Corp_Discovery-Phase2-Mike_Finance.json
├── transcript-Acme_Corp_Discovery-Phase2-Lisa_HR.json
├── transcript-Acme_Corp_Discovery-Phase3-Tom_Accounting.json
└── transcript-Acme_Corp_Discovery-Phase3-Anna_Sales.json
```

### 💾 **Data Format**
All files are saved in **JSON format** for easy integration with other systems:

```json
{
  "project": "Acme Corp Discovery",
  "phase": 1,
  "user": {
    "name": "Sarah Johnson",
    "role": "Project Manager",
    "department": null
  },
  "timestamp": "2024-01-15T10:30:00.000Z",
  "answers": [
    {
      "question": "How many legal entities...",
      "answer": "We have 3 legal entities...",
      "timestamp": "2024-01-15T10:31:00.000Z",
      "questionIndex": 0
    }
  ]
}
```

### 🛡️ **Data Safety**
- ✅ **Local Storage Only**: No data sent to external servers
- ✅ **Automatic Backups**: Multiple file versions maintained
- ✅ **Recovery Friendly**: Human-readable JSON format
- ✅ **Version Control Ready**: Can be committed to Git repositories

### 🔄 **Resume Instructions**
1. **Enter same Project Name** on welcome screen
2. **Click "📂 Load Existing Session"** button
3. **System automatically resumes** from last question
4. **Continue where you left off** seamlessly

Your discovery progress is always safe and can be resumed anytime! 🚀