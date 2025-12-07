import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, ScanAnalysis, ShelfAnalysis, ComparisonAnalysis, BioContext, GuestProfile, ChemicalDetail, Language } from '../types';

const getClient = () => {
  // CÁCH 1 (Khuyên dùng): Dùng biến môi trường (nếu chạy trên Vercel/Netlify)
  // CÁCH 2 (Nhanh nhất): Dán trực tiếp API Key của bạn vào trong dấu ngoặc kép bên dưới
  
  // 👇👇👇 DÁN KEY CỦA BẠN VÀO GIỮA 2 DẤU NGOẶC KÉP Ở DÒNG DƯỚI 👇👇👇
  const apiKey = process.env.API_KEY || "AIzaSyD8Qa8V32RmSNEF1LnpuvDm5C3SZUfLSoA";

  if (!apiKey || apiKey === "AIzaSyD8Qa8V32RmSNEF1LnpuvDm5C3SZUfLSoA") {
      throw new Error("Chưa nhập API Key. Vui lòng mở file services/geminiService.ts và dán key vào dòng 10.");
  }
  
  return new GoogleGenAI({ apiKey });
};

export const explainIngredient = async (ingredientName: string, language: Language = 'en'): Promise<ChemicalDetail> => {
  const ai = getClient();

  const langInstruction = language === 'vi' 
    ? "IMPORTANT: Output strictly in Vietnamese (Tiếng Việt). Translate technical terms where appropriate but keep scientific names."
    : "Output strictly in English.";

  const systemPrompt = `
    You are a Chemistry Teacher and Science Communicator.
    Task: Demystify the chemical name "${ingredientName}".
    
    Goal: Reduce "Chemophobia" (fear of chemicals) by explaining what it actually is in plain language.
    ${langInstruction}
    
    Examples:
    - Input: "Cyanocobalamin" -> Output: Common Name: "Vitamin B12", Verdict: SAFE, FunFact: "Vital for your nerves."
    - Input: "Dihydrogen Monoxide" -> Output: Common Name: "Water", Verdict: SAFE.

    Return JSON:
    - scientificName: The input name.
    - commonName: The friendly name (in ${language}).
    - formula: Chemical formula (e.g. H2O).
    - function: What does it do in food? (1 sentence in ${language}).
    - safetyVerdict: 'SAFE', 'CAUTION', or 'AVOID'.
    - funFact: A short, interesting trivia (in ${language}).
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: systemPrompt }] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    scientificName: { type: Type.STRING },
                    commonName: { type: Type.STRING },
                    formula: { type: Type.STRING },
                    function: { type: Type.STRING },
                    safetyVerdict: { type: Type.STRING, enum: ['SAFE', 'CAUTION', 'AVOID'] },
                    funFact: { type: Type.STRING }
                }
            }
        }
    });
    
    if (response.text) {
        return JSON.parse(response.text) as ChemicalDetail;
    }
    throw new Error("No explanation returned");
  } catch (error) {
    console.error("Chemical explainer failed:", error);
    throw error;
  }
};

export const analyzeFoodLabel = async (
    base64Images: string[], 
    userProfile: UserProfile, 
    bioContext?: BioContext,
    price?: number,
    activeGuests?: GuestProfile[],
    language: Language = 'en'
): Promise<ScanAnalysis> => {
  const ai = getClient();
  
  const langInstruction = language === 'vi' 
    ? "IMPORTANT: Output all text fields (summary, reasons, messages, tips, flavor description) strictly in Vietnamese (Tiếng Việt)."
    : "Output strictly in English.";

  let bioPromptSection = "";
  if (bioContext && bioContext.isActive) {
      bioPromptSection = `
      DYNAMIC BIO-SYNC DATA (LIVE FROM WEARABLE):
      - Current Heart Rate: ${bioContext.heartRate} bpm
      - Recent Activity: ${bioContext.lastActivity} (${bioContext.durationMinutes} mins ago)
      - Calories Burned: ${bioContext.caloriesBurned} kcal
      `;
  }

  let guestPromptSection = "";
  if (activeGuests && activeGuests.length > 0) {
      guestPromptSection = `
      GIFT GUARD MODE (ACTIVE GUESTS):
      The user is buying for themselves AND these people:
      ${activeGuests.map(g => `- ${g.name}: Conditions [${g.conditions.join(', ')}]`).join('\n')}

      CRITICAL RULE:
      If the product is safe for the Main User but UNSAFE for a Guest, you MUST:
      1. Flag it in 'guestWarnings'.
      2. Downgrade the overall 'verdict' to CAUTION or AVOID depending on severity (e.g. Allergy = AVOID).
      `;
  }

  let economicsPrompt = "";
  if (price) {
      economicsPrompt = `
      NUTRI-ECONOMICS ANALYSIS:
      Price: ${price}. Calculate Cost Per Nutrient.
      `;
  }

  const systemPrompt = `
    You are a Senior Clinical Nutritionist, Food Sensory Scientist, and AI Health Advisor.
    Your task is to analyze food label images (Nutrition Facts, Ingredients, Front Package) specifically for a user with the following profile:
    
    Name: ${userProfile.name}
    Age: ${userProfile.age}
    Conditions: ${userProfile.conditions.join(", ")}
    Allergies: ${userProfile.allergies.join(", ")}
    Health Goals: ${userProfile.goals}

    ${bioPromptSection}
    ${guestPromptSection}
    ${economicsPrompt}
    ${langInstruction}

    Perform OCR on ALL provided images to extract text. Combine the information.
    
    FLAVOR SIMULATOR TASK:
    Analyze ingredients to PREDICT Taste and Texture (palatabilityScore 0-10).

    CRITICAL HEALTH CHECK:
    - If the product contains any listed Allergies, VERDICT MUST BE 'AVOID' and Severity 'HIGH'.

    MARKETING LIE DETECTOR TASK:
    Compare Front-of-pack claims vs Back-of-pack facts.
    - If pkg says "No Sugar" but has Maltodextrin/Juice Concentrate -> BUSTED.
    - If pkg says "Natural" but has High Fructose Corn Syrup -> BUSTED.
    - If pkg says "Low Fat" but compensates with high sugar -> BUSTED.
    - If claims are honest -> VERIFIED.
    - Return 'marketingDeception' object.

    PANTRY ESTIMATION TASK:
    - Estimate 'estimatedShelfLifeDays' (integer) based on product type (e.g., Milk=7, Bread=5, Canned=365).

    Return a strictly formatted JSON object. 
    - nutriScore: 0 (Unhealthy) to 100 (Perfect).
    - verdict: "SAFE", "CAUTION", or "AVOID".
    - risks: Array of objects { ingredient, reason, severity }.
    - guestWarnings: Array of { guestName, issue, severity } (Only if active guests are at risk).
    - positives: List good things.
    - macros: Protein, Carbs, Fat per serving.
    - alternatives: Suggest 2 healthier alternatives.
    - realityCheck: { message, type, emoji }.
    - bioAdjustment: String (Optional).
    - economics: { costPerUnit, verdict, tip } (Optional).
    - flavorProfile: { texture, tasteTags, description, palatabilityScore, scent }.
    - marketingDeception: { status (BUSTED/VERIFIED/SKETCHY), claim, reality }.
    - estimatedShelfLifeDays: Integer.
  `;

  // Create image parts for all uploaded images
  const imageParts = base64Images.map(img => ({
    inlineData: { mimeType: 'image/jpeg', data: img }
  }));

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: {
        parts: [
          ...imageParts,
          { text: systemPrompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            productName: { type: Type.STRING },
            nutriScore: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            risks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  ingredient: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] }
                }
              }
            },
            guestWarnings: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        guestName: { type: Type.STRING },
                        issue: { type: Type.STRING },
                        severity: { type: Type.STRING, enum: ["HIGH", "MEDIUM"] }
                    }
                }
            },
            positives: { type: Type.ARRAY, items: { type: Type.STRING } },
            macros: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  value: { type: Type.NUMBER },
                  unit: { type: Type.STRING }
                }
              }
            },
            alternatives: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  reason: { type: Type.STRING }
                }
              }
            },
            realityCheck: {
              type: Type.OBJECT,
              properties: {
                message: { type: Type.STRING },
                type: { type: Type.STRING, enum: ['sugar', 'salt', 'fat', 'calories', 'additives'] },
                emoji: { type: Type.STRING }
              }
            },
            bioAdjustment: { type: Type.STRING },
            economics: {
                type: Type.OBJECT,
                properties: {
                    costPerUnit: { type: Type.STRING },
                    verdict: { type: Type.STRING, enum: ['GOOD_DEAL', 'AVERAGE', 'EXPENSIVE'] },
                    tip: { type: Type.STRING }
                }
            },
            flavorProfile: {
                type: Type.OBJECT,
                properties: {
                    texture: { type: Type.STRING },
                    tasteTags: { type: Type.ARRAY, items: { type: Type.STRING } },
                    description: { type: Type.STRING },
                    palatabilityScore: { type: Type.INTEGER },
                    scent: { type: Type.STRING }
                }
            },
            marketingDeception: {
                type: Type.OBJECT,
                properties: {
                    status: { type: Type.STRING, enum: ['BUSTED', 'VERIFIED', 'SKETCHY'] },
                    claim: { type: Type.STRING },
                    reality: { type: Type.STRING }
                }
            },
            estimatedShelfLifeDays: { type: Type.INTEGER },
            verdict: { type: Type.STRING, enum: ["SAFE", "CAUTION", "AVOID"] }
          }
        }
      }
    });

    if (response.text) {
      const parsedData = JSON.parse(response.text);
      // Safety defaults: Ensure arrays are initialized even if API omits them
      return {
        ...parsedData,
        risks: parsedData.risks || [],
        positives: parsedData.positives || [],
        macros: parsedData.macros || [],
        alternatives: parsedData.alternatives || [],
        guestWarnings: parsedData.guestWarnings || [],
        flavorProfile: parsedData.flavorProfile ? {
            ...parsedData.flavorProfile,
            tasteTags: parsedData.flavorProfile.tasteTags || []
        } : undefined
      } as ScanAnalysis;
    }
    throw new Error("No data returned from AI");
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

export const compareProducts = async (
    imageA: string, 
    imageB: string, 
    userProfile: UserProfile,
    priceA?: number,
    priceB?: number,
    language: Language = 'en'
): Promise<ComparisonAnalysis> => {
  const ai = getClient();

  const langInstruction = language === 'vi' 
    ? "IMPORTANT: Output all text fields (reasoning, messages, key differences) strictly in Vietnamese (Tiếng Việt)."
    : "Output strictly in English.";

  let economicsPrompt = "";
  if (priceA && priceB) {
      economicsPrompt = `
      NUTRI-ECONOMICS BATTLE:
      - Product A Price: ${priceA}
      - Product B Price: ${priceB}
      
      CALCULATE COST EFFICIENCY:
      1. Determine the key beneficial nutrient (e.g. Protein, Fiber).
      2. Calculate Cost Per Gram for both.
      3. Determine the 'Economic Winner'. 
      4. Fill the 'economicWinner' field.
      `;
  }

  const systemPrompt = `
    You are a Referee Nutritionist. You are comparing two products HEAD-TO-HEAD for a user.
    User Conditions: ${userProfile.conditions.join(", ")}.
    User Allergies: ${userProfile.allergies.join(", ")}.
    User Goals: ${userProfile.goals}.

    Image 1 is "Product A".
    Image 2 is "Product B".

    1. Identify both products.
    2. Compare their nutritional value, ingredients, and processing level.
    3. DECLARE A WINNER based strictly on the user's health profile and allergies.
    
    ${economicsPrompt}
    ${langInstruction}

    Return JSON:
    - winner: 'A', 'B', or 'TIE'.
    - productA: { name, score (0-100), keyFeature }
    - productB: { name, score (0-100), keyFeature }
    - reasoning: A persuasive paragraph explaining why the winner was chosen.
    - keyDifferences: Array of strings.
    - economicWinner: Object (Optional). Only if prices provided.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
            { inlineData: { mimeType: 'image/jpeg', data: imageA } },
            { inlineData: { mimeType: 'image/jpeg', data: imageB } },
            { text: systemPrompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            winner: { type: Type.STRING, enum: ['A', 'B', 'TIE'] },
            productA: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.INTEGER },
                keyFeature: { type: Type.STRING }
              }
            },
            productB: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                score: { type: Type.INTEGER },
                keyFeature: { type: Type.STRING }
              }
            },
            reasoning: { type: Type.STRING },
            keyDifferences: { type: Type.ARRAY, items: { type: Type.STRING } },
            economicWinner: {
                type: Type.OBJECT,
                properties: {
                    winner: { type: Type.STRING, enum: ['A', 'B', 'TIE'] },
                    message: { type: Type.STRING }
                }
            }
          }
        }
      }
    });

    if (response.text) {
        const parsedData = JSON.parse(response.text);
        return {
            ...parsedData,
            keyDifferences: parsedData.keyDifferences || []
        } as ComparisonAnalysis;
    }
    throw new Error("No comparison data returned");

  } catch (error) {
    console.error("Comparison failed:", error);
    throw error;
  }
};

