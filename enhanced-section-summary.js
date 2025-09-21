// Enhanced Section Summary with Follow-Up Questions
// This shows the implementation approach for your SAP Discovery app

// 1. Enhanced Gap Analysis Function
async function analyzeInformationGaps(section, answers) {
  const context = answers.map((a, i) =>
    `Q${i+1}: ${a.question}\nA${i+1}: ${a.answer}`
  ).join('\n\n');

  // Section-specific gap analysis prompts
  const gapAnalysisPrompts = {
    "Organizations and Structure": `
Analyze the organizational information provided and identify critical gaps.

RESPONSES:
${context}

For a comprehensive SAP discovery, we need complete information about:
1. LEGAL ENTITIES: All company names, locations, languages, currencies, operations
2. ORGANIZATIONAL STRUCTURE: Reporting relationships, ownership structure
3. BUSINESS CONTEXT: Industry, size, complexity, geographic presence
4. OPERATIONAL SCOPE: Key business functions, inter-entity dependencies

Identify what critical information is missing or incomplete. Focus on data that would impact SAP implementation planning.

Respond with JSON:
{
  "completionScore": 85,
  "criticalGaps": [
    {
      "category": "Legal Entities",
      "missing": "Currency information for European entity",
      "impact": "high",
      "suggestedQuestion": "What currency does your European entity use for local operations and reporting?"
    }
  ],
  "followUpQuestions": [
    "Specific follow-up question 1",
    "Specific follow-up question 2"
  ],
  "recommendAction": "continue" // or "followUp" or "reattempt"
}`,

    "Business Context & Strategic Drivers": `
Analyze the business context information and identify strategic gaps.

RESPONSES:
${context}

For effective SAP discovery, we need clear understanding of:
1. BUSINESS STRATEGY: Goals, drivers, market position
2. STRATEGIC INITIATIVES: Growth plans, transformation goals
3. STAKEHOLDER EXPECTATIONS: Success criteria, constraints
4. BUSINESS PRIORITIES: Key focus areas, critical requirements

Identify missing strategic context that would impact SAP solution design.

Respond with JSON:
{
  "completionScore": 75,
  "criticalGaps": [
    {
      "category": "Strategic Goals",
      "missing": "Specific growth targets and timelines",
      "impact": "medium",
      "suggestedQuestion": "What are your specific growth targets for the next 3-5 years?"
    }
  ],
  "followUpQuestions": [
    "What are the primary business drivers for this SAP implementation?",
    "How do you measure success in your key business areas?"
  ],
  "recommendAction": "followUp"
}`,

    "Current Systems & Operations": `
Analyze current systems information for operational gaps.

RESPONSES:
${context}

For SAP implementation planning, we need comprehensive understanding of:
1. TECHNOLOGY LANDSCAPE: Current systems, integrations, data flows
2. OPERATIONAL PROCESSES: Key business processes, pain points
3. SYSTEM CAPABILITIES: Functionality gaps, limitations
4. INTEGRATION COMPLEXITY: Inter-system dependencies

Identify missing operational context critical for SAP design.

Respond with JSON:
{
  "completionScore": 70,
  "criticalGaps": [
    {
      "category": "System Integration",
      "missing": "Current integration methods and data flows",
      "impact": "high",
      "suggestedQuestion": "How do your current systems share data with each other?"
    }
  ],
  "followUpQuestions": [
    "Which current system processes work well and should be preserved?",
    "What are your most critical system integration points?"
  ],
  "recommendAction": "followUp"
}`
  };

  const prompt = gapAnalysisPrompts[section.name] || `
Analyze the responses for completeness in the ${section.name} section.
Identify missing information and suggest follow-up questions.

RESPONSES:
${context}

Respond with JSON:
{
  "completionScore": 80,
  "criticalGaps": [],
  "followUpQuestions": [],
  "recommendAction": "continue"
}`;

  try {
    const response = await callAI(prompt, true);
    return response;
  } catch (error) {
    console.error('Gap analysis failed:', error);
    return {
      completionScore: 75,
      criticalGaps: [],
      followUpQuestions: [],
      recommendAction: "continue"
    };
  }
}

// 2. Enhanced Section Summary with Follow-Up Interface
async function showEnhancedSectionSummary() {
  const currentSection = getCurrentSection();
  const sectionAnswers = getSectionAnswers(currentSection);

  // Show basic summary first
  document.getElementById('section-summary-modal').classList.remove('hidden');
  displaySectionAnswers(sectionAnswers);

  // Analyze information gaps
  showProcessing('Analyzing information completeness...');
  const gapAnalysis = await analyzeInformationGaps(currentSection, sectionAnswers);
  hideProcessing();

  // Update summary with gap analysis
  updateSummaryWithGapAnalysis(currentSection, sectionAnswers, gapAnalysis);
}

