import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || 'demo-key';

export const genAI = new GoogleGenerativeAI(API_KEY);

export const geminiPro = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
export const geminiFlash = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
export const geminiVision = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

export const GEMINI_PROMPTS = {
  analyzeImage: (location) => `
    You are an expert environmental scientist and air quality analyst. Analyze this image for pollution indicators.
    Location context: ${location || 'Unknown location'}
    
    Return a JSON object with this exact structure:
    {
      "pollutionSource": "string (e.g., Garbage Burning, Construction Dust, Industrial Smoke, Vehicle Pollution, Open Dumping, Road Dust, Illegal Waste Burning)",
      "confidenceScore": number (0-100),
      "severity": "Low | Medium | High | Critical",
      "estimatedAQIImpact": number (0-500),
      "rootCause": "string - detailed explanation",
      "healthRisk": "string",
      "recommendedAction": "string",
      "citizenRecommendation": "string",
      "officerRecommendation": "string",
      "priorityLevel": "Low | Medium | High | Urgent",
      "tags": ["array", "of", "tags"]
    }
    
    Be specific, scientific, and actionable. Return only valid JSON.
  `,

  rootCauseAnalysis: (reportData) => `
    You are an environmental pollution expert. Analyze this pollution report and provide detailed root cause analysis.
    
    Report Data: ${JSON.stringify(reportData)}
    
    Return JSON:
    {
      "primaryCause": "string",
      "secondaryCauses": ["array"],
      "nearbyContributors": ["array"],
      "likelySources": ["array"],
      "healthRisks": {
        "shortTerm": "string",
        "longTerm": "string",
        "vulnerableGroups": ["children", "elderly", "asthma patients"]
      },
      "priorityLevel": "Low | Medium | High | Urgent",
      "officerRecommendations": ["array of actions"],
      "citizenRecommendations": ["array of actions"],
      "estimatedResolutionTime": "string",
      "preventionMeasures": ["array"]
    }
  `,

  predictAQI: (location, historicalData, weatherData) => `
    You are an AI air quality prediction model. Based on the following data, predict AQI for the next 24 hours.
    
    Location: ${location}
    Historical Data: ${JSON.stringify(historicalData)}
    Weather Context: ${JSON.stringify(weatherData || {})}
    
    Return JSON:
    {
      "currentAQI": number,
      "predictions": [
        { "hour": 0, "aqi": number, "pm25": number, "pm10": number, "confidence": number }
      ],
      "trend": "Increasing | Stable | Improving",
      "peakAQI": number,
      "peakTime": "string",
      "riskScore": number (0-10),
      "summary": "string",
      "healthAdvisory": "string",
      "recommendations": ["array"]
    }
    
    Provide predictions for hours 0-23. Return only valid JSON.
  `,

  simulateIntervention: (interventions, currentAQI, location) => `
    You are an urban air quality management expert. Simulate the impact of these interventions.
    
    Current AQI: ${currentAQI}
    Location: ${location}
    Planned Interventions: ${JSON.stringify(interventions)}
    
    Return JSON:
    {
      "beforeAQI": number,
      "afterAQI": number,
      "reduction": number,
      "reductionPercentage": number,
      "interventionResults": [
        {
          "name": "string",
          "aqiReduction": number,
          "effectiveness": number (0-100),
          "estimatedCost": "string",
          "timeToEffect": "string",
          "priority": "Low | Medium | High"
        }
      ],
      "overallEffectiveness": number,
      "estimatedTotalCost": "string",
      "implementationTimeline": "string",
      "longTermBenefits": ["array"],
      "hourlyProjection": [
        { "hour": number, "before": number, "after": number }
      ],
      "recommendation": "string"
    }
  `,

  chatResponse: (message, context) => `
    You are PuraVayu's AI assistant, an expert in air quality, environmental health, and pollution management.
    Context: ${JSON.stringify(context || {})}
    
    User Question: ${message}
    
    Provide a helpful, accurate, and concise response. Focus on:
    - Air quality and pollution information
    - Health advice related to air quality
    - Government schemes for environmental protection
    - Local pollution reduction tips
    - Specific data if available in context
    
    Keep response under 200 words, be friendly and professional.
    If the query is not related to environment/pollution/health, politely redirect.
  `,

  generateAlert: (aqiData, location) => `
    Generate a smart citizen alert based on this AQI data.
    Location: ${location}
    AQI Data: ${JSON.stringify(aqiData)}
    
    Return JSON:
    {
      "alertLevel": "Green | Yellow | Orange | Red | Purple",
      "title": "string",
      "message": "string",
      "recommendations": ["array of 3-5 specific actions"],
      "healthWarnings": "string",
      "targetAudience": ["children", "elderly", "general public"],
      "validity": "string (e.g., next 6 hours)"
    }
  `
};
