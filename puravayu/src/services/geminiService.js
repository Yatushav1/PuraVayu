import { geminiFlash, geminiVision, GEMINI_PROMPTS } from '../config/gemini';
import { dummyReports, dummyHourlyAQI, dummyAQIData } from '../data/dummyData';

const IS_DEMO = !import.meta.env.VITE_GEMINI_API_KEY || 
               import.meta.env.VITE_GEMINI_API_KEY === 'demo-key';

// Mock AI response for demo mode
const mockAnalyzeImage = () => ({
  pollutionSource: 'Garbage Burning',
  confidenceScore: 89,
  severity: 'High',
  estimatedAQIImpact: 245,
  rootCause: 'Unmanaged municipal solid waste leading to open burning by residents due to inadequate waste collection services.',
  healthRisk: 'Significant health hazard. PM2.5 concentrations well above safe limits. Risk of respiratory issues, especially for children and elderly.',
  recommendedAction: 'Deploy waste management team immediately. Issue public advisory. Schedule increased waste collection.',
  citizenRecommendation: 'Stay indoors. Use air purifier if available. Wear N95 mask if outdoor activity is necessary. Report to municipal helpline: 1533.',
  officerRecommendation: 'Deploy SWAT team within 2 hours. Issue notice to area residents. Schedule daily waste collection for next 30 days.',
  priorityLevel: 'High',
  tags: ['garbage', 'burning', 'residential', 'pm25', 'toxic-smoke'],
});

const mockRootCause = () => ({
  primaryCause: 'Inadequate municipal waste management infrastructure',
  secondaryCauses: ['Irregular waste collection schedule', 'Lack of public awareness', 'Absence of enforcement'],
  nearbyContributors: ['Industrial area 2km north', 'High-traffic highway 500m east', 'Construction site 300m west'],
  likelySources: ['Household waste', 'Commercial establishments', 'Construction debris'],
  healthRisks: {
    shortTerm: 'Eye irritation, coughing, breathing difficulty',
    longTerm: 'Respiratory diseases, cardiovascular issues, increased cancer risk',
    vulnerableGroups: ['Children under 12', 'Elderly above 60', 'Asthma/COPD patients', 'Pregnant women'],
  },
  priorityLevel: 'High',
  officerRecommendations: [
    'Increase waste collection frequency to twice daily',
    'Deploy enforcement team for anti-burning drive',
    'Install CCTV at identified dumping spots',
    'Organize community awareness programs',
  ],
  citizenRecommendations: [
    'Use designated waste bins only',
    'Never burn any type of waste',
    'Report illegal dumping to 1533',
    'Participate in local clean-up drives',
  ],
  estimatedResolutionTime: '7-14 days with proper intervention',
  preventionMeasures: ['Regular waste audits', 'Community composting', 'Waste segregation at source'],
});

const mockAQIPrediction = (location) => ({
  currentAQI: dummyAQIData.current,
  predictions: dummyHourlyAQI.map(h => ({
    hour: h.hour,
    aqi: h.aqi,
    pm25: h.pm25,
    pm10: h.pm10,
    confidence: 75 + Math.random() * 20,
  })),
  trend: 'Increasing',
  peakAQI: 312,
  peakTime: '07:00 PM',
  riskScore: 7.2,
  summary: `Air quality in ${location || 'your area'} is deteriorating. PM2.5 levels expected to peak during evening rush hours.`,
  healthAdvisory: 'Avoid outdoor exercise. Children and elderly should stay indoors. Use air purifiers if available.',
  recommendations: [
    'Avoid outdoor activities between 5 PM - 9 PM',
    'Use N95 masks if going outside',
    'Keep windows closed during peak hours',
    'Run air purifiers in living spaces',
  ],
});

const mockInterventionSimulation = (interventions, currentAQI) => {
  const reductions = {
    'Clean Garbage': 15,
    'Increase Watering': 12,
    'Plant Trees': 8,
    'Increase Sweeping': 10,
    'Ban Burning': 25,
    'Reduce Traffic': 20,
  };

  const totalReduction = interventions.reduce((sum, inv) => sum + (reductions[inv] || 10), 0);
  const afterAQI = Math.max(50, currentAQI - totalReduction);

  const hourlyProjection = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    before: currentAQI + Math.sin(i / 4) * 20 - 10,
    after: afterAQI + Math.sin(i / 4) * 15 - 8,
  }));

  return {
    beforeAQI: currentAQI,
    afterAQI,
    reduction: totalReduction,
    reductionPercentage: Math.round((totalReduction / currentAQI) * 100),
    interventionResults: interventions.map(inv => ({
      name: inv,
      aqiReduction: reductions[inv] || 10,
      effectiveness: 70 + Math.random() * 25,
      estimatedCost: `₹${Math.floor(5000 + Math.random() * 45000).toLocaleString()}`,
      timeToEffect: `${Math.floor(2 + Math.random() * 12)} hours`,
      priority: reductions[inv] > 15 ? 'High' : reductions[inv] > 10 ? 'Medium' : 'Low',
    })),
    overallEffectiveness: Math.min(95, 60 + Math.random() * 30),
    estimatedTotalCost: `₹${Math.floor(50000 + Math.random() * 150000).toLocaleString()}`,
    implementationTimeline: '2-7 days',
    longTermBenefits: [
      'Sustained air quality improvement',
      'Reduced health expenditure',
      'Increased citizen satisfaction',
      'Better environmental compliance',
    ],
    hourlyProjection,
    recommendation: `Implementing ${interventions.join(', ')} simultaneously will reduce AQI by approximately ${totalReduction} points (${Math.round((totalReduction / currentAQI) * 100)}%) within 24-48 hours.`,
  };
};

