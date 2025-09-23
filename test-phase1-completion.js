// Test Phase 1 Completion with Background Document Generation
const fs = require('fs');

function createTestSession() {
  // Create a complete Phase 1 session for testing
  const testSession = {
    "project": {
      "name": "TestCompany",
      "phase": 1,
      "createdAt": "2025-09-23T12:00:00.000Z",
      "answers": []
    },
    "phase": 1,
    "user": {
      "name": "Test User",
      "role": "PM",
      "department": null,
      "sessionStart": "2025-09-23T12:00:00.000Z"
    },
    "department": null,
    "questionIndex": 40, // Phase 1 complete
    "entityData": {
      "totalCount": 1,
      "entities": [
        {
          "name": "Test Company LLC",
          "location": "Dubai, UAE",
          "language": "English",
          "currency": "AED",
          "operations": "Test business operations",
          "notes": "Private company test"
        }
      ]
    },
    "timestamp": new Date().toISOString()
  };

  // Generate 40 sample answers for Phase 1
  for (let i = 0; i < 40; i++) {
    testSession.project.answers.push({
      "section": "Discovery",
      "question": `Test question ${i + 1}?`,
      "answer": `Test answer ${i + 1} with sample business information for testing.`,
      "timestamp": new Date(Date.now() + i * 1000).toISOString(),
      "questionIndex": i
    });
  }

  // Create project folder and save test session
  const projectFolder = 'TestCompany';
  const projectPath = `./data/${projectFolder}`;
  if (!fs.existsSync(projectPath)) {
    fs.mkdirSync(projectPath, { recursive: true });
  }

  const fileName = 'session-TestCompany.json';
  fs.writeFileSync(`${projectPath}/${fileName}`, JSON.stringify(testSession, null, 2));
  console.log(`✅ Test session created: ${fileName}`);
  console.log(`📊 Phase 1 complete with ${testSession.project.answers.length} answers`);
  console.log(`🔢 Question index: ${testSession.questionIndex}`);

  return fileName;
}

function createTestTranscript() {
  const testTranscript = {
    "project": "TestCompany",
    "phase": 1,
    "user": {
      "name": "Test User",
      "role": "PM",
      "department": null,
      "sessionStart": "2025-09-23T12:00:00.000Z"
    },
    "department": null,
    "timestamp": new Date().toISOString(),
    "answers": []
  };

  // Generate 40 sample answers for transcript
  for (let i = 0; i < 40; i++) {
    testTranscript.answers.push({
      "section": "Discovery",
      "question": `Test question ${i + 1}?`,
      "answer": `Test answer ${i + 1} with sample business information for testing.`,
      "timestamp": new Date(Date.now() + i * 1000).toISOString(),
      "questionIndex": i
    });
  }

  // Save test transcript in project folder
  const projectFolder = 'TestCompany';
  const projectPath = `./data/${projectFolder}`;
  if (!fs.existsSync(projectPath)) {
    fs.mkdirSync(projectPath, { recursive: true });
  }

  const fileName = 'transcript-TestCompany-Phase1-Test_User.json';
  fs.writeFileSync(`${projectPath}/${fileName}`, JSON.stringify(testTranscript, null, 2));
  console.log(`✅ Test transcript created: ${fileName}`);

  return fileName;
}

console.log('🧪 Creating test data for Phase 1 completion testing...');
console.log('');

// Ensure data directory exists
if (!fs.existsSync('./data')) {
  fs.mkdirSync('./data');
}

const sessionFile = createTestSession();
const transcriptFile = createTestTranscript();

console.log('');
console.log('📋 Test Instructions:');
console.log('1. Start the application: npm start');
console.log('2. Load existing project: TestCompany');
console.log('3. Verify Phase 1 completion shows:');
console.log('   - Simple completion message');
console.log('   - Background document generation');
console.log('   - No modal popups');
console.log('   - Documents saved in data folder');
console.log('');
console.log('🎯 Expected behavior:');
console.log('- ✅ Phase 1 Complete! message appears');
console.log('- 📄 Documents generated automatically in background');
console.log('- 🔄 No user interaction required');
console.log('- 💾 Files saved to project folder');
console.log('');
console.log('🗂️ Test files created in ./data/TestCompany/');
console.log(`   - ${sessionFile}`);
console.log(`   - ${transcriptFile}`);