



// import { db } from "@/lib/prisma";
// import { auth } from "@clerk/nextjs/server";
// import { GoogleGenerativeAI } from "@google/generative-ai";

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// export async function GET(req) {
//   try {
//     const { userId } = await auth();
//     console.log('Extracted userId:', userId);

//     if (!userId) return new Response("Unauthorized", { status: 401 });

//     const user = await db.user.findUnique({
//       where: { clerkUserId: userId },
//       include: { skillGapAnalysis: true, assessments: true , },
//     });

//     console.log('User data:', user); // Log the user data to see what's returned.

//     if (!user) return new Response("User not found", { status: 404 });

//     // Check if skill gap data exists for the user
//     if (!user.skillGapAnalysis || user.skillGapAnalysis.length === 0) {
//       // Ensure the user has at least one skill
//       if (user.skills.length === 0) {
//         return new Response("No skills found for user. Please update your skills first.", { status: 400 });
//       }

//       // Log the skills to make sure the AI receives correct data
//       console.log('User skills:', user.skills);

//       // Combine skills and assessments to provide a more comprehensive insight
//       const assessmentsData = user.assessments.map((assessment) => ({
//         category: assessment.category,
//         score: assessment.quizScore,
//         improvementTip: assessment.improvementTip,
//       }));

//       // Generate skill gap insights based on both skills and assessments
//       const insights = await generateSkillGapInsights(user.skills, assessmentsData);

//       console.log('Generated insights:', insights); // Log the generated insights

//       const skillGapAnalysis = await db.skillGapAnalysis.create({
//         data: {
//           userId: user.id,
//           missingSkills: insights.missingSkills,
//           suggestedCourses: insights.recommendedCourses.map(course => ({
//             title: course.name,
//             url: course.url,
//             provider: course.platform,
//           })),
//           suggestedCerts: [], // Leave empty if no certs are suggested
//         },
//       });

//       console.log('Skill gap analyses created:', skillGapAnalysis); // Log the created data

//       return Response.json(skillGapAnalysis);
//     }

//     return Response.json(user.skillGapAnalysis);
//   } catch (error) {
//     console.error('Error:', error);
//     return new Response(`Error: ${error.message}`, { status: 500 });
//   }
// }

// // Function to generate AI-based skill gap insights
// async function generateSkillGapInsights(userSkills, assessmentsData) {
//   // If no skills are provided, default to a predefined set for analysis
//   if (userSkills.length === 0) {
//     userSkills = ["JavaScript", "React", "Node.js"]; // Example default skills
//   }

//   const prompt = `
//     Analyze the user's skill gaps based on their existing skills: [${userSkills.join(", ")}], 
//     as well as their assessment results: [${assessmentsData.map(assessment => `{Category: ${assessment.category}, Score: ${assessment.score}, Improvement Tip: ${assessment.improvementTip}`).join(", ")}].
//     Suggest relevant courses and improvements in ONLY the following JSON format:
//     {
//       "missingSkills": ["skill1", "skill2"],
//       "recommendedCourses": [
//         { "name": "Course Title", "platform": "Udemy | Coursera | edX", "url": "https://..." }
//       ],
//       "careerRecommendations": ["Job Role 1", "Job Role 2"],
//       "confidenceScore": number // A percentage value from 0-100
//     }

//     IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
//   `;

//   const result = await model.generateContent(prompt);
//   const text = result.response.candidates[0].content.parts[0].text || "";
//   const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();

//   try {
//     return JSON.parse(cleanedText);
//   } catch (error) {
//     console.error("Error parsing AI response:", error);
//     throw new Error("Failed to parse AI response");
//   }
// }




import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function GET(req) {
  try {
    const { userId } = await auth();
    console.log('Extracted userId:', userId);

    if (!userId) return new Response("Unauthorized", { status: 401 });

    // Get user data with all relevant relationships
    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
      include: { 
        skillGapAnalysis: true, 
        assessments: true,
        industryInsight: true, // Include industry insights to understand career context
        resume: true // Include resume to extract additional skills/experience
      },
    });

    console.log('User data:', user);

    if (!user) return new Response("User not found", { status: 404 });

    // Check if skill gap data exists for the user and if it needs updating
    const needsUpdate = !user.skillGapAnalysis || 
                         user.skillGapAnalysis.length === 0 ||
                         (user.skillGapAnalysis[0].updatedAt && 
                          new Date() - new Date(user.skillGapAnalysis[0].updatedAt) > 7 * 24 * 60 * 60 * 1000); // 7 days

    if (needsUpdate) {
      // Ensure the user has at least one skill
      if (!user.skills || user.skills.length === 0) {
        return new Response("No skills found for user. Please update your skills first.", { status: 400 });
      }

      console.log('User skills:', user.skills);

      // Extract career goals from industry or bio if available
      let careerGoals = [];
      if (user.industry) {
        careerGoals.push(user.industry);
      }
      if (user.bio && user.bio.toLowerCase().includes("goal")) {
        // Simple extraction of goals from bio
        const bioGoals = user.bio.split(/\.|,|\n/).filter(s => 
          s.toLowerCase().includes("goal") || 
          s.toLowerCase().includes("aim") || 
          s.toLowerCase().includes("aspire")
        );
        careerGoals = [...careerGoals, ...bioGoals];
      }

      // Get industry insights if available
      const industryData = user.industryInsight ? {
        topSkills: user.industryInsight.topSkills || [],
        trends: user.industryInsight.keyTrends || [],
        recommendedSkills: user.industryInsight.recommendedSkills || []
      } : null;

      // Combine skills and assessments data
      const assessmentsData = user.assessments.map((assessment) => ({
        category: assessment.category,
        score: assessment.quizScore,
        improvementTip: assessment.improvementTip,
        questions: assessment.questions // Include question details for more context
      }));

      // Generate skill gap insights
      const insights = await generateSkillGapInsights(
        user.skills, 
        assessmentsData, 
        careerGoals,
        user.experience || 0,
        industryData
      );

      console.log('Generated insights:', insights);

      // Delete previous analyses if they exist
      if (user.skillGapAnalysis.length > 0) {
        await db.skillGapAnalysis.deleteMany({
          where: { userId: user.id }
        });
      }

      // Create new skill gap analysis
      const skillGapAnalysis = await db.skillGapAnalysis.create({
        data: {
          userId: user.id,
          missingSkills: insights.missingSkills || [],
          suggestedCourses: insights.recommendedCourses?.map(course => ({
            title: course.name,
            url: course.url,
            provider: course.platform,
          })) || [],
          suggestedCerts: insights.recommendedCertifications?.map(cert => ({
            name: cert.name,
            provider: cert.provider,
            url: cert.url,
          })) || [],
        },
      });

      console.log('Skill gap analysis created:', skillGapAnalysis);
      return Response.json(skillGapAnalysis);
    }

    return Response.json(user.skillGapAnalysis[0]); // Return the most recent analysis
  } catch (error) {
    console.error('Error:', error);
    return new Response(`Error: ${error.message}`, { status: 500 });
  }
}