export const analyzeImage = async (imageFile, location) => {
  if (IS_DEMO) {
    await new Promise(r => setTimeout(r, 2000));
    return mockAnalyzeImage();
  }

  try {
    const reader = new FileReader();
    const base64 = await new Promise((resolve) => {
      reader.onloadend = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(imageFile);
    });

    const imagePart = {
      inlineData: { data: base64, mimeType: imageFile.type },
    };

    const prompt = GEMINI_PROMPTS.analyzeImage(location);
    const result = await geminiVision.generateContent([prompt, imagePart]);
    const text = result.response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return mockAnalyzeImage();
  } catch (error) {
    console.error('Gemini vision error:', error);
    return mockAnalyzeImage();
  }
};

export const getRootCauseAnalysis = async (reportData) => {
  if (IS_DEMO) {
    await new Promise(r => setTimeout(r, 1500));
    return mockRootCause();
  }

  try {
    const prompt = GEMINI_PROMPTS.rootCauseAnalysis(reportData);
    const result = await geminiFlash.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return mockRootCause();
  } catch (error) {
    console.error('Root cause analysis error:', error);
    return mockRootCause();
  }
};

export const predictAQI = async (location, historicalData, weatherData) => {
  if (IS_DEMO) {
    await new Promise(r => setTimeout(r, 1800));
    return mockAQIPrediction(location);
  }

  try {
    const prompt = GEMINI_PROMPTS.predictAQI(location, historicalData, weatherData);
    const result = await geminiFlash.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return mockAQIPrediction(location);
  } catch (error) {
    console.error('AQI prediction error:', error);
    return mockAQIPrediction(location);
  }
};

export const simulateIntervention = async (interventions, currentAQI, location) => {
  if (IS_DEMO) {
    await new Promise(r => setTimeout(r, 2000));
    return mockInterventionSimulation(interventions, currentAQI);
  }

  try {
    const prompt = GEMINI_PROMPTS.simulateIntervention(interventions, currentAQI, location);
    const result = await geminiFlash.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return mockInterventionSimulation(interventions, currentAQI);
  } catch (error) {
    console.error('Intervention simulation error:', error);
    return mockInterventionSimulation(interventions, currentAQI);
  }
};

export const getChatResponse = async (message, context) => {
  if (IS_DEMO) {
    await new Promise(r => setTimeout(r, 1000));
    return getMockChatResponse(message);
  }

  try {
    const prompt = GEMINI_PROMPTS.chatResponse(message, context);
    const result = await geminiFlash.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Chat response error:', error);
    return getMockChatResponse(message);
  }
};

const getMockChatResponse = (message) => {
  const msg = message.toLowerCase();

  if (msg.includes('aqi') || msg.includes('air quality')) {
    return '🌬️ The current AQI in your area is 156 (Unhealthy for Sensitive Groups). PM2.5 is at 68 µg/m³. I recommend avoiding outdoor activities during peak hours (5-9 PM). Consider wearing an N95 mask if you must go outside.';
  }
  if (msg.includes('mask') || msg.includes('protect')) {
    return '😷 For protection against current pollution levels:\n• Wear N95 or N99 masks outdoors\n• Keep windows closed during peak pollution\n• Use air purifiers indoors\n• Stay hydrated and eat antioxidant-rich foods like fruits and vegetables\n• Avoid outdoor exercise when AQI > 150';
  }
  if (msg.includes('report') || msg.includes('submit')) {
    return '📝 To submit a pollution report:\n1. Click "Submit Report" in the navigation\n2. Take or upload a photo of the pollution source\n3. Add location details\n4. Our AI will automatically analyze the image\n5. Track your report status in "My Reports"\n\nYou earn Eco Points for each verified report!';
  }
  if (msg.includes('scheme') || msg.includes('government')) {
    return '🏛️ Key government schemes for air quality:\n• **National Clean Air Programme (NCAP)** - ₹4,400 Cr for 132 cities\n• **PM UJJWALA Yojana** - Clean cooking fuel for rural areas\n• **FAME India** - Electric vehicle promotion\n• **Smart Cities Mission** - Urban air monitoring infrastructure\n\nContact your local pollution control board for area-specific programs.';
  }
  if (msg.includes('health') || msg.includes('sick')) {
    return '🏥 Air pollution health impacts:\n• **Short-term**: Eye irritation, coughing, breathing difficulty\n• **Long-term**: Cardiovascular disease, lung cancer, stroke risk\n\n**If experiencing symptoms**: See a doctor immediately. For emergency: 102 (Ambulance) or 1800-180-1104 (CPCB Helpline)\n\nStay safe and monitor your local AQI daily!';
  }
  return '🤖 I\'m PuraVayu\'s AI assistant, specialized in air quality and environmental health. I can help you with:\n• Current AQI and pollution data\n• Health advice based on pollution levels\n• How to submit and track pollution reports\n• Government schemes and initiatives\n• Tips to reduce pollution exposure\n\nWhat would you like to know?';
};