// 3. Update Summary Interface with Gap Analysis
function updateSummaryWithGapAnalysis(section, answers, gapAnalysis) {
  const insightsContainer = document.getElementById('section-insights');

  // Create completion score display
  const completionHtml = `
    <div class="mb-6 p-4 border rounded-lg ${
      gapAnalysis.completionScore >= 90 ? 'bg-green-50 border-green-200' :
      gapAnalysis.completionScore >= 75 ? 'bg-yellow-50 border-yellow-200' :
      'bg-red-50 border-red-200'
    }">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-semibold text-gray-900">Section Completeness</h3>
        <div class="text-2xl font-bold ${
          gapAnalysis.completionScore >= 90 ? 'text-green-700' :
          gapAnalysis.completionScore >= 75 ? 'text-yellow-700' :
          'text-red-700'
        }">
          ${gapAnalysis.completionScore}%
        </div>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2">
        <div class="${
          gapAnalysis.completionScore >= 90 ? 'bg-green-500' :
          gapAnalysis.completionScore >= 75 ? 'bg-yellow-500' :
          'bg-red-500'
        } h-2 rounded-full transition-all duration-300"
             style="width: ${gapAnalysis.completionScore}%"></div>
      </div>
    </div>
  `;

  // Show critical gaps if any
  const gapsHtml = gapAnalysis.criticalGaps.length > 0 ? `
    <div class="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
      <h4 class="font-medium text-amber-800 mb-3">Critical Information Gaps</h4>
      ${gapAnalysis.criticalGaps.map(gap => `
        <div class="mb-3 p-3 bg-white border border-amber-100 rounded">
          <div class="font-medium text-amber-900">${gap.category}</div>
          <div class="text-sm text-amber-700 mt-1">${gap.missing}</div>
          <div class="text-xs text-amber-600 mt-2">
            <span class="px-2 py-1 rounded-full ${
              gap.impact === 'high' ? 'bg-red-100 text-red-700' :
              gap.impact === 'medium' ? 'bg-yellow-100 text-yellow-700' :
              'bg-blue-100 text-blue-700'
            }">
              ${gap.impact.toUpperCase()} IMPACT
            </span>
          </div>
        </div>
      `).join('')}
    </div>
  ` : '';

  // Show follow-up questions interface if needed
  const followUpHtml = gapAnalysis.followUpQuestions.length > 0 ? `
    <div class="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <h4 class="font-medium text-blue-800 mb-3">Suggested Follow-Up Questions</h4>
      <div id="follow-up-questions" class="space-y-2 mb-4">
        ${gapAnalysis.followUpQuestions.map((question, index) => `
          <div class="p-3 bg-white border border-blue-100 rounded cursor-pointer hover:bg-blue-25 transition-colors"
               onclick="askFollowUpQuestion('${question.replace(/'/g, "\\'")}', ${index})">
            <div class="text-sm font-medium text-blue-900">Q${index + 1}: ${question}</div>
            <div class="text-xs text-blue-600 mt-1">Click to ask this question</div>
          </div>
        `).join('')}
      </div>
      <button id="start-follow-up-mode" class="btn-primary w-full" onclick="startFollowUpMode()">
        🔍 Ask Follow-Up Questions (${gapAnalysis.followUpQuestions.length})
      </button>
    </div>
  ` : '';

  insightsContainer.innerHTML = completionHtml + gapsHtml + followUpHtml;

  // Update footer buttons based on recommendation
  updateSummaryFooterButtons(gapAnalysis.recommendAction);
}

// 4. Follow-Up Question Interface
function startFollowUpMode() {
  // Hide summary modal temporarily
  document.getElementById('section-summary-modal').classList.add('hidden');

  // Show follow-up interface in main interview area
  showFollowUpInterface();
}

function showFollowUpInterface() {
  // Switch to a special follow-up mode
  const questionSection = document.getElementById('question-section');
  const originalContent = questionSection.innerHTML;

  questionSection.innerHTML = `
    <div class="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200 mb-6">
      <div class="flex items-center mb-3">
        <svg class="w-6 h-6 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <h3 class="text-lg font-semibold text-blue-900">Follow-Up Questions Mode</h3>
      </div>
      <p class="text-blue-700 text-sm">
        We're asking additional questions to complete your section information.
        This will improve the quality of your discovery analysis.
      </p>
    </div>

    <div id="follow-up-question-content">
      <!-- Follow-up questions will be inserted here -->
    </div>

    <div class="mt-6 flex gap-3">
      <button id="complete-follow-up" class="btn-primary flex-1">Complete Follow-Up</button>
      <button id="skip-follow-up" class="btn-secondary">Skip for Now</button>
    </div>
  `;

  // Start asking follow-up questions
  currentFollowUpIndex = 0;
  askNextFollowUpQuestion();
}

