// Test utility for assessment localStorage functionality
// This file can be used to test and debug the localStorage behavior

// Generate user-specific localStorage key (same as in Assessment.js)
const getLocalStorageKey = (userId) => `adhd_assessment_draft_${userId}`;

// Utility function to clear all assessment drafts
export const clearAllAssessmentDrafts = () => {
  const keys = Object.keys(localStorage);
  const draftKeys = keys.filter(key => key.startsWith('adhd_assessment_draft_'));
  draftKeys.forEach(key => localStorage.removeItem(key));
  console.log('Cleared all assessment drafts:', draftKeys.length);
  return draftKeys.length;
};

// Utility function to get current user's draft data
export const getCurrentUserDraft = (userId) => {
  if (!userId) return null;
  const saved = localStorage.getItem(getLocalStorageKey(userId));
  return saved ? JSON.parse(saved) : null;
};

// Utility function to save draft data for a user
export const saveDraftForUser = (userId, draftData) => {
  if (!userId) return false;
  try {
    localStorage.setItem(getLocalStorageKey(userId), JSON.stringify(draftData));
    console.log('Saved draft for user:', userId);
    return true;
  } catch (error) {
    console.error('Error saving draft for user:', userId, error);
    return false;
  }
};

// Utility function to clear draft for a specific user
export const clearDraftForUser = (userId) => {
  if (!userId) return false;
  try {
    localStorage.removeItem(getLocalStorageKey(userId));
    console.log('Cleared draft for user:', userId);
    return true;
  } catch (error) {
    console.error('Error clearing draft for user:', userId, error);
    return false;
  }
};

// Utility function to list all assessment drafts
export const listAllAssessmentDrafts = () => {
  const keys = Object.keys(localStorage);
  const draftKeys = keys.filter(key => key.startsWith('adhd_assessment_draft_'));
  const drafts = draftKeys.map(key => {
    const userId = key.replace('adhd_assessment_draft_', '');
    const data = localStorage.getItem(key);
    return {
      userId,
      key,
      data: data ? JSON.parse(data) : null,
      timestamp: new Date().toISOString()
    };
  });
  console.log('All assessment drafts:', drafts);
  return drafts;
};

// Test function to simulate assessment workflow
export const testAssessmentWorkflow = (userId) => {
  console.log('=== Testing Assessment Workflow for User:', userId, '===');
  
  // Step 1: Save initial draft
  const initialDraft = {
    basicInfo: { age: "25-34", gender: "Male", language: "English", timezone: "UTC-05:00" },
    symptoms: { inattention_0: "Often", inattention_1: "Sometimes" },
    impact: { workPerformance: 60, socialRelationships: 40, sleepActivities: 50, emotionalRegulation: "Moderate" },
    history: { diagnosedADHD: "No", anxietyDepression: "Yes", medications: "No", allergies: "No", selfHarm: "No", substanceUse: "No" },
    consent: { clinicalAssessment: true, dataReview: true, aiTools: true, terms: true },
    currentStep: 2
  };
  
  console.log('1. Saving initial draft...');
  saveDraftForUser(userId, initialDraft);
  
  // Step 2: Retrieve draft
  console.log('2. Retrieving draft...');
  const retrievedDraft = getCurrentUserDraft(userId);
  console.log('Retrieved draft:', retrievedDraft);
  
  // Step 3: Update draft
  console.log('3. Updating draft...');
  const updatedDraft = {
    ...retrievedDraft,
    currentStep: 3,
    symptoms: { ...retrievedDraft.symptoms, inattention_2: "Often" }
  };
  saveDraftForUser(userId, updatedDraft);
  
  // Step 4: Simulate submission (clear draft)
  console.log('4. Simulating submission (clearing draft)...');
  clearDraftForUser(userId);
  
  // Step 5: Verify draft is cleared
  console.log('5. Verifying draft is cleared...');
  const finalCheck = getCurrentUserDraft(userId);
  console.log('Final check result:', finalCheck);
  
  console.log('=== Test Complete ===');
};

// Export the key generator for use in other files
export { getLocalStorageKey }; 