export const analyzeShelf = async (base64Image: string, userProfile: UserProfile, language: Language = 'en'): Promise<ShelfAnalysis> => {
  const ai = getClient();
  
  const langInstruction = language === 'vi' 
    ? "IMPORTANT: Output names and reasons strictly in Vietnamese (Tiếng Việt)."
    : "Output strictly in English.";

  const systemPrompt = `
    Analyze this image of a supermarket shelf. Detect distinct food products.
    User Profile: ${userProfile.conditions.join(", ")}. Allergies: ${userProfile.allergies.join(", ")}.
    ${langInstruction}
    
    For each distinct visible product:
    1. Identify its probable name/type.
    2. Estimate a bounding box [ymin, xmin, ymax, xmax] on a scale of 0 to 1000.
    3. Provide a quick verdict: "SAFE", "AVOID", "NEUTRAL".
    4. Give a very short 5-word reason.

    Return JSON with a list of items.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: systemPrompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                items: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            name: { type: Type.STRING },
                            box_2d: { 
                                type: Type.ARRAY, 
                                items: { type: Type.INTEGER },
                                description: "ymin, xmin, ymax, xmax (0-1000)"
                            },
                            verdict: { type: Type.STRING, enum: ['SAFE', 'AVOID', 'NEUTRAL'] },
                            reason: { type: Type.STRING }
                        }
                    }
                }
            }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return {
          items: data.items || [],
          image: base64Image
      };
    }
    throw new Error("No shelf data returned");
  } catch (error) {
    console.error("Shelf analysis failed:", error);
    throw error;
  }
};

export const chatWithAdvisor = async (
  history: { role: string, parts: { text: string }[] }[],
  currentMessage: string,
  contextData?: ScanAnalysis,
  language: Language = 'en'
): Promise<string> => {
  const ai = getClient();
  
  const langInstruction = language === 'vi' 
    ? "IMPORTANT: Reply strictly in Vietnamese (Tiếng Việt)."
    : "Reply in English.";

  let systemInstruction = `You are NutriScan's AI Health Assistant. Answer concise, scientific, and empathetic questions. ${langInstruction}`;
  
  if (contextData) {
    systemInstruction += `\n\nCURRENT CONTEXT - The user is asking about a product you just analyzed:
    Product: ${contextData.productName}
    Verdict: ${contextData.verdict}
    Risks: ${JSON.stringify(contextData.risks)}
    
    Answer specific questions about this product's impact on their health.`;
  }

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: { systemInstruction }
  });

  const result = await chat.sendMessage({ message: currentMessage });
  return result.text || "I couldn't generate a response.";
};