// 5. Follow-Up Question Flow
let currentFollowUpQuestions = [];
let currentFollowUpIndex = 0;
let followUpAnswers = [];

async function askNextFollowUpQuestion() {
  if (currentFollowUpIndex >= currentFollowUpQuestions.length) {
    // All follow-up questions completed
    completeFollowUpMode();
    return;
  }

  const question = currentFollowUpQuestions[currentFollowUpIndex];
  const questionContent = document.getElementById('follow-up-question-content');

  questionContent.innerHTML = `
    <div class="mb-4">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm font-medium text-blue-600">
          Follow-Up Question ${currentFollowUpIndex + 1} of ${currentFollowUpQuestions.length}
        </span>
        <span class="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-800">
          🔍 Gap Filling
        </span>
      </div>
      <h3 class="text-xl font-bold text-gray-900">${question}</h3>
    </div>

    <textarea id="follow-up-answer-input"
              placeholder="Enter your answer to complete this information gap..."
              class="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 min-h-24"></textarea>

    <div class="flex gap-3 mt-4">
      <button onclick="saveFollowUpAnswer()" class="btn-primary">Save Answer</button>
      <button onclick="skipFollowUpQuestion()" class="btn-secondary">Skip This Question</button>
    </div>

    <div class="mt-4 text-sm text-gray-600">
      <strong>Why this matters:</strong> This information will help us provide better SAP recommendations
      and ensure we don't miss critical requirements in your implementation planning.
    </div>
  `;

  document.getElementById('follow-up-answer-input').focus();
}

function saveFollowUpAnswer() {
  const answer = document.getElementById('follow-up-answer-input').value.trim();
  if (!answer) {
    showStatus('Please enter an answer', 'red');
    return;
  }

  // Save the follow-up answer
  followUpAnswers.push({
    question: currentFollowUpQuestions[currentFollowUpIndex],
    answer: answer,
    isFollowUp: true,
    timestamp: new Date().toISOString(),
    questionIndex: currentQuestionIndex + 0.1 + currentFollowUpIndex // Slight offset to maintain order
  });

  showStatus('Follow-up answer saved', 'green');
  currentFollowUpIndex++;

  // Ask next question
  setTimeout(() => {
    askNextFollowUpQuestion();
  }, 1000);
}

function skipFollowUpQuestion() {
  currentFollowUpIndex++;
  askNextFollowUpQuestion();
}

async function completeFollowUpMode() {
  // Add follow-up answers to main project answers
  if (followUpAnswers.length > 0) {
    currentProject.answers.push(...followUpAnswers);
    await autoSave();
  }

  showStatus(`Completed with ${followUpAnswers.length} additional answers`, 'green');

  // Return to normal section summary
  setTimeout(() => {
    showEnhancedSectionSummary(); // Re-analyze with new information
  }, 1000);
}

// 6. Update Footer Buttons
function updateSummaryFooterButtons(recommendAction) {
  const footerButtons = document.querySelector('#section-summary-modal .space-x-3');

  if (recommendAction === 'followUp') {
    footerButtons.innerHTML = `
      <button id="reattempt-section" class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
        🔄 Redo This Section
      </button>
      <button id="continue-to-next" class="px-6 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed" disabled>
        Continue to Next Section →
      </button>
    `;
  } else if (recommendAction === 'continue') {
    footerButtons.innerHTML = `
      <button id="reattempt-section" class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
        🔄 Redo This Section
      </button>
      <button id="continue-to-next" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
        Continue to Next Section →
      </button>
    `;
  }

  // Re-attach event listeners
  document.getElementById('reattempt-section').addEventListener('click', reattemptSection);
  document.getElementById('continue-to-next').addEventListener('click', continueToNextSection);
}

/*
INTEGRATION NOTES:

1. Replace the existing showSectionSummary() function with showEnhancedSectionSummary()

2. Add these new functions to the main index.html JavaScript section

3. Update the section summary modal HTML to include the new UI elements

4. The system will now:
   - Analyze each section for completeness
   - Show completion scores and critical gaps
   - Provide interactive follow-up questions
   - Save additional answers seamlessly
   - Re-analyze after follow-ups for improved completeness

5. This maintains the existing flow while adding intelligent gap detection and closure

*/