// Enhanced function to generate AI-based skill gap insights
async function generateSkillGapInsights(userSkills, assessmentsData, careerGoals, yearsOfExperience, industryData) {
  // If no skills are provided, default to a predefined set for analysis
  if (!userSkills || userSkills.length === 0) {
    userSkills = ["JavaScript", "React", "Node.js"]; // Example default skills
  }

  // Extract assessment scores by category for more detailed analysis
  const categoryScores = {};
  assessmentsData.forEach(assessment => {
    if (!categoryScores[assessment.category]) {
      categoryScores[assessment.category] = [];
    }
    categoryScores[assessment.category].push(assessment.score);
  });

  // Calculate average scores by category
  const averageScores = {};
  Object.keys(categoryScores).forEach(category => {
    const scores = categoryScores[category];
    averageScores[category] = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  });

  // Prepare industry context if available
  const industryContext = industryData ? 
    `Industry top skills: [${industryData.topSkills.join(", ")}], 
     Industry trends: [${industryData.trends.join(", ")}], 
     Industry recommended skills: [${industryData.recommendedSkills.join(", ")}]` : 
    "No industry data available";

  const prompt = `
    You are a career development and skills analyst. Analyze the user's skill gaps based on the following information:

    USER PROFILE:
    - Existing skills: [${userSkills.join(", ")}]
    - Years of experience: ${yearsOfExperience}
    - Career goals: [${careerGoals.join(", ")}]
    - Assessment results: ${JSON.stringify(averageScores)}
    
    INDUSTRY CONTEXT:
    ${industryContext}

    TASK:
    Based on this information, identify:
    1. Skills the user is missing that would make them more competitive in their field or help them achieve their career goals
    2. Specific courses they could take to develop these missing skills
    3. Relevant certifications that would be valuable for their career progression
    4. Career paths that align with their current skills and goals

    PROVIDE YOUR ANALYSIS IN THE FOLLOWING JSON FORMAT ONLY:
    {
      "missingSkills": ["skill1", "skill2", "skill3"],
      "recommendedCourses": [
        { "name": "Course Title", "platform": "Udemy/Coursera/edX/etc", "url": "https://example.com/course", "relevance": "Brief explanation of relevance" }
      ],
      "recommendedCertifications": [
        { "name": "Certification Name", "provider": "Provider Name", "url": "https://example.com/certification", "relevance": "Brief explanation of relevance" }
      ],
      "careerPathRecommendations": ["Job Role 1", "Job Role 2"],
      "confidenceScore": 85 // A percentage value from 0-100 indicating confidence in recommendations
    }

    RETURN ONLY THE JSON. No additional text, explanations, or formatting.
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text;
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").replace(/```/g, "").trim();

    try {
      return JSON.parse(cleanedText);
    } catch (jsonError) {
      console.error("Error parsing AI response:", jsonError);
      console.log("Raw AI response:", cleanedText);
      
      // Fallback: Return a structured default if parsing fails
      return {
        missingSkills: ["Data Structures", "Algorithms", "TypeScript", "Testing"],
        recommendedCourses: [
          { name: "Complete JavaScript Course", platform: "Udemy", url: "https://www.udemy.com/course/the-complete-javascript-course/" },
          { name: "React - The Complete Guide", platform: "Udemy", url: "https://www.udemy.com/course/react-the-complete-guide-incl-redux/" }
        ],
        recommendedCertifications: [
          { name: "AWS Certified Developer", provider: "Amazon", url: "https://aws.amazon.com/certification/certified-developer-associate/" }
        ],
        careerPathRecommendations: ["Frontend Developer", "Full Stack Developer"]
      };
    }
  } catch (error) {
    console.error("Error generating AI content:", error);
    throw new Error("Failed to generate AI recommendations");
  